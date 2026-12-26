/** Read-only native battle exchanges, no candidate policy or rank claims. */
import {createHash} from "node:crypto";
import {appendFileSync,writeFileSync,readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithResilientExchangeDiagnostics,type AiResilientExchangeReceipt} from "../lib/game/engine.ts";
import {S15_V143_ROSTER_VERSION} from "../lib/game/s15-rotation-v143.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
export const P=Object.freeze({startSeed:102680001,seeds:48,firstRound:9,maxPhases:80,minPositiveWindowsPerClass:20,minProfilesPerClass:4,minGamesPerClass:8,minNormalizedGap:0.12,minCommonProfileDirection:4});
const hash=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const sha=(x:Buffer)=>createHash("sha256").update(x).digest("hex");
function check(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
type Body={id:string;definitionId:string;health:number;taunt:boolean;shield:boolean;position:number};
type Side={seat:string;profile:string;round:number;initial:Body[];receipts:AiResilientExchangeReceipt[]};
type Game={seed:number;phases:number;trajectorySha256:string;allSides:number;sides:Side[]};
const blank=()=>({bodies:0,bodyHealth:0,bodiesWithAnyExchange:0,bodiesWithDirect:0,positiveBodies:0,criticalBodies:0,
  defender:0,retaliation:0,cleave:0,shieldBlocks:0,poisonLethal:0,matchingTaunt:0,changedTaunt:0,rawDamage:0,actualDamage:0,
  printedReduction:0,effectiveSaved:0,criticalSurvival:0,normalizedSum:0});
function bodyOutcome(body:Body,r:readonly AiResilientExchangeReceipt[]){
  const r0=r.filter(x=>x.originalRecipient&&x.recipientId===body.id);
  const relevant=r0.filter(x=>x.taunt===body.taunt);
  const out=blank();out.bodies=1;out.bodyHealth=body.health;out.bodiesWithAnyExchange=Number(r0.length>0);
  out.matchingTaunt=relevant.length;out.changedTaunt=r0.length-relevant.length;
  for(const x of relevant){
    out[x.role]++;out.rawDamage+=x.rawDamage;out.actualDamage+=x.appliedDamage;
    if(x.shieldBlocked)out.shieldBlocks++;
    if(x.poisonLethal)out.poisonLethal++;
    if(x.role!=="defender")continue;
    out.bodiesWithDirect=1;out.printedReduction+=x.rawDamage-x.scheduledDamage;
    // Only effective, non-poison/non-shield health saved on this identical
    // actual hit. An overkilled defender has zero effective saving. This is
    // not a replay of subsequent combat or a counterfactual victory.
    if(x.shieldBlocked||x.poisonLethal||x.poisonousOrVenomous||x.appliedDamage<=0)continue;
    const saved=Math.max(0,Math.min(x.rawDamage,x.healthBefore)-Math.min(x.appliedDamage,x.healthBefore));
    out.effectiveSaved+=saved;
    if(x.rawDamage>=x.healthBefore&&x.healthAfter>0&&x.appliedDamage<x.healthBefore)out.criticalSurvival++;
  }
  out.positiveBodies=Number(out.effectiveSaved>0);out.criticalBodies=Number(out.criticalSurvival>0);
  out.normalizedSum=Math.min(1,out.effectiveSaved/Math.max(1,body.health));
  return out;
}
type C=ReturnType<typeof blank>;
function add(dst:C,src:C){for(const k of Object.keys(dst) as (keyof C)[])dst[k]+=src[k];}
export function summarizeResilientExchange(games:readonly Game[]){
  const totals={taunt:blank(),plain:blank()},profiles:Record<string,{taunt:C;plain:C}>={};
  const windows={taunt:new Set<string>(),plain:new Set<string>()},gameIds={taunt:new Set<number>(),plain:new Set<number>()},
    profileIds={taunt:new Set<string>(),plain:new Set<string>()};
  let phases=0,allSides=0,acquiredOrNonOriginal=0,relevantSides=0;
  const seeds=new Set<number>();
  for(const game of games){
    check(!seeds.has(game.seed),"duplicate seed");seeds.add(game.seed);phases+=game.phases;allSides+=game.allSides;
    check(new Set(game.sides.map(s=>s.seat+"/"+s.round)).size===game.sides.length,"duplicate side");
    for(const row of game.sides){
      relevantSides++;
      check(row.round>=P.firstRound&&row.profile===getAiStrategyProfile(row.seat).id&&row.seat!=="player-0","bad side");
      check(new Set(row.initial.map(c=>c.id)).size===row.initial.length,"duplicate body");
      for(const r of row.receipts){
        check(!r.ghost&&r.round===row.round&&r.seat===row.seat&&r.rawDamage>0&&r.healthBefore>0,"bad actual receipt");
        check(r.scheduledDamage===(r.role==="defender"?Math.ceil(r.rawDamage/2):r.rawDamage),"wrong damage reduction");
        check(r.appliedDamage===(r.shieldBlocked?0:r.scheduledDamage),"wrong applied damage");
        check(!r.poisonLethal||r.poisonousOrVenomous,"inconsistent poison");
        if(!r.originalRecipient||!row.initial.some(c=>c.id===r.recipientId))acquiredOrNonOriginal++;
      }
      for(const body of row.initial){
        check(body.health>0&&Number.isInteger(body.position)&&body.position>=0,"bad initial health or position");
        const role=body.taunt?"taunt":"plain";
        const result=bodyOutcome(body,row.receipts);
        add(totals[role],result);
        const per=profiles[row.profile]??={taunt:blank(),plain:blank()};add(per[role],result);
        if(result.positiveBodies){
          windows[role].add(game.seed+"/"+row.seat+"/"+row.round);gameIds[role].add(game.seed);profileIds[role].add(row.profile);
        }
      }
    }
  }
  const mean=(c:C)=>c.bodies?c.normalizedSum/c.bodies:0;
  const commonDirection=Object.values(profiles).filter(p=>p.taunt.bodies&&p.plain.bodies&&mean(p.taunt)>mean(p.plain)).length;
  const coverage=Object.fromEntries((["taunt","plain"] as const).map(k=>[k,{positiveWindows:windows[k].size,profiles:profileIds[k].size,games:gameIds[k].size,meanNormalizedSaved:mean(totals[k])}]));
  const gap=mean(totals.taunt)-mean(totals.plain);
  const passed=(["taunt","plain"] as const).every(k=>windows[k].size>=P.minPositiveWindowsPerClass&&profileIds[k].size>=P.minProfilesPerClass&&gameIds[k].size>=P.minGamesPerClass)&&
    gap>=P.minNormalizedGap&&commonDirection>=P.minCommonProfileDirection;
  return {completed:games.length,phases,allSides,relevantSides,acquiredOrNonOriginal,totals,profiles,gate:{coverage,gap,commonDirection,passed}};
}
function observeGame(seed:number):Game{
  let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V143_ROSTER_VERSION),phases=0,allSides=0;
  const sides:Side[]=[],trajectory=createHash("sha256");
  while(state.phase!=="gameOver"&&phases<P.maxPhases){
    const receipts:AiResilientExchangeReceipt[]=[];
    const next=advanceHeadlessGameWithResilientExchangeDiagnostics(state,r=>receipts.push(r));
    const digest=hash(next);check(digest===hash(advanceHeadlessGame(state)),"phase parity "+seed+"/"+phases);
    if(state.phase==="recruit"&&state.round>=P.firstRound){
      const seen=new Set<string>();
      for(const battle of next.lastRoundBattles.filter(b=>b.round===state.round)){
        for(const seat of [battle.playerAId,battle.playerBId]){
          if(seat==="player-0"||(battle.isGhost&&seat===battle.playerBId))continue;
          check(!seen.has(seat),"duplicate battle");seen.add(seat);allSides++;
          const original=battle.initialBoards[seat];check(original,"missing initial board");
          const initial=original.flatMap((m,position)=>m.resilient&&m.health>0?[{id:m.instanceId,definitionId:m.definitionId,health:m.health,taunt:m.taunt===true,shield:m.divineShield===true,position}]:[]);
          const rr=receipts.filter(r=>r.seat===seat&&!r.ghost);
          if(initial.length||rr.length)sides.push({seat,profile:getAiStrategyProfile(seat).id,round:state.round,initial,receipts:rr});
        }
      }
      check(receipts.filter(r=>r.seat!=="player-0"&&!r.ghost).every(r=>seen.has(r.seat)),"unattached receipt");
    }else if(state.phase!=="recruit")check(!receipts.length,"observer outside combat phase");
    state=next;phases++;trajectory.update(digest);
  }
  check(state.phase==="gameOver","truncated "+seed);
  return {seed,phases,trajectorySha256:trajectory.digest("hex"),allSides,sides};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const arg=(k:string)=>{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];};
  if(process.argv.includes("--verify")){
    const raw=gunzipSync(readFileSync(arg("--archive")));check(sha(raw)===arg("--sha256"),"raw hash mismatch");
    const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l)),report=rows.pop();
    check(rows.length===P.seeds&&rows.every((e,i)=>e.kind==="complete"&&e.game.seed===P.startSeed+i),"wrong seed schedule");
    check(report?.kind==="summary"&&hash(report.protocol)===hash(P)&&hash(report.summary)===hash(summarizeResilientExchange(rows.map(e=>e.game))),"summary mismatch");
    console.log(JSON.stringify(report.summary.gate));
  }else{
    assertAiBenchmarkSeedAccess(P);const file=arg("--journal");writeFileSync(file,"",{flag:"wx"});const games:Game[]=[];
    for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
      const game=observeGame(seed);games.push(game);appendFileSync(file,JSON.stringify({kind:"complete",game})+"\n");
      console.error("complete",seed,game.phases,game.sides.length);
    }
    const report={kind:"summary",protocol:P,rules:aiLateGamePoolIdentity("frostlamp",S15_V143_ROSTER_VERSION),
      source:Object.fromEntries(["../lib/game/engine.ts","./diagnose-ai-resilient-exchange-v1.ts"].map(f=>[f,sha(readFileSync(new URL(f,import.meta.url)))])),
      scope:"Direct actual Resilient exchanges on original initial-board bodies with matching actual Taunt; separate role, shield/poison, exact immediate effective health saved and critical survival. Includes initial bodies with no receipts. Observational normalized difference and local same-hit arithmetic, never hypothetical opponent, global causal strength or rank.",
      summary:summarizeResilientExchange(games)};
    appendFileSync(file,JSON.stringify(report)+"\n");writeFileSync(arg("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
