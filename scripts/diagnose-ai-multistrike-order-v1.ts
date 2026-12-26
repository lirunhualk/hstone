/** Fixed single-seat development screen. Actual final order, no hidden
 * opponent board, no new game rules, and no production policy promotion. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithMultiStrikeOrderDevelopment,type AiMultiStrikeOrderReceipt} from "../lib/game/engine.ts";
import {S15_V147_ROSTER_VERSION} from "../lib/game/s15-rotation-v147.ts";
import {AI_POLICY_VERSION,getAiStrategyProfile} from "../lib/game/ai.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {competitionRankGroups,weightedRankBounds,type Metric,type Bounds} from "./ai-tie-rank-bounds.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

export const P=Object.freeze({version:S15_V147_ROSTER_VERSION,startSeed:102800001,seeds:49,seatRule:"1+(seed-startSeed)%7",
  maxPhases:80,minInterventionSeatRounds:20,minInterventionGames:14,minProfiles:7,minGamesPerProfile:2,
  meanWorstRankMax:-0.05,meanWorstTop4Min:0,meanWorstWinMin:0,profileWorstRankMax:0.10});
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
const digest=(x:unknown)=>sha(JSON.stringify(x));
function check(v:unknown,msg:string):asserts v{if(!v)throw Error(msg);}
const seatFor=(seed:number)=>1+(seed-P.startSeed)%7;
type Row=AiMultiStrikeOrderReceipt&{phase:number;initialOrder:string[];opponentGhost:boolean;advancedAttacks:number;delayedAttacks:number;
  advancedFirstAttack:number|null;delayedFirstAttack:number|null;combatResult:"win"|"tie"|"loss";receivedDamage:number;dealtDamage:number};
type Arm={complete:boolean;placements:(number|null)[];phaseDigests:string[];rows:Row[];parityChecks:number};
type Game={seed:number;seat:number;baseline:Arm;candidate:Arm};
function arm(seed:number,seat:number,enabled:boolean):Arm{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),parityChecks=0;
  const rows:Row[]=[],phaseDigests:string[]=[];
  const id=state.players[seat].id;
  while(state.phase!=="gameOver"&&phaseDigests.length<P.maxPhases){
    const before=digest(state),observed:AiMultiStrikeOrderReceipt[]=[];
    const next=advanceHeadlessGameWithMultiStrikeOrderDevelopment(state,id,enabled,r=>observed.push(r));
    if(!enabled){check(digest(advanceHeadlessGame(state))===digest(next),"observer baseline altered gameplay");parityChecks++;}
    check(digest(state)===before,"input mutated");phaseDigests.push(digest(next));
    for(const r of observed){
      const battle=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===id||(!b.isGhost&&b.playerBId===id)));
      check(battle,"actual battle missing");const initialOrder=battle.initialBoards[id].map(c=>c.instanceId);
      const attacks=(sourceId:string)=>battle.events.filter(e=>e.type==="attack"&&e.actorPlayerId===id&&e.actorInstanceId===sourceId);
      const adv=attacks(r.advanced.id),del=attacks(r.delayed.id),a=battle.playerAId===id;
      rows.push({...r,phase:phaseDigests.length,initialOrder,opponentGhost:battle.isGhost,advancedAttacks:adv.length,delayedAttacks:del.length,
        advancedFirstAttack:adv[0]?.index??null,delayedFirstAttack:del[0]?.index??null,
        combatResult:battle.winnerId===null?"tie":battle.winnerId===id?"win":"loss",
        receivedDamage:a?battle.damageToPlayerA:battle.damageToPlayerB,dealtDamage:a?battle.damageToPlayerB:battle.damageToPlayerA});
    }
    state=next;
  }
  return {complete:state.phase==="gameOver",placements:state.players.map(p=>p.placement??null),phaseDigests,rows,parityChecks};
}
const metrics:Metric[]=["rank","top4","win"];
const zero=():Bounds=>({lower:0,midrank:0,upper:0});
function bounds(g:Game,metric:Metric):Bounds|null{
  if(!g.baseline.complete||!g.candidate.complete)return null;
  if(!g.candidate.rows.length){check(digest(g.candidate.phaseDigests)===digest(g.baseline.phaseDigests),"zero-action trajectories differ");return zero();}
  const w=Array.from({length:8},(_,seat)=>Number(seat===g.seat));
  const a=weightedRankBounds(g.baseline.placements,w,metric),b=weightedRankBounds(g.candidate.placements,w,metric);
  return {lower:b.lower-a.upper,midrank:b.midrank-a.midrank,upper:b.upper-a.lower};
}
export function verifyMultiStrikeGames(games:Game[]){
  check(games.length===P.seeds,"scheduled games");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.seat===seatFor(g.seed),"schedule");
    const id="player-"+g.seat;
    check(g.baseline.parityChecks===g.baseline.phaseDigests.length&&g.candidate.parityChecks===0,"parity denominator");
    for(const [enabled,a] of [[false,g.baseline],[true,g.candidate]] as const){
      if(a.complete)competitionRankGroups(a.placements);
      check(a.phaseDigests.length>0&&a.phaseDigests.length<=P.maxPhases&&a.phaseDigests.every(h=>/^[a-f0-9]{64}$/.test(h)),"phase hashes");
      check(new Set(a.rows.map(r=>r.round)).size===a.rows.length,"duplicate seat round");
      for(const r of a.rows){
        check(r.seat===id&&r.changed===enabled&&r.round>=9&&r.tier>=4&&r.boardSize>=5&&r.boardSize<=7&&
          r.fromIndex>=1&&r.fromIndex<r.boardSize&&r.phase>=1&&r.phase<=a.phaseDigests.length,"invalid actual intervention");
        check(r.advanced.id!==r.delayed.id&&r.advanced.attack>0&&r.advanced.health>0&&r.delayed.attack>0&&r.delayed.health>0&&
          (r.advanced.windfury||r.advanced.cleave)&&r.advanced.attack<=r.delayed.attack&&r.advanced.attack*2>r.delayed.attack&&
          (!r.delayed.shield||r.advanced.shield)&&(r.advanced.shield||r.advanced.health>=r.delayed.health),"invalid visible pair");
        check(r.initialOrder.length===r.boardSize&&new Set(r.initialOrder).size===r.initialOrder.length&&
          r.initialOrder[r.fromIndex-1]===(enabled?r.advanced.id:r.delayed.id)&&
          r.initialOrder[r.fromIndex]===(enabled?r.delayed.id:r.advanced.id),"actual combat order differs");
        for(const [count,first] of [[r.advancedAttacks,r.advancedFirstAttack],[r.delayedAttacks,r.delayedFirstAttack]] as const)
          check(Number.isSafeInteger(count)&&count>=0&&(count===0?first===null:Number.isSafeInteger(first)&&first!>=0),"invalid strike receipt");
        check(r.receivedDamage>=0&&r.dealtDamage>=0&&["win","loss","tie"].includes(r.combatResult),"bad outcome");
      }
    }
    if(!g.candidate.rows.length)check(digest(g.candidate.phaseDigests)===digest(g.baseline.phaseDigests),"no intervention parity");
  }
}
export function summarizeMultiStrikeGames(games:Game[]){
  const score=(rows:Game[])=>Object.fromEntries(metrics.map(m=>{
    const values=rows.map(g=>bounds(g,m));if(values.some(v=>v===null))return [m,null];
    return [m,Object.fromEntries(["lower","midrank","upper"].map(k=>[k,values.reduce((s,b)=>s+b![k as keyof Bounds],0)/rows.length]))];
  })) as Record<Metric,Bounds|null>;
  const perArm=(rows:Row[])=>({windows:rows.length,ghostOpponents:rows.filter(r=>r.opponentGhost).length,
    windfury:rows.filter(r=>r.advanced.windfury).length,cleave:rows.filter(r=>r.advanced.cleave).length,
    shield:rows.filter(r=>r.advanced.shield).length,actuallyAttacked:rows.filter(r=>r.advancedAttacks>0).length,
    advancedAttacks:rows.reduce((n,r)=>n+r.advancedAttacks,0),delayedAttacks:rows.reduce((n,r)=>n+r.delayedAttacks,0),
    advancedFirst:rows.filter(r=>r.advancedFirstAttack!==null&&(r.delayedFirstAttack===null||r.advancedFirstAttack<r.delayedFirstAttack)).length,
    survivedToTwoAttacks:rows.filter(r=>r.advancedAttacks>=2).length,wins:rows.filter(r=>r.combatResult==="win").length,
    losses:rows.filter(r=>r.combatResult==="loss").length,receivedDamage:rows.reduce((n,r)=>n+r.receivedDamage,0),dealtDamage:rows.reduce((n,r)=>n+r.dealtDamage,0)});
  const byProfile=Array.from({length:7},(_,i)=>i+1).map(seat=>{
    const rows=games.filter(g=>g.seat===seat);
    return {seat,profile:getAiStrategyProfile("player-"+seat).id,games:rows.length,changedGames:rows.filter(g=>g.candidate.rows.length>0).length,
      baseline:perArm(rows.flatMap(g=>g.baseline.rows)),candidate:perArm(rows.flatMap(g=>g.candidate.rows)),bounds:score(rows)};
  });
  const aggregate=score(games),candidateRows=games.flatMap(g=>g.candidate.rows),baseRows=games.flatMap(g=>g.baseline.rows);
  const exposure=new Set(games.flatMap(g=>g.candidate.rows.map(r=>g.seed+":"+g.seat+":"+r.round))).size;
  const interventionGames=games.filter(g=>g.candidate.rows.length>0).length;
  const profiles=byProfile.filter(p=>p.changedGames>0).length;
  const gate=games.every(g=>g.baseline.complete&&g.candidate.complete)&&exposure>=P.minInterventionSeatRounds&&
    interventionGames>=P.minInterventionGames&&profiles>=P.minProfiles&&byProfile.every(p=>p.changedGames>=P.minGamesPerProfile)&&
    aggregate.rank!==null&&aggregate.rank.upper<=P.meanWorstRankMax&&aggregate.top4!.lower>=P.meanWorstTop4Min&&aggregate.win!.lower>=P.meanWorstWinMin&&
    byProfile.every(p=>p.bounds.rank!==null&&p.bounds.rank.upper<=P.profileWorstRankMax);
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),
    games:games.length*2,completed:games.reduce((s,g)=>s+Number(g.baseline.complete)+Number(g.candidate.complete),0),
    baselineParityChecks:games.reduce((s,g)=>s+g.baseline.parityChecks,0),exactNoChangePairs:games.filter(g=>!g.candidate.rows.length).length,
    interventionSeatRounds:exposure,interventionGames,interventionProfiles:profiles,baseline:perArm(baseRows),candidate:perArm(candidateRows),
    aggregate,byProfile,developmentGate:gate,formalPromotion:false};
}
function sources(){return Object.fromEntries(["./diagnose-ai-multistrike-order-v1.ts","./ai-tie-rank-bounds.ts","../lib/game/engine.ts","../lib/game/ai.ts","../lib/game/ai-multistrike-order.ts","../tests/ai-late-game.test.ts"].map(p=>[p,sha(readFileSync(new URL(p,import.meta.url)))]));}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({parent:"e04932740e3e6800e05136731602bf5e157f39fb",protocol:P,sources:sources(),
  pool:aiLateGamePoolIdentity("frostlamp",P.version),scope:"Single physical seat per fresh seed. One visible ordinary-body multistrike adjacent advance, after baseline actual final positions. Full paired outcomes; no hidden opponent data; same version. Actual strike counts descriptive, not counterfactual causality. Dev gate only."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  verifyMultiStrikeGames(games);check(sha(gz)===report.gzipSha256&&sha(raw)===report.rawSha256,"archive hash");
  check(JSON.stringify(summarizeMultiStrikeGames(games))===JSON.stringify(report.summary),"report");console.log("verified without seeded rerun");
}else{
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());
  check(digest(P)===digest(p.protocol)&&digest(sources())===digest(p.sources)&&digest(aiLateGamePoolIdentity("frostlamp",P.version))===digest(p.pool),"frozen protocol or source");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    const seat=seatFor(seed),g={seed,seat,baseline:arm(seed,seat,false),candidate:arm(seed,seat,true)};
    games.push(g);appendFileSync(args[1],JSON.stringify(g)+"\n");console.error(seed,seat,g.baseline.rows.length,g.candidate.rows.length,g.baseline.complete,g.candidate.complete);
  }
  verifyMultiStrikeGames(games);const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});
  writeFileSync(args[2],gz);writeFileSync(args[3],JSON.stringify({protocolSha256:sha(protocol),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarizeMultiStrikeGames(games)},null,2)+"\n");
}
