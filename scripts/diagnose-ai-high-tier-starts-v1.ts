/** First actual decision-start exposures by exact tavern tier; no policy intervention. */
import {createHash} from "node:crypto";
import {appendFileSync,closeSync,openSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gzipSync,gunzipSync} from "node:zlib";
import {AiTrainingEnvironment} from "../lib/game/ai-training-environment.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {S15_V119_ROSTER_VERSION,getMinionDefinition} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow,type GameState} from "../lib/game/engine.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {assertPublicCorpusValue} from "./diagnose-ai-local-planner-prefix-v1.ts";
const hash=(value:string|Buffer)=>createHash("sha256").update(value).digest("hex");
const digest=(value:unknown)=>hash(JSON.stringify(value));
const P={id:"frostlamp-v119-high-tier-starts-v1",startSeed:101650001,seeds:24,maxPhases:80,seats:[1,2,3,4,5,6,7] as const,strata:["R9-11 T4","R12+ T5","R12+ T6"] as const};
export type Stratum=typeof P.strata[number];
export function startStratum(round:number,tier:number):Stratum|null{
  if(round>=9&&round<=11&&tier===4)return P.strata[0];
  if(round>=12&&tier===5)return P.strata[1];
  if(round>=12&&tier===6)return P.strata[2];
  return null;
}
function check(value:unknown,message:string):asserts value{if(!value)throw Error(message);}
type StartSource="opening-shop-purchase"|"opening-hand"|"later-purchase"|"unattributed";
export function boardSource(id:string,shop:ReadonlySet<string>,hand:ReadonlySet<string>,purchased:ReadonlySet<string>):StartSource{
  if(shop.has(id)&&purchased.has(id))return "opening-shop-purchase";
  if(hand.has(id))return "opening-hand";
  if(purchased.has(id))return "later-purchase";
  return "unattributed";
}
/** Snapshots/IDs are local to this equality/identity check, never archived or used by AI. */
export function inspectHighTierStart(state:GameState,next:GameState,seat:number,flow:AiRecruitFlowRow){
  const environment=AiTrainingEnvironment.fromHeadlessState(state,seat);
  const start=environment.snapshotForBenchmark().players[seat];
  const observation=environment.observe(),legalActions=environment.legalActions(),plannerLegalActions=environment.plannerLegalActions();
  for(const value of [observation,legalActions,plannerLegalActions])assertPublicCorpusValue(value);
  check(start.id===flow.seat&&flow.round===observation.public.round,"wrong staged seat/round");
  check(start.tavernTier===flow.before.tier&&start.gold===flow.before.gold&&start.health===flow.before.health&&start.armor===flow.before.armor&&start.hand.length===flow.before.handSize&&
    JSON.stringify(start.board.map(c=>c.instanceId))===JSON.stringify(flow.before.board.map(c=>c.instanceId)),"staged start differs from actual recruit start");
  const stratum=startStratum(flow.round,flow.before.tier);check(stratum,"noneligible start");
  const stableDigest=digest(next);environment.completeLegacyRecruitTurn();
  check(digest(environment.snapshotForBenchmark())===stableDigest,"staged legacy phase mismatch");
  const purchases=flow.purchases.filter(p=>p.kind==="minion"),bought=new Set(purchases.map(p=>p.instanceId));
  const shop=new Set(start.shop.map(c=>c.instanceId)),hand=new Set(start.hand.filter(c=>c.kind==="minion").map(c=>c.instanceId));
  const priorBoard=new Set(flow.before.board.map(c=>c.instanceId)),endBoard=new Map(flow.afterEndTurn.board.map(c=>[c.instanceId,c]));
  const shopOpportunities=start.shop.flatMap((c,index)=>{
    if(c.tier<5)return [];
    const action=legalActions.find(a=>a.type==="BUY_MINION"&&a.source?.zone==="shop"&&a.source.index===index);
    const purchase=purchases.find(p=>p.instanceId===c.instanceId);
    return [{index,definitionId:c.definitionId,tier:c.tier,legalBuy:!!action,price:action?.cost??null,actuallyBought:!!purchase,
      actualPaid:purchase?{currency:purchase.currency,amount:purchase.cost}:null,boardByEnd:endBoard.has(c.instanceId),
      recurringOnBoard:endBoard.get(c.instanceId)?.recurring??false}];
  });
  const handOpportunities=start.hand.flatMap((c,index)=>{
    if(c.kind!=="minion"||c.tier<5)return [];
    const actions=legalActions.filter(a=>a.source?.zone==="hand"&&a.source.index===index);
    return [{index,definitionId:c.definitionId,tier:c.tier,legalPlay:actions.some(a=>a.type==="PLAY_HAND_CARD"),
      legalMagnetize:actions.some(a=>a.type==="MAGNETIZE_MINION"),boardByEnd:endBoard.has(c.instanceId),recurringOnBoard:endBoard.get(c.instanceId)?.recurring??false}];
  });
  const rewardIndices=start.hand.flatMap((c,i)=>c.kind==="tripleReward"?[i]:[]);
  const rewards=rewardIndices.map(index=>({index,legalPlay:legalActions.some(a=>a.type==="PLAY_HAND_CARD"&&a.source?.zone==="hand"&&a.source.index===index)}));
  const addedHigh=flow.afterEndTurn.board.filter(c=>!priorBoard.has(c.instanceId)&&getMinionDefinition(c.definitionId).tier>=5).map(c=>({
    definitionId:c.definitionId,tier:getMinionDefinition(c.definitionId).tier,recurring:c.recurring,
    source:boardSource(c.instanceId,shop,hand,bought)}));
  const boughtHigh=purchases.filter(p=>getMinionDefinition(p.definitionId).tier>=5).map(p=>({definitionId:p.definitionId,tier:getMinionDefinition(p.definitionId).tier,
    cost:{currency:p.currency,amount:p.cost},openingShop:shop.has(p.instanceId),boardByEnd:endBoard.has(p.instanceId),
    soldSameTurn:flow.sales.some(s=>s.instanceId===p.instanceId)}));
  const row={seat,profile:flow.profile,stratum,round:flow.round,tier:flow.before.tier,endTier:flow.afterEndTurn.tier,
    boardSize:flow.before.board.length,effectiveHealth:flow.before.health+flow.before.armor,gold:flow.before.gold,
    endGold:flow.afterActions.gold,refreshes:flow.refreshes.length,observation,legalActions,plannerLegalActions,
    parityHash:stableDigest,shopOpportunities,handOpportunities,rewards,addedHigh,boughtHigh,
    highBoardStart:flow.before.board.filter(c=>getMinionDefinition(c.definitionId).tier>=5).length,
    highBoardEnd:flow.afterEndTurn.board.filter(c=>getMinionDefinition(c.definitionId).tier>=5).length};
  assertPublicCorpusValue(row);return row;
}
type Case=ReturnType<typeof inspectHighTierStart>;
type Game={seed:number;complete:boolean;draw:boolean;phases:number;trajectoryHash:string;cases:Case[];notExposed:{seat:number;stratum:Stratum}[];ranks:(number|null)[]};
export function summarizeHighTierStarts(games:Game[]){
  const cases=games.flatMap(g=>g.cases.map(r=>({...r,seed:g.seed})));
  const groups=Object.fromEntries(P.strata.map(stratum=>{
    const rows=cases.filter(r=>r.stratum===stratum),sum=(fn:(r:typeof rows[number])=>number)=>rows.reduce((s,r)=>s+fn(r),0);
    const count=(fn:(r:typeof rows[number])=>boolean)=>rows.filter(fn).length;
    const eligible=rows.filter(r=>r.shopOpportunities.some(c=>c.legalBuy&&!c.actuallyBought));
    const bought=rows.flatMap(r=>r.boughtHigh),added=rows.flatMap(r=>r.addedHigh);
    return [stratum,{scheduled:games.length*P.seats.length,exposed:rows.length,notExposed:games.length*P.seats.length-rows.length,
      exposedLobbies:new Set(rows.map(r=>r.seed)).size,fullBoard:count(r=>r.boardSize===7),lowHealth:count(r=>r.effectiveHealth<=12),
      openingShopHigh:sum(r=>r.shopOpportunities.length),openingShopLegal:sum(r=>r.shopOpportunities.filter(c=>c.legalBuy).length),
      openingShopActuallyBought:sum(r=>r.shopOpportunities.filter(c=>c.actuallyBought).length),openingShopLegalBought:sum(r=>r.shopOpportunities.filter(c=>c.legalBuy&&c.actuallyBought).length),
      openingShopBoughtBoard:sum(r=>r.shopOpportunities.filter(c=>c.actuallyBought&&c.boardByEnd).length),
      startHandHigh:sum(r=>r.handOpportunities.length),startHandLegal:sum(r=>r.handOpportunities.filter(c=>c.legalPlay||c.legalMagnetize).length),
      startHandBoard:sum(r=>r.handOpportunities.filter(c=>c.boardByEnd).length),startRewards:sum(r=>r.rewards.length),legalRewards:sum(r=>r.rewards.filter(c=>c.legalPlay).length),
      highBoardStart:sum(r=>r.highBoardStart),highBoardEnd:sum(r=>r.highBoardEnd),actualHighPurchases:bought.length,actualHighPurchaseOnBoard:bought.filter(c=>c.boardByEnd).length,
      addedHigh:added.length,addedHighRecurring:added.filter(c=>c.recurring).length,addedSource:Object.fromEntries((["opening-shop-purchase","opening-hand","later-purchase","unattributed"] as const).map(source=>[source,added.filter(c=>c.source===source).length])),
      unboughtLegalWindowCases:eligible.length,unboughtLegalLobbies:new Set(eligible.map(r=>r.seed)).size,unboughtLegalProfiles:new Set(eligible.map(r=>r.profile)).size,
      byProfile:Object.fromEntries(P.seats.map(seat=>[getAiStrategyProfile("player-"+seat).id,{exposed:rows.filter(r=>r.seat===seat).length,notExposed:games.length-rows.filter(r=>r.seat===seat).length}]))}];
  }));
  return {scheduledGames:games.length,completedGames:games.filter(g=>g.complete&&!g.draw).length,draws:games.filter(g=>g.draw).length,truncated:games.filter(g=>!g.complete).length,
    phases:games.reduce((sum,g)=>sum+g.phases,0),exposures:cases.length,parityPass:cases.length,groups,formalPromotion:false,
    warning:"Natural first decision-start strata; not independent rows, no alternative evaluated and no evidence that an unbought offer is better. Unattributed source is not a confirmed discover/triple."};
}
function verify(games:Game[]){
  check(games.length===P.seeds,"game coverage");
  games.forEach((g,i)=>{
    check(g.seed===P.startSeed+i,"seed order");check(g.complete&&!g.draw,"terminal game incomplete");
    const keys=[...g.cases.map(r=>r.seat+":"+r.stratum),...g.notExposed.map(r=>r.seat+":"+r.stratum)].sort();
    check(JSON.stringify(keys)===JSON.stringify(P.seats.flatMap(s=>P.strata.map(t=>s+":"+t)).sort()),"seat strata coverage");
    g.cases.forEach(r=>{check(startStratum(r.round,r.tier)===r.stratum,"bad stratum");assertPublicCorpusValue(r);});
  });
}
function run(protocolPath:string,journal:string,rawPath:string,reportPath:string){
  const protocol=readFileSync(protocolPath),frozen=JSON.parse(protocol.toString());
  const source={script:hash(readFileSync(new URL(import.meta.url))),engine:hash(readFileSync(new URL("../lib/game/engine.ts",import.meta.url)))};
  check(JSON.stringify(frozen.source)===JSON.stringify(source)&&JSON.stringify(frozen.plan)===JSON.stringify(P),"frozen protocol/source mismatch");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});closeSync(openSync(journal,"wx"));const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V119_ROSTER_VERSION),phases=0;
    const selected=new Map<string,Case>(),trajectory=createHash("sha256");
    for(;state.phase!=="gameOver"&&phases<P.maxPhases;phases++){
      const flow:AiRecruitFlowRow[]=[],next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>flow.push(row));
      const phaseHash=digest(next);check(phaseHash===digest(advanceHeadlessGame(state)),"observer altered natural phase");trajectory.update(phaseHash);
      const expected=state.phase==="recruit"?state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort():[];
      check(JSON.stringify(expected)===JSON.stringify(flow.map(r=>r.seat).sort()),"actual recruit coverage mismatch");
      for(const seat of P.seats){const row=flow.find(r=>r.seat===state.players[seat].id);if(!row)continue;
        const stratum=startStratum(row.round,row.before.tier);if(!stratum)continue;const key=seat+":"+stratum;if(selected.has(key))continue;
        selected.set(key,inspectHighTierStart(state,next,seat,row));}
      state=next;
    }
    const game={seed,complete:state.phase==="gameOver",draw:state.winnerId===null,phases,trajectoryHash:trajectory.digest("hex"),cases:[...selected.values()],
      notExposed:P.seats.flatMap(seat=>P.strata.filter(stratum=>!selected.has(seat+":"+stratum)).map(stratum=>({seat,stratum}))),
      ranks:P.seats.map(seat=>state.players[seat].id===state.winnerId?1:state.players[seat].placement??null)};
    appendFileSync(journal,JSON.stringify(game)+"\n");games.push(game);console.error(seed,game.cases.length,game.complete);
    check(game.complete&&!game.draw,"truncated/drawn lobby");
  }
  verify(games);const raw=Buffer.from(JSON.stringify(games)),gzip=gzipSync(raw,{level:9});writeFileSync(rawPath,gzip);
  const report={protocol:P,protocolSha256:hash(protocol),source,rules:aiLateGamePoolIdentity("frostlamp",S15_V119_ROSTER_VERSION),policy:AI_POLICY_VERSION,rawSha256:hash(raw),gzipSha256:hash(gzip),summary:summarizeHighTierStarts(games)};
  writeFileSync(reportPath,JSON.stringify(report,null,2)+"\n");
}
function verifyArchive(rawPath:string,reportPath:string){const gzip=readFileSync(rawPath),raw=gunzipSync(gzip),games=JSON.parse(raw.toString()) as Game[],report=JSON.parse(readFileSync(reportPath,"utf8"));verify(games);
  check(hash(raw)===report.rawSha256&&hash(gzip)===report.gzipSha256,"archive hash mismatch");check(JSON.stringify(summarizeHighTierStarts(games))===JSON.stringify(report.summary),"archive summary mismatch");console.log("verified archived observed rows, no game rerun");}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const args=process.argv.slice(2);if(args[0]==="--verify")verifyArchive(args[1],args[2]);else if(args.length===4)run(args[0],args[1],args[2],args[3]);else throw Error("protocol journal gzip report or --verify gzip report");}
