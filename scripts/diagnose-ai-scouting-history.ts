/** Offline validation of stale, personally observed combat snapshots.
 * The present opponent's initial board is read only after actual combat,
 * for labels; no modification or policy inference takes place. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import type {BattleSummary,PlayerId} from "../lib/game/types.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

type Scout={round:number;shieldTaunt:boolean;cleave:boolean;taunt:boolean};
type PairHistory=Map<string,Scout>;
const key=(own:PlayerId,rival:PlayerId)=>own+"|"+rival;
export function scoutFromBattle(battle:BattleSummary,rival:PlayerId):Scout{
  const cards=battle.initialBoards[rival]??[];
  return {round:battle.round,shieldTaunt:cards.some(c=>c.taunt&&c.divineShield),cleave:cards.some(c=>c.cleave),taunt:cards.some(c=>c.taunt)};
}
export function rememberOwnEncounter(history:PairHistory,battle:BattleSummary){
  // Only a real personal fight exposes a rival board; no ghost or other-seat sharing.
  if(battle.isGhost)return;
  for(const [own,rival] of [[battle.playerAId,battle.playerBId],[battle.playerBId,battle.playerAId]] as const)
    history.set(key(own,rival),scoutFromBattle(battle,rival));
}
export function previousOwnEncounter(history:PairHistory,own:PlayerId,rival:PlayerId,round:number):Scout|null{
  const prior=history.get(key(own,rival));
  return prior&&prior.round<round&&round-prior.round<=4?prior:null;
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const startSeed=100260001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
  type Row={seed:number;seat:number;profile:string;round:number;age:number|null;prior:Scout|null;actual:Scout};
  const rows:Row[]=[];let completed=0,truncated=0,steps=0;
  for(let seed=startSeed;seed<startSeed+seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,LIVE_ROSTER_VERSION);
    const history:PairHistory=new Map();
    for(let i=0;i<80&&state.phase!=="gameOver";i++){
      const phase=state.phase;state=advanceHeadlessGame(state);steps++;
      if(phase!=="recruit"||!["combat","gameOver"].includes(state.phase))continue;
      for(const battle of state.lastRoundBattles){
        if(!battle.isGhost){
          for(const [own,rival] of [[battle.playerAId,battle.playerBId],[battle.playerBId,battle.playerAId]] as const){
            const seat=state.players.findIndex(p=>p.id===own);
            if(seat>=1&&battle.round>=8&&state.players[seat].tavernTier>=3){
              const prior=previousOwnEncounter(history,own,rival,battle.round);
              const actual=scoutFromBattle(battle,rival);
              rows.push({seed,seat,profile:getAiStrategyProfile(own).id,round:battle.round,age:prior?battle.round-prior.round:null,prior,actual});
            }
          }
        }
        rememberOwnEncounter(history,battle);
      }
    }
    if(state.phase==="gameOver")completed++;else truncated++;
    console.error("scouting history "+seed+" complete");
  }
  const summarize=(rs:Row[])=>({total:rs.length,coverage:rs.filter(r=>r.prior).length,
    match:Object.fromEntries((["shieldTaunt","cleave","taunt"] as const).map(k=>{
      const known=rs.filter(r=>r.prior!==null),pred=known.filter(r=>r.prior![k]);
      return [k,{predictedPositive:pred.length,truePositive:pred.filter(r=>r.actual[k]).length,
          actualPositive:known.filter(r=>r.actual[k]).length,correct:known.filter(r=>r.prior![k]===r.actual[k]).length,
          alwaysFalseCorrect:known.filter(r=>!r.actual[k]).length}];
    }))});
  const ages=Object.fromEntries([1,2,3,4].map(age=>[age,summarize(rows.filter(r=>r.age===age))]));
  const profiles=Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(profile=>[profile,summarize(rows.filter(r=>r.profile===profile))]));
  console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,
    scope:"Actual real non-ghost personal encounters, R8+ T3+ physical AI seats, previous observation <=4 rounds not cross-seat sharing or hidden live info, actual next fight board used only as offline label. No win-rate or causal rank estimate.",
    gate:"At least 100 extra age2–4 opportunities, all seven profiles, at least 30 predicted shieldTaunt and cleave positives each; precision >=0.65 for each, accuracy above always-false for each in age2–4 subset; otherwise do not claim broad scouting improvement.",
    totals:summarize(rows),additional:summarize(rows.filter(r=>r.age!==null&&r.age>=2)),ages,profiles,additionalProfiles:Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(profile=>[profile,summarize(rows.filter(r=>r.profile===profile&&r.age!==null&&r.age>=2))])),
    rows,scriptSha256:createHash("sha256").update(readFileSync(new URL(import.meta.url))).digest("hex")},null,2));
  if(truncated)process.exitCode=1;
}
