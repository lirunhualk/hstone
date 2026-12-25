/** Read-only actual cast-to-combat audit. No alternative game is evaluated. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync,existsSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {pathToFileURL} from "node:url";
import {execFileSync} from "node:child_process";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow,type AiTargetedBuffCast} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
const sha=(v:Buffer|string)=>createHash("sha256").update(v).digest("hex");
export const START=101830001,COUNT=24;
const PROFILES=["player-1","player-2","player-3","player-4","player-5","player-6","player-7"];
const SIMPLE=new Set(["plainBloodGem","pointyArrow","tavernDishBanana","frostlampKindling","repairJob","seafoodStew"]);
type Identity={id:string;definitionId:string};
type Sale=AiRecruitFlowRow["sales"][number];
type Purchase=AiRecruitFlowRow["purchases"][number];
export type Turn={seat:string;profile:string;round:number;casts:AiTargetedBuffCast[];
  sales:Sale[];purchases:Purchase[];endBoard:Identity[];endHand:string[];combatBoard:Identity[];ghost:boolean};
type Game={seed:number;phases:number;trajectorySha256:string;turns:Turn[]};
const check=(ok:unknown,message:string)=>{if(!ok)throw Error(message);};
const unique=(ids:string[])=>new Set(ids).size===ids.length;
const matches=(cards:Identity[],id:string,definitionId:string)=>cards.some(c=>c.id===id&&c.definitionId===definitionId);
export function classifyCast(turn:Turn,cast:AiTargetedBuffCast){
  check(cast.salesBefore>=0&&cast.salesBefore<=cast.salesAfter&&cast.salesAfter<=turn.sales.length,"sales order");
  check(cast.purchaseCount>=0&&cast.purchaseCount<=turn.purchases.length,"purchase order");
  check(unique(cast.boardBefore.map(c=>c.id))&&unique(cast.legalBoardTargetIds)&&
    cast.legalBoardTargetIds.every(id=>cast.boardBefore.some(c=>c.id===id))&&
    cast.legalBoardTargetIds.includes(cast.targetId),"illegal recorded target");
  check(matches(cast.boardBefore,cast.targetId,cast.targetDefinitionId),"target identity");
  const paid=turn.purchases.slice(0,cast.purchaseCount).find(p=>p.kind==="tavernSpell"&&p.instanceId===cast.spellId&&p.definitionId===cast.definitionId);
  const delta=cast.targetAfter?cast.targetAfter.stats-cast.targetBefore.stats:null;
  const combat=matches(turn.combatBoard,cast.targetId,cast.targetDefinitionId);
  const end=matches(turn.endBoard,cast.targetId,cast.targetDefinitionId);
  const during=turn.sales.slice(cast.salesBefore,cast.salesAfter).some(s=>s.instanceId===cast.targetId&&s.definitionId===cast.targetDefinitionId);
  const later=turn.sales.slice(cast.salesAfter).some(s=>s.instanceId===cast.targetId&&s.definitionId===cast.targetDefinitionId);
  check(!(combat&&(during||later))&&!(during&&later),"impossible sale lineage");
  const destination=combat?"combat":later?"soldLater":during?"soldDuring":end?"endOnly":turn.endHand.includes(cast.targetId)?"hand":"other";
  const survivingAlternative=cast.boardBefore.some(c=>c.id!==cast.targetId&&cast.legalBoardTargetIds.includes(c.id)&&matches(turn.combatBoard,c.id,c.definitionId));
  const simple=(cast.family==="bloodGem"&&cast.effect==="plainBloodGem")||
    (cast.family==="tavernSpell"&&SIMPLE.has(cast.effect));
  const cleanWindow=delta!==null&&delta>0&&later&&survivingAlternative&&simple&&!cast.trackedOtherChange&&!cast.targetStructureChanged;
  return {delta,destination,paidCurrency:paid?.currency??null,paidCost:paid?.cost??0,survivingAlternative,cleanWindow};
}
function bucket(){return {turns:0,casts:0,positive:0,positiveStats:0,combatPositive:0,combatPositiveStats:0,
  soldLater:0,soldLaterPositiveStats:0,soldDuring:0,otherPositive:0,paidPositiveGold:0,paidLaterSoldGold:0,paidPositiveHealth:0,paidLaterSoldHealth:0,cleanWindows:0};}
type Bucket=ReturnType<typeof bucket>;
function update(b:Bucket,c:ReturnType<typeof classifyCast>){
  b.casts++;
  if(c.delta===null||c.delta<=0)return;
  b.positive++;b.positiveStats+=c.delta;
  if(c.destination==="combat"){b.combatPositive++;b.combatPositiveStats+=c.delta;}
  else if(c.destination==="soldLater"){b.soldLater++;b.soldLaterPositiveStats+=c.delta;}
  else if(c.destination==="soldDuring")b.soldDuring++;
  else b.otherPositive++;
  if(c.paidCurrency==="gold"){b.paidPositiveGold+=c.paidCost;if(c.destination==="soldLater")b.paidLaterSoldGold+=c.paidCost;}
  if(c.paidCurrency==="health"){b.paidPositiveHealth+=c.paidCost;if(c.destination==="soldLater")b.paidLaterSoldHealth+=c.paidCost;}
  if(c.cleanWindow)b.cleanWindows++;
}
export function summarize(games:Game[]){
  check(games.length===COUNT,"fixed number of games");
  const all=bucket(),bySeat:Record<string,Bucket>={},byFamily:Record<string,Bucket>={};
  const details:Array<{seed:number;seat:string;round:number;spell:string;target:string;delta:number|null;paidCost:number;paidCurrency:string|null}>=[];
  const cleanTurns=new Set<string>(),cleanSeats=new Set<string>(),cleanGames=new Set<number>();
  let phases=0;
  for(const [i,g] of games.entries()){
    check(g.seed===START+i&&g.phases>=1&&g.phases<=80&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"game coverage");
    phases+=g.phases;
    const turnKeys=new Set<string>();
    for(const t of g.turns){
      const key=t.seat+"/"+t.round;
      check(PROFILES.includes(t.seat)&&t.round>=9&&!turnKeys.has(key)&&unique(t.casts.map(c=>c.spellId))&&
        unique(t.sales.map(s=>s.instanceId))&&unique(t.purchases.map(p=>p.instanceId)),"turn or physical transaction duplicated");
      turnKeys.add(key);all.turns++;const own=bySeat[t.seat]??=bucket();own.turns++;
      const families=new Set<string>();
      for(const cast of t.casts){
        const c=classifyCast(t,cast),family=byFamily[cast.family]??=bucket();families.add(cast.family);
        for(const bucket of [all,own,family])update(bucket,c);
        if(c.cleanWindow){
          cleanTurns.add(g.seed+"/"+key);cleanSeats.add(t.seat);cleanGames.add(g.seed);
          details.push({seed:g.seed,seat:t.seat,round:t.round,spell:cast.definitionId,target:cast.targetDefinitionId,delta:c.delta,paidCost:c.paidCost,paidCurrency:c.paidCurrency});
        }
      }
      for(const family of families)byFamily[family].turns++;
    }
  }
  return {completeGames:games.length,phases,all,bySeat,byFamily,
    cleanDistinctTurns:cleanTurns.size,cleanSeats:[...cleanSeats].sort(),cleanIndependentGames:cleanGames.size,details,
    candidateCoverageGate:cleanTurns.size>=20&&cleanSeats.size===7,formalPromotion:false};
}
function run(protocolPath:string,journal:string,rawPath:string,resultPath:string){
  const file=readFileSync(protocolPath),p=JSON.parse(file.toString());
  check(p.startSeed===START&&p.count===COUNT&&p.version===LIVE_ROSTER_VERSION&&p.poolHash===aiLateGamePoolIdentity("frostlamp").poolHash,"frozen rule mismatch");
  check(p.baseline===execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),"baseline");
  check(p.engineSha256===sha(readFileSync(new URL("../lib/game/engine.ts",import.meta.url)))&&p.scriptSha256===sha(readFileSync(new URL(import.meta.url))),"source hash mismatch");
  check(!existsSync(journal)&&!existsSync(rawPath)&&!existsSync(resultPath),"one-use journal already exists");
  assertAiBenchmarkSeedAccess({startSeed:START,seeds:COUNT});
  // Claim the sample before initializing any natural game.
  writeFileSync(journal,JSON.stringify({kind:"start",protocolSha256:sha(file),start:START,count:COUNT})+"\n",{flag:"wx"});
  const games:Game[]=[];
  for(let seed=START;seed<START+COUNT;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION),phases=0;
    const turns:Turn[]=[],digest=createHash("sha256");
    while(state.phase!=="gameOver"&&phases<80){
      const rows:AiRecruitFlowRow[]=[];
      const input=sha(JSON.stringify(state));
      const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>rows.push(r),false,true);
      const baseline=advanceHeadlessGame(state);
      const a=sha(JSON.stringify(observed));
      check(a===sha(JSON.stringify(baseline))&&input===sha(JSON.stringify(state)),"observer parity "+seed+"/"+phases);
      if(state.phase==="recruit"){
        const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
        check(JSON.stringify(rows.map(r=>r.seat).sort())===JSON.stringify(expected),"recruit coverage");
        for(const r of rows.filter(r=>PROFILES.includes(r.seat)&&r.round>=9)){
          const battle=observed.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));
          check(battle&&r.targetedBuffs&&r.targetedBuffEndHandIds,"missing actual battle or observer");
          turns.push({seat:r.seat,profile:r.profile,round:r.round,casts:r.targetedBuffs!,sales:r.sales,purchases:r.purchases,
            endBoard:r.afterEndTurn.board.map(c=>({id:c.instanceId,definitionId:c.definitionId})),endHand:r.targetedBuffEndHandIds!,
            combatBoard:battle!.initialBoards[r.seat].map(c=>({id:c.instanceId,definitionId:c.definitionId})),ghost:battle!.isGhost});
        }
      }else check(rows.length===0,"observer outside recruit");
      digest.update(a);state=observed;phases++;
    }
    check(state.phase==="gameOver","truncated "+seed);
    const game={seed,phases,trajectorySha256:digest.digest("hex"),turns};
    games.push(game);appendFileSync(journal,JSON.stringify(game)+"\n");
    console.error("seed "+seed+" completed "+phases);
  }
  const raw=Buffer.from(games.map(g=>JSON.stringify(g)).join("\n")+"\n"),gzip=gzipSync(raw);
  const report={protocolSha256:sha(file),rawSha256:sha(raw),gzipSha256:sha(gzip),summary:summarize(games)};
  writeFileSync(rawPath,gzip);writeFileSync(resultPath,JSON.stringify(report,null,2)+"\n");
}
function verify(rawPath:string,resultPath:string){
  const compressed=readFileSync(rawPath),raw=gunzipSync(compressed),r=JSON.parse(readFileSync(resultPath,"utf8"));
  check(sha(compressed)===r.gzipSha256&&sha(raw)===r.rawSha256,"archive hash");
  check(JSON.stringify(summarize(raw.toString().trimEnd().split("\n").map(s=>JSON.parse(s))))===JSON.stringify(r.summary),"summary mismatch");
  console.log("Verified offline; no seeds initialized.");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==="--verify")verify(process.argv[3],process.argv[4]);
  else run(process.argv[2],process.argv[3],process.argv[4],process.argv[5]);
}
