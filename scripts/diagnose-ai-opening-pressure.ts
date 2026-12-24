import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {getMinionDefinition,S15_V80_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame} from "../lib/game/engine.ts";
import {getAiStrategyProfile} from "../lib/game/ai.ts";
import type {BattleSummary,PlayerId} from "../lib/game/types.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";

// Attribute only actual unretained positive stat events before the first
// ordinary attack, in the immediately preceding source's Start-of-Combat
// event segment. Exclude growing/retained engines, unknown attribution,
// and generated recipients instead of assuming all opening gains are equal.
const eligible=(definitionId:string)=>getMinionDefinition(definitionId).startOfCombat?.some(effect=>
  effect.kind==="buff"||effect.kind==="buffRandomOtherTribe"||
  effect.kind==="gainStatsAndBonusKeywordPerRepresentedTribe"||
  effect.kind==="gainHighestHandAttack"||
  effect.kind==="gainAllHandMinionStats"&&!effect.target)??false;
export function summarizeOpeningBattleSide(battle:BattleSummary,playerId:PlayerId,tier:number){
  const initial=battle.initialBoards[playerId]??[];
  const ids=new Set(initial.map(c=>c.instanceId));
  const sources=new Set(initial.filter(c=>eligible(c.definitionId)).map(c=>c.instanceId));
  const opened=new Set<string>();let precedingSource:string|null=null;
  let attack=0,health=0,events=0;
  for(const event of battle.events){
    if(event.type==="attack")break;
    if(event.type==="startOfCombat"){precedingSource=event.actorPlayerId===playerId&&event.actorInstanceId&&sources.has(event.actorInstanceId)?event.actorInstanceId:null;
      if(precedingSource)opened.add(precedingSource);continue;}
    if(!precedingSource||event.type!=="buff"||event.actorPlayerId!==playerId||event.actorInstanceId!==precedingSource||
       event.targetPlayerId!==playerId||!event.targetInstanceId||!ids.has(event.targetInstanceId)||event.retained!==false)continue;
    const a=Math.max(0,event.attackDelta??0),h=Math.max(0,event.healthDelta??0);
    if(a+h<=0)continue;
    attack+=a;health+=h;events++;
  }
  const a=battle.playerAId===playerId;
  const hp=(a?battle.playerAHealthBefore:battle.playerBHealthBefore)+(a?battle.playerAArmorBefore:battle.playerBArmorBefore);
  const initialStats=initial.reduce((sum,c)=>sum+c.attack+c.health,0);
  const statGain=attack+health;
  return {profile:getAiStrategyProfile(playerId).id,round:battle.round,tier,healthAndArmor:hp,boardSize:initial.length,
    eligibleSources:sources.size,openedSources:opened.size,events,initialStats,attackGain:attack,healthGain:health,
    statGain,meaningful:statGain>=Math.max(10,initialStats*0.10),lowRunway:hp<=20&&initial.length>=5,
    result:battle.winnerId===null?"draw":battle.winnerId===playerId?"win":"loss",
    damageTaken:a?battle.damageToPlayerA:battle.damageToPlayerB};
}
type Row=ReturnType<typeof summarizeOpeningBattleSide>;
function totals(input:readonly Row[]){
  return {sides:input.length,withEligible:input.filter(r=>r.eligibleSources>0).length,withActuallyOpened:input.filter(r=>r.openedSources>0).length,
    realPositiveGain:input.filter(r=>r.statGain>0).length,meaningful:input.filter(r=>r.meaningful).length,
    gains:input.reduce((sum,r)=>sum+r.statGain,0),losses:input.filter(r=>r.result==="loss").length,
    damageTaken:input.reduce((sum,r)=>sum+r.damageTaken,0)};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const startSeed=99_640_001,seeds=24;assertAiBenchmarkSeedAccess({startSeed,seeds});
  const rows:Row[]=[];let completed=0,truncated=0,steps=0;
  for(let seed=startSeed;seed<startSeed+seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V80_ROSTER_VERSION);
    for(let n=0;n<80&&state.phase!=="gameOver";n++){
      const phase=state.phase;state=advanceHeadlessGame(state);steps++;
      if(phase!=="recruit"||state.phase!=="combat")continue;
      for(const battle of state.lastRoundBattles)for(const id of [battle.playerAId,battle.playerBId]){
        if(battle.isGhost&&id===battle.playerBId)continue;
        const player=state.players.find(p=>p.id===id)!;
        if(player.tavernTier>=4&&battle.round>=6)rows.push(summarizeOpeningBattleSide(battle,id,player.tavernTier));
      }
    }
    if(state.phase==="gameOver")completed++;else truncated++;
  }
  const scope=rows.filter(r=>r.lowRunway);
  const byProfile=Object.fromEntries([...new Set(rows.map(r=>r.profile))].sort().map(profile=>[profile,totals(scope.filter(r=>r.profile===profile))]));
  console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V80_ROSTER_VERSION),startSeed,seeds,completed,truncated,steps,
    total:totals(rows),lowRunway:totals(scope),byProfile,
    byHealth:{under20:totals(rows.filter(r=>r.healthAndArmor<=20)),
      between21and30:totals(rows.filter(r=>r.healthAndArmor>20&&r.healthAndArmor<=30)),
      above30:totals(rows.filter(r=>r.healthAndArmor>30))},
    rows,scope:"Non-ghost R6+ T4+ real battles. Only unretained stat events in eligible initial source Start-of-Combat segment before first ordinary attack. Threshold is descriptive coverage, not causal outcome. Source opens can be uncredited or no target.",
    scriptSha256:createHash("sha256").update(readFileSync(new URL(import.meta.url))).digest("hex")}));
  if(truncated)process.exitCode=1;
}
