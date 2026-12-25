/** Development-only, actual buy -> reobserve -> safe sell -> reobserve -> play.
 * No trial action, private observations, live AI changes, or hidden random input. */
import {createHash} from "node:crypto";
import {appendFileSync,closeSync,openSync,readFileSync,writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gzipSync,gunzipSync} from "node:zlib";
import {AiTrainingEnvironment,type AiTrainingLegalAction} from "../lib/game/ai-training-environment.ts";
import {getMinionDefinition,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {advanceHeadlessGame,type GameState} from "../lib/game/engine.ts";
import type {AiTrainingMinionObservation,DeepReadonly} from "../lib/game/ai-training.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {assertPublicCorpusValue} from "./diagnose-ai-local-planner-prefix-v1.ts";

const HASH=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex");
const digest=(x:unknown)=>HASH(JSON.stringify(x));
const P={id:"frostlamp-v120-high-tier-growth-chain-v1",startSeed:101710001,seeds:24,maxPhases:80,
  oosStartSeed:101720001,oosSeeds:48,seats:[1,2,3,4,5,6,7] as const,minRound:12,minTier:5,
  minDivergences:20,rankGate:-0.05,maxProfileRankRegression:0.1};
type Observation=ReturnType<AiTrainingEnvironment["observe"]>;
type Card=DeepReadonly<AiTrainingMinionObservation>;
type Action=Readonly<AiTrainingLegalAction>;
type Pair={shopIndex:number;boardIndex:number;incoming:string;outgoing:string;gainAttack:number;gainHealth:number;growthAttack:number;growthHealth:number;cost:number};
function check(condition:unknown,message:string):asserts condition{if(!condition)throw Error(message);}
const keywords=["taunt","divineShield","reborn","stealth","resilient","poisonous","venomous","windfury","cleave","alwaysAttacksLowestAttack"] as const;
const metadata=new Set(["id","cardId","goldenCardId","name","tier","tribe","tribes","associatedTribes","effectSupport",
  "printedMechanics","legendary","attack","health","description","goldenDescription","collectible","sellValue","goldenSellValue","printedPurchaseCost",
  "battlecry","interactiveBattlecry",...keywords,"magnetic"]);
const bonusKeywords=["taunt","divineShield","reborn","resilient","venomous","windfury"] as const;
function tribe(card:Card,tag:string){return card.tribes.includes("all")||card.tribes.some(t=>t===tag);}
function uniqueBoardTribes(board:readonly Card[]){
  // Conservative count: each distinct single-tribe body cannot be selected for another type.
  return new Set(board.filter(c=>c.tribes.length===1&&c.tribes[0]!=="all"&&c.tribes[0]!=="neutral").map(c=>c.tribes[0])).size;
}
function plainSpent(card:Card){
  const d=getMinionDefinition(card.definitionId);
  return card.tier<=4&&!card.golden&&card.effectSupport==="complete"&&card.attachments.length===0&&card.learnedDeathrattles.length===0&&
    !card.grantsTripleReward&&!keywords.some(k=>card[k])&&Object.keys(card.effectCounters).length===0&&
    Object.entries(d).every(([key,value])=>metadata.has(key)||value===undefined||value===false);
}
/** One ordinary printed end-turn pulse only. This is a conservative current-board
 * estimate, not an assertion of future realized output or exact combat benefit. */
export function directGrowth(own:Observation["own"],card:Card,board:readonly Card[]){
  const d=getMinionDefinition(card.definitionId),effect=d.endOfTurn,scale=card.golden?2:1;
  if(!effect||card.effectSupport!=="complete"||d.timewarp||d.magnetic||d.interactiveBattlecry||
    card.attachments.length||card.learnedDeathrattles.length)return {attack:0,health:0};
  switch(effect.kind){
    case "onePerTribe":return {attack:effect.attack*scale*uniqueBoardTribes(board),health:effect.health*scale*uniqueBoardTribes(board)};
    case "dynamicWarbandEndOfTurn":return {attack:(effect.attack*scale+(card.effectCounters.dynamicEndOfTurnAttack??0))*board.length,
      health:(effect.health*scale+(card.effectCounters.dynamicEndOfTurnHealth??0))*board.length};
    case "buffPerDistinctBonusKeyword":{
      const n=board.filter(c=>effect.target==="otherFriendly"?c!==card:!!effect.tribe&&tribe(c,effect.tribe)).length;
      const pulses=1+bonusKeywords.filter(k=>board.some(c=>c[k])).length;
      return {attack:effect.attack*scale*n*pulses,health:effect.health*scale*n*pulses};
    }
    case "applyBloodGemToAllPerBonusKeyword":{
      // Ignore extra keywords, trigger multipliers, and indirect gem growth.
      const n=board.length-Number(!!effect.excludeSelf);
      const pulses=effect.count*(effect.goldenMode==="doubleCount"?scale:1);
      return {attack:own.bloodGemAttack*n*pulses,health:own.bloodGemHealth*n*pulses};
    }
    case "leftmostTribeRepeatPerCardPlayed":{
      const pulses=board.some(c=>tribe(c,effect.tribe))?1+own.cardsPlayedThisTurn:0;
      return {attack:effect.attack*scale*pulses,health:effect.health*scale*pulses};
    }
    case "buff":return {attack:effect.attack*scale,health:effect.health*scale}; // at least one target on a full board
    case "buffLowerThanSource":return {attack:effect.attack*scale*board.filter(c=>c.attack<card.attack).length,
      health:effect.health*scale*board.filter(c=>c.health<card.health).length};
    default:return {attack:0,health:0};
  }
}
const eligible=(o:Observation)=>o.public.round>=P.minRound&&o.own.alive&&o.own.tavernTier>=P.minTier&&o.own.board.length===7&&o.own.hand.length<=8&&!o.own.pendingInteraction;
function sameTribesOrNeutral(out:Card,incoming:Card){
  return out.tribes.length===0||out.tribes.every(t=>incoming.tribes.includes(t));
}
function pairAt(own:Observation["own"],incoming:Card,boardIndex:number,shopIndex:number,cost:number):Pair|null{
  const outgoing=own.board[boardIndex];
  if(!outgoing||incoming.golden||incoming.tier<5||!plainSpent(outgoing)||!sameTribesOrNeutral(outgoing,incoming)||
    (getMinionDefinition(outgoing.definitionId).battlecry?.length&&own.board.some(c=>getMinionDefinition(c.definitionId).endOfTurn?.kind==="triggerBothAdjacentBattlecries"))||
    own.board.filter(c=>c.definitionId===outgoing.definitionId).length!==1||
    [...own.hand,...own.shop].some(c=>c.definitionId===outgoing.definitionId))return null;
  const board=own.board.map((c,i)=>i===boardIndex?incoming:c);
  const growth=directGrowth(own,incoming,board);
  const gainAttack=incoming.attack-outgoing.attack+growth.attack,gainHealth=incoming.health-outgoing.health+growth.health;
  if(growth.attack+growth.health<=0||gainAttack<0||gainHealth<0||gainAttack+gainHealth<=0)return null;
  return {shopIndex,boardIndex,incoming:incoming.definitionId,outgoing:outgoing.definitionId,gainAttack,gainHealth,growthAttack:growth.attack,growthHealth:growth.health,cost};
}
export function selectHighTierGrowthChain(o:Observation,actions:readonly Action[]):Pair|null{
  if(!eligible(o))return null;
  const options:Pair[]=[];
  for(const action of actions){
    if(action.type!=="BUY_MINION"||action.source?.zone!=="shop"||action.cost?.currency!=="gold"||action.cost.amount<=0)continue;
    const incoming=o.own.shop[action.source.index];
    if(!incoming||[...o.own.board,...o.own.hand].some(c=>c.definitionId===incoming.definitionId))continue;
    for(const sell of actions){
      if(sell.type!=="SELL_MINION"||sell.source?.zone!=="board")continue;
      const pair=pairAt(o.own,incoming,sell.source.index,action.source.index,action.cost.amount);
      if(pair)options.push(pair);
    }
  }
  return options.sort((a,b)=>(b.gainAttack+b.gainHealth)-(a.gainAttack+a.gainHealth)||
    (b.growthAttack+b.growthHealth)-(a.growthAttack+a.growthHealth)||a.cost-b.cost||a.shopIndex-b.shopIndex||a.boardIndex-b.boardIndex)[0]??null;
}
function complete(state:GameState){let n=0;while(state.phase!=="gameOver"&&n++<P.maxPhases)state=advanceHeadlessGame(state);return state;}
function rank(state:GameState,seat:number){return state.phase==="gameOver"&&state.winnerId!==null?
  (state.players[seat].id===state.winnerId?1:state.players[seat].placement??null):null;}
function ownTotals(o:Observation){return {attack:o.own.board.reduce((n,c)=>n+c.attack,0),health:o.own.board.reduce((n,c)=>n+c.health,0),gold:o.own.gold,hand:o.own.hand.length,board:o.own.board.length};}
type Row={seat:number;profile:string;round:number;tier:number;observation:Observation;legalActions:readonly Action[];plan:Pair;actions:Action[];
  stopped:string|null;failure:string|null;parity:boolean;actualBefore:ReturnType<typeof ownTotals>;actualAfter:ReturnType<typeof ownTotals>|null;
  candidatePhaseHash:string|null;baselinePhaseHash:string;divergence:boolean;baselineRank:number|null;candidateRank:number|null;
  candidateKept:boolean;actualRandomActions:number};
type Game={seed:number;completed:boolean;draw:boolean;phases:number;observedEligibleBySeat:number[];cases:Row[]};
export function executeChain(env:AiTrainingEnvironment,plan:Pair,actions:readonly Action[],row:Pick<Row,"actions"|"stopped"|"actualRandomActions">){
  const buy=actions.find(a=>a.type==="BUY_MINION"&&a.source?.index===plan.shopIndex&&a.source.zone==="shop");
  check(buy,"planned buy absent");
  const step=(a:Action)=>{const r=env.step(a.token);check(r.accepted,"rejected "+a.type);row.actions.push(a);
    if(r.randomnessConsumed)row.actualRandomActions++;return r;};
  let r=step(buy);
  check(!r.observation.own.pendingInteraction,"buy opened interaction");
  const owned=r.observation.own.hand.filter(c=>c.kind==="minion"&&c.definitionId===plan.incoming);
  const outgoing=r.observation.own.board.findIndex(c=>c.definitionId===plan.outgoing);
  if(owned.length!==1||outgoing<0||r.observation.own.board.length!==7){row.stopped="buy changed ownership/board";return;}
  const acquired=owned[0] as Card;
  if(!pairAt(r.observation.own,acquired,outgoing,plan.shopIndex,plan.cost)){row.stopped="post-buy certificate failed";return;}
  const sell=r.legalActions.find(a=>a.type==="SELL_MINION"&&a.source?.zone==="board"&&a.source.index===outgoing);
  if(!sell){row.stopped="post-buy sale not legal";return;}
  r=step(sell);
  check(!r.observation.own.pendingInteraction,"sale opened interaction");
  const index=r.observation.own.hand.findIndex(c=>c.kind==="minion"&&c.definitionId===plan.incoming);
  const play=r.legalActions.find(a=>a.type==="PLAY_HAND_CARD"&&a.source?.zone==="hand"&&a.source.index===index&&a.boardIndex===Math.min(outgoing,r.observation.own.board.length));
  check(index>=0&&play,"sale did not leave legal play");
  r=step(play);
  check(!r.observation.own.pendingInteraction,"play opened interaction");
  check(r.observation.own.board.some(c=>c.definitionId===plan.incoming),"planned minion not played");
}
function summarize(games:readonly Game[]){
  const rows=games.flatMap(g=>g.cases);
  const metric=(r:readonly Row[])=>{const valid=r.filter(c=>!c.failure&&c.candidateRank!==null&&c.baselineRank!==null);
    const mean=(xs:number[])=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
    return {exposed:r.length,paired:valid.length,fullChains:r.filter(c=>c.actions.length===3&&!c.failure).length,
      divergences:valid.filter(c=>c.divergence).length,kept:r.filter(c=>c.candidateKept).length,failures:r.filter(c=>c.failure).length,
      rankDelta:mean(valid.map(c=>c.candidateRank!-c.baselineRank!)),topFourDelta:mean(valid.map(c=>Number(c.candidateRank!<=4)-Number(c.baselineRank!<=4))),
      winDelta:mean(valid.map(c=>Number(c.candidateRank===1)-Number(c.baselineRank===1)))};};
  const byProfile=Object.fromEntries(P.seats.map(seat=>[getAiStrategyProfile("player-"+seat).id,metric(rows.filter(r=>r.seat===seat))]));
  const clusters=games.map(g=>({seed:g.seed,...metric(g.cases)})).filter(c=>c.paired>0);
  const cluster=(k:"rankDelta"|"topFourDelta"|"winDelta")=>clusters.length?clusters.reduce((s,c)=>s+c[k]!,0)/clusters.length:null;
  const rankDelta=cluster("rankDelta"),topFourDelta=cluster("topFourDelta"),winDelta=cluster("winDelta"),all=metric(rows);
  const gate=games.length===P.seeds&&games.every(g=>g.completed&&!g.draw)&&all.failures===0&&all.divergences>=P.minDivergences&&
    Object.values(byProfile).every(v=>v.divergences>0&&v.rankDelta!==null&&v.rankDelta<=P.maxProfileRankRegression)&&rankDelta!==null&&rankDelta<=P.rankGate&&topFourDelta!==null&&topFourDelta>=0&&winDelta!==null&&winDelta>=0;
  return {scheduled:games.length*7,completed:games.filter(g=>g.completed&&!g.draw).length,phases:games.reduce((n,g)=>n+g.phases,0),
    eligibleStartCounts:P.seats.map(seat=>games.reduce((n,g)=>n+g.observedEligibleBySeat[seat],0)),notExposed:games.length*7-rows.length,
    all,byProfile,clusters,clusterMean:{rankDelta,topFourDelta,winDelta},devGate:gate,formalPromotion:false};
}
function verify(games:Game[]){check(games.length===P.seeds,"coverage");games.forEach((g,i)=>{
  check(g.seed===P.startSeed+i&&g.completed&&!g.draw,"game order/completion");check(new Set(g.cases.map(r=>r.seat)).size===g.cases.length,"duplicate case");
  for(const r of g.cases){assertPublicCorpusValue(r);check(eligible(r.observation)&&digest(selectHighTierGrowthChain(r.observation,r.legalActions))===digest(r.plan),"invalid archived pair");}
});}
function run(protocolPath:string,journal:string,rawPath:string,reportPath:string){
  const protocol=readFileSync(protocolPath),frozen=JSON.parse(protocol.toString());
  check(JSON.stringify(frozen.plan)===JSON.stringify(P)&&frozen.source===HASH(readFileSync(new URL(import.meta.url))),"frozen protocol/source mismatch");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});assertAiBenchmarkSeedAccess({startSeed:P.oosStartSeed,seeds:P.oosSeeds});closeSync(openSync(journal,"wx"));
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION),phases=0;
    const rows=new Map<number,{row:Row;branch:GameState|null}>(),counts=Array<number>(8).fill(0);
    for(;state.phase!=="gameOver"&&phases<P.maxPhases;phases++){
      const next=advanceHeadlessGame(state);
      if(state.phase==="recruit"&&state.round>=P.minRound)for(const seat of P.seats){
        if(rows.has(seat)||!state.players[seat].alive)continue;
        const env=AiTrainingEnvironment.fromHeadlessState(state,seat),o=env.observe();
        if(!eligible(o))continue;counts[seat]++;
        const actions=env.legalActions(),plan=selectHighTierGrowthChain(o,actions);if(!plan)continue;
        assertPublicCorpusValue(o);assertPublicCorpusValue(actions);assertPublicCorpusValue(plan);
        const row:Row={seat,profile:getAiStrategyProfile(state.players[seat].id).id,round:o.public.round,tier:o.own.tavernTier,observation:o,legalActions:actions,plan,actions:[],stopped:null,failure:null,parity:false,
          actualBefore:ownTotals(o),actualAfter:null,candidatePhaseHash:null,baselinePhaseHash:digest(next),divergence:false,baselineRank:null,candidateRank:null,candidateKept:false,actualRandomActions:0};
        let branch:GameState|null=null;
        try{
          const legacy=env.fork();legacy.completeLegacyRecruitTurn();row.parity=digest(legacy.snapshotForBenchmark())===row.baselinePhaseHash;check(row.parity,"staged legacy differs");
          executeChain(env,plan,actions,row);row.actualAfter=ownTotals(env.observe());env.completeLegacyRecruitTurn();branch=env.snapshotForBenchmark();
          row.candidatePhaseHash=digest(branch);row.divergence=row.candidatePhaseHash!==row.baselinePhaseHash;
          row.candidateKept=branch.players[seat].board.some(c=>c.definitionId===plan.incoming);
        }catch(error){row.failure=error instanceof Error?error.message:String(error);}
        rows.set(seat,{row,branch});
      }
      state=next;
    }
    for(const [seat,{row,branch}] of rows){row.baselineRank=rank(state,seat);if(!row.failure&&branch){row.candidateRank=rank(row.divergence?complete(branch):state,seat);if(row.candidateRank===null)row.failure="candidate truncated/drawn";}}
    const g={seed,completed:state.phase==="gameOver",draw:state.winnerId===null,phases,observedEligibleBySeat:counts,cases:[...rows.values()].map(x=>x.row)};
    appendFileSync(journal,JSON.stringify(g)+"\n");games.push(g);console.error(seed,g.cases.length,g.cases.filter(r=>!r.failure&&r.actions.length===3).length,g.completed);
    check(g.completed&&!g.draw,"baseline incomplete");
  }
  verify(games);const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(rawPath,gz);
  writeFileSync(reportPath,JSON.stringify({plan:P,protocolSha256:HASH(protocol),source:frozen.source,rules:aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION),policy:AI_POLICY_VERSION,rawSha256:HASH(raw),gzipSha256:HASH(gz),summary:summarize(games)},null,2)+"\n");
}
function verifyArchive(rawPath:string,reportPath:string){const gz=readFileSync(rawPath),raw=gunzipSync(gz),games=JSON.parse(raw.toString()) as Game[],r=JSON.parse(readFileSync(reportPath,"utf8"));verify(games);
  check(HASH(raw)===r.rawSha256&&HASH(gz)===r.gzipSha256&&JSON.stringify(summarize(games))===JSON.stringify(r.summary),"archive mismatch");console.log("verified archive without replay");}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const args=process.argv.slice(2);if(args[0]==="--verify")verifyArchive(args[1],args[2]);else if(args.length===4)run(args[0],args[1],args[2],args[3]);else throw Error("protocol journal gzip report or --verify gzip report");}
