/** Actual same-round recruit-to-combat physical identities; no policy override. */
import {createHash} from "node:crypto";
import {appendFileSync, closeSync, existsSync, openSync, readFileSync, writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {getMinionDefinition,S15_V111_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow} from "../lib/game/engine.ts";
import type {BattleSummary,MinionInstance} from "../lib/game/types.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {verifyBalancedSeedManifest} from "./verify-balanced-seed-manifest.ts";

const sha=(b:string|Buffer)=>createHash("sha256").update(b).digest("hex");
const namedSeats=Array.from({length:7},(_,i)=>"player-"+(i+1));
const signals=new Set(["startOfCombat","trigger","avenge","buff","handBuff","keywordRemoved","summon","cardGain","goldReward","tavernSpellCast"]);
type Origin="retained"|"paidGold"|"paidHealth"|"otherActionAddition"|"endTurnAddition"|"combatOnly";
type Purchase={id:string;definitionId:string;currency:"gold"|"health";cost:number};
export interface CombatLineageBody {
  id:string;definitionId:string;index:number;origin:Origin;cost:number|null;
  attack:number;health:number;golden:boolean;recurring:boolean;simple:boolean;
  attackEvents:number;enemyTargetedEvents:number;enemyDamageEvents:number;grossEnemyDamage:number;enemyShieldsBroken:number;
  sourceSignals:number;firstAttack:number|null;firstDeath:number|null;survivedSameId:boolean;
  precedingLowerAttackInitiator:boolean;structuralWindow:boolean;
}
export interface CombatLineageSide {
  seat:string;profile:string;round:number;tier:number;ghost:boolean;outcome:"win"|"loss"|"tie";damageTaken:number;
  beforeIds:string[];actionIds:string[];endIds:string[];purchases:Purchase[];sales:string[];
  bodies:CombatLineageBody[];
}
export interface CombatLineageGame {seed:number;phaseCount:number;trajectorySha256:string;sides:CombatLineageSide[];}
function simpleBody(c:MinionInstance,recurring:boolean):boolean{
  const d=getMinionDefinition(c.definitionId);
  // Conservative listed-role exclusion. This is not proof that all passive
  // combat contributions are represented in the events or checked here.
  return !recurring&&c.attack>0&&!c.taunt&&!c.divineShield&&!c.venomous&&!c.poisonous&&!c.reborn&&!c.windfury&&!c.cleave&&!c.stealth&&!c.resilient&&
    c.attachments.length===0&&!c.learnedDeathrattles?.length&&!c.temporaryCrabDeathrattles&&!c.temporaryGoldenCrabDeathrattles&&!c.crabDeathrattles&&!c.goldenCrabDeathrattles&&
    !d.deathrattle?.length&&!d.startOfCombat?.length&&!d.rally?.length&&!d.avenge&&!d.aura&&!d.extraBattlecries&&!d.extraDeathrattles&&
    !d.afterFriendlyAttacks&&!d.afterFriendlySummoned&&!d.afterFriendlyDamaged&&!d.afterFriendlyDealsDamage&&!d.afterFriendlyDied&&!d.afterAttackKills&&
    !d.afterSelfDamaged?.length&&!d.afterFriendlyCombatDied&&!d.combatEnchantmentRetention&&!d.combatTavernSpellExtraCasts&&
    !d.whenAttackedGainTavernSpell&&!d.whenAttackedGrantOtherShield&&!d.conditionalKeyword;
}
function ensureUnique(xs:readonly string[],label:string){if(new Set(xs).size!==xs.length)throw Error("duplicate "+label);}
function originOf(id:string,side:Pick<CombatLineageSide,"beforeIds"|"actionIds"|"endIds"|"purchases">):{origin:Origin;cost:number|null}{
  if(!side.endIds.includes(id))return {origin:"combatOnly",cost:null};
  if(side.beforeIds.includes(id))return {origin:"retained",cost:null};
  if(!side.actionIds.includes(id))return {origin:"endTurnAddition",cost:null};
  const purchase=side.purchases.find(p=>p.id===id);
  return purchase?{origin:purchase.currency==="gold"?"paidGold":"paidHealth",cost:purchase.cost}:{origin:"otherActionAddition",cost:null};
}
function windowFor(side:Pick<CombatLineageSide,"round"|"tier"|"ghost"|"endIds">,b:CombatLineageBody):boolean{
  // Not an estimated treatment effect. Exact same-ID paid gold replacement,
  // mature full team, fragile high Attack, no observable offensive/effect
  // event, dies before any actual initiation, lower-Attack simple ally ahead
  // which really attacked. A candidate must separately establish legality.
  return side.round>=9&&side.tier>=4&&!side.ghost&&side.endIds.length===7&&
    b.origin==="paidGold"&&b.simple&&b.attack>=8&&b.attack>=2*b.health&&b.index>0&&
    b.attackEvents===0&&b.enemyDamageEvents===0&&b.enemyShieldsBroken===0&&b.sourceSignals===0&&
    b.firstDeath!==null&&!b.survivedSameId&&b.precedingLowerAttackInitiator;
}
export function traceRecruitCombatSide(row:AiRecruitFlowRow,battle:BattleSummary):CombatLineageSide{
  const seat=row.seat;
  if(battle.round!==row.round||(battle.playerAId!==seat&&(battle.isGhost||battle.playerBId!==seat)))throw Error("battle/physical recruit mismatch");
  const enemy=battle.playerAId===seat?battle.playerBId:battle.playerAId;
  const initial=battle.initialBoards[seat],final=battle.finalBoards[seat];
  if(!initial||!final)throw Error("owned battle boards missing");
  const after=new Map(row.afterEndTurn.board.map(c=>[c.instanceId,c]));
  const side:CombatLineageSide={seat,profile:row.profile,round:row.round,tier:row.afterEndTurn.tier,ghost:battle.isGhost,
    outcome:battle.winnerId===null?"tie":battle.winnerId===seat?"win":"loss",damageTaken:battle.playerAId===seat?battle.damageToPlayerA:battle.damageToPlayerB,
    beforeIds:row.before.board.map(c=>c.instanceId),actionIds:row.afterActions.board.map(c=>c.instanceId),endIds:[...after.keys()],
    purchases:row.purchases.filter(p=>p.kind==="minion").map(p=>({id:p.instanceId,definitionId:p.definitionId,currency:p.currency,cost:p.cost})),
    sales:row.sales.map(s=>s.instanceId),bodies:[]};
  for(const [label,ids] of [["before",side.beforeIds],["action",side.actionIds],["end",row.afterEndTurn.board.map(c=>c.instanceId)],["purchases",side.purchases.map(p=>p.id)],["initial",initial.map(c=>c.instanceId)],["final",final.map(c=>c.instanceId)]] as const)ensureUnique(ids,label);
  const eventsBySource=new Map<string,BattleSummary["events"]>();
  const targeted=new Map<string,number>();
  for(const e of battle.events){
    if(e.actorPlayerId===seat&&e.actorInstanceId){
      const xs=eventsBySource.get(e.actorInstanceId)??[];xs.push(e);eventsBySource.set(e.actorInstanceId,xs);
    }
    if(e.type==="attack"&&e.actorPlayerId===enemy&&e.targetPlayerId===seat&&e.targetInstanceId)
      targeted.set(e.targetInstanceId,(targeted.get(e.targetInstanceId)??0)+1);
  }
  const finalIds=new Set(final.map(c=>c.instanceId));
  for(const [index,c] of initial.entries()){
    const own=eventsBySource.get(c.instanceId)??[],attacks=own.filter(e=>e.type==="attack"&&e.targetPlayerId===enemy);
    const damage=own.filter(e=>e.type==="damage"&&e.targetPlayerId===enemy);
    const shield=own.filter(e=>e.type==="shieldBroken"&&e.targetPlayerId===enemy);
    const recurring=after.get(c.instanceId)?.recurring??false;
    const lineage=originOf(c.instanceId,side);
    const body:CombatLineageBody={id:c.instanceId,definitionId:c.definitionId,index,...lineage,
      attack:c.attack,health:c.health,golden:c.golden,recurring,simple:simpleBody(c,recurring),
      attackEvents:attacks.length,enemyTargetedEvents:targeted.get(c.instanceId)??0,
      enemyDamageEvents:damage.length,grossEnemyDamage:damage.reduce((s,e)=>s+(e.amount??0),0),
      enemyShieldsBroken:shield.length,sourceSignals:own.filter(e=>signals.has(e.type)).length,
      firstAttack:attacks[0]?.index??null,firstDeath:own.find(e=>e.type==="death")?.index??null,survivedSameId:finalIds.has(c.instanceId),
      precedingLowerAttackInitiator:false,structuralWindow:false};
    // Compare only observed allies earlier in the visible initial board that
    // really initiated BEFORE the source died. No counterfactual or hidden RNG.
    body.precedingLowerAttackInitiator=body.firstDeath!==null&&side.bodies.some(other=>
      other.simple&&other.attack<body.attack&&other.firstAttack!==null&&other.firstAttack<body.firstDeath!);
    body.structuralWindow=windowFor(side,body);
    side.bodies.push(body);
  }
  validateSide(side);return side;
}
function validCount(n:number){return Number.isSafeInteger(n)&&n>=0;}
function validateSide(s:CombatLineageSide){
  if(!namedSeats.includes(s.seat)||!validCount(s.round)||s.round<6||!validCount(s.tier)||s.tier<1||!validCount(s.damageTaken)||
    !["win","loss","tie"].includes(s.outcome)||typeof s.ghost!=="boolean"||s.endIds.length>7||s.bodies.length>7)throw Error("invalid side");
  for(const ids of [s.beforeIds,s.actionIds,s.endIds,s.purchases.map(p=>p.id),s.bodies.map(b=>b.id)])ensureUnique(ids,"physical ID");
  if(s.purchases.some(p=>!validCount(p.cost)||!["gold","health"].includes(p.currency)))throw Error("invalid purchase");
  for(const [index,b] of s.bodies.entries()){
    const expected=originOf(b.id,s);
    if(b.index!==index||b.origin!==expected.origin||b.cost!==expected.cost||![b.attack,b.health,b.attackEvents,b.enemyTargetedEvents,b.enemyDamageEvents,b.grossEnemyDamage,b.enemyShieldsBroken,b.sourceSignals].every(validCount)||
      ![b.golden,b.recurring,b.simple,b.survivedSameId,b.precedingLowerAttackInitiator,b.structuralWindow].every(v=>typeof v==="boolean")||
      (b.firstAttack===null)!==(b.attackEvents===0)||(b.firstAttack!==null&&!validCount(b.firstAttack))||(b.firstDeath!==null&&!validCount(b.firstDeath))||
      (b.enemyDamageEvents===0&&b.grossEnemyDamage!==0)||b.structuralWindow!==windowFor(s,b))throw Error("invalid body lineage or events");
    const earlier=b.firstDeath!==null&&s.bodies.slice(0,index).some(other=>other.simple&&other.attack<b.attack&&other.firstAttack!==null&&other.firstAttack<b.firstDeath!);
    if(b.precedingLowerAttackInitiator!==earlier)throw Error("invalid earlier initiator");
  }
}
function summarizeBodies(bodies:readonly CombatLineageBody[]){
  const count=(f:(b:CombatLineageBody)=>boolean)=>bodies.filter(f).length;
  return {bodies:bodies.length,initAttack:bodies.reduce((s,b)=>s+b.attack,0),initHealth:bodies.reduce((s,b)=>s+b.health,0),
    attacked:count(b=>b.attackEvents>0),dealtNumericEnemyDamage:count(b=>b.enemyDamageEvents>0),brokeEnemyShield:count(b=>b.enemyShieldsBroken>0),
    onlyRetaliationOrOtherHostileEvent:count(b=>b.attackEvents===0&&(b.enemyDamageEvents>0||b.enemyShieldsBroken>0)),
    attributedSourceSignals:count(b=>b.sourceSignals>0),survivedSameId:count(b=>b.survivedSameId),
    diedWithoutInitiation:count(b=>b.firstDeath!==null&&b.firstAttack===null),
    diedNoOffensiveOrSourceSignal:count(b=>b.firstDeath!==null&&!b.survivedSameId&&b.attackEvents===0&&b.enemyDamageEvents===0&&b.enemyShieldsBroken===0&&b.sourceSignals===0),
    grossEnemyDamage:bodies.reduce((s,b)=>s+b.grossEnemyDamage,0),
    windows:count(b=>b.structuralWindow)};
}
export function summarizeCombatLineage(games:readonly CombatLineageGame[]){
  ensureUnique(games.map(g=>String(g.seed)),"seed");
  for(const g of games){
    if(!validCount(g.seed)||!validCount(g.phaseCount)||g.phaseCount<1||g.phaseCount>80||!/^([0-9a-f]{64})$/.test(g.trajectorySha256))throw Error("invalid game");
    ensureUnique(g.sides.map(s=>s.seat+"/"+s.round),"same-seat-round");
    for(const side of g.sides)validateSide(side);
  }
  const sides=games.flatMap(g=>g.sides.map(s=>({seed:g.seed,...s}))),labelOrigins:Origin[]=["retained","paidGold","paidHealth","otherActionAddition","endTurnAddition","combatOnly"];
  const eligible=sides.filter(s=>s.round>=9&&s.tier>=4&&!s.ghost);
  const windows=eligible.filter(s=>s.bodies.some(b=>b.structuralWindow));
  const statsFor=(rows:readonly CombatLineageSide[])=>{
    const bodies=rows.flatMap(s=>s.bodies);
    const purchases=rows.flatMap(s=>s.purchases.map(p=>({p,side:s})));
    return {sides:rows.length,losses:rows.filter(s=>s.outcome==="loss").length,
      paidMinionQuotes:purchases.length,paidMinionQuotesMatchedInitial:purchases.filter(({p,side})=>side.bodies.some(b=>b.id===p.id)).length,
      paidMinionQuotesSoldSameRound:purchases.filter(({p,side})=>side.sales.includes(p.id)).length,
      byOrigin:Object.fromEntries(labelOrigins.map(o=>[o,summarizeBodies(bodies.filter(b=>b.origin===o))]))};
  };
  // The denominator includes all observed paid quote records, including those
  // later sold/held/absorbed by a Triple; no inferred ancestry from name.
  return {completed:games.length,phaseCount:games.reduce((n,g)=>n+g.phaseCount,0),allR6Plus:statsFor(sides),
    lateNonGhost:statsFor(eligible),lateBySeat:Object.fromEntries(namedSeats.map(seat=>[seat,statsFor(eligible.filter(s=>s.seat===seat))])),
    structuralWindows:{sides:windows.length,seeds:new Set(windows.map(s=>s.seed)).size,seats:[...new Set(windows.map(s=>s.seat))].sort(),
      losses:windows.filter(s=>s.outcome==="loss").length},
    candidateGate:windows.length>=20&&new Set(windows.map(s=>s.seat)).size===7,
    interpretation:"Descriptive physical instances only; raw damage includes overkill, shield breaks are separate, source events omit passive/indirect value; same-ID survival is not lineage through Reborn or transformations. No counterfactual or causal strength claim."};
}
/** Offline verification checks manifest identity and exact selected schedule,
 * without initializing or replaying any consumed seed. */
export function verifyCombatLineageArchive(raw:Buffer,manifestJson:string,manifestSha:string){
  if(sha(manifestJson)!==manifestSha)throw Error("manifest SHA mismatch");
  const manifest=JSON.parse(manifestJson);
  if(manifest.protocol!=="hstone-initial-tribe-v1"||manifest.playedGames!==0||manifest.onlyInitialPublicTribes!==true||
    manifest.rules?.rosterVersion!==S15_V111_ROSTER_VERSION||!Array.isArray(manifest.selected))throw Error("invalid archived manifest");
  const lines=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));
  const report=lines.pop();
  if(report?.kind!=="summary"||report.protocol!=="actual-recruit-combat-lineage-v1"||report.manifestSha256!==manifestSha||
    JSON.stringify(report.rules)!==JSON.stringify(manifest.rules)||lines.some(l=>l.kind!=="complete"))throw Error("archive provenance mismatch");
  if(JSON.stringify(lines.map(l=>l.game.seed))!==JSON.stringify(manifest.selected.map((r:{seed:number})=>r.seed)))throw Error("archive schedule mismatch");
  if(JSON.stringify(summarizeCombatLineage(lines.map(l=>l.game)))!==JSON.stringify(report.summary))throw Error("archive summary mismatch");
  return report;
}
const read=(k:string)=>{const i=process.argv.indexOf(k);if(i<0||i>=process.argv.length-1)throw Error("required "+k);return process.argv[i+1];};
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.includes("--verify-gzip")){
    const binary=readFileSync(read("--verify-gzip"));
    if(sha(binary)!==read("--gzip-sha256"))throw Error("gzip SHA mismatch");
    const raw=gunzipSync(binary);
    if(sha(raw)!==read("--raw-sha256"))throw Error("raw SHA mismatch");
    console.log(JSON.stringify(verifyCombatLineageArchive(raw,readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256")),null,2));
  }else{
    const roster=S15_V111_ROSTER_VERSION;
    const path=read("--journal");
    if(existsSync(path))throw Error("journal already exists; do not duplicate consumed seed runs");
    const manifest=verifyBalancedSeedManifest(readFileSync(read("--seed-manifest"),"utf8"),read("--manifest-sha256"),roster);
    closeSync(openSync(path,"wx"));
    const games:CombatLineageGame[]=[];
    for(const seed of manifest.schedule){
      const sides:CombatLineageSide[]=[];const digest=createHash("sha256");
      let state=createAiLateGameBenchmarkGame("frostlamp",seed,roster),phaseCount=0;
      for(;state.phase!=="gameOver"&&phaseCount<80;phaseCount++){
        const rows:AiRecruitFlowRow[]=[];
        const observed=advanceHeadlessGameWithRecruitFlowDiagnostics(state,row=>rows.push(row));
        const baseline=advanceHeadlessGame(state);
        const a=sha(JSON.stringify(observed)),b=sha(JSON.stringify(baseline));
        if(a!==b)throw Error("observer divergence "+seed+"/"+phaseCount);
        digest.update(a);
        if(state.phase==="recruit"){
          const expected=state.players.filter(p=>p.alive&&!p.isHuman).map(p=>p.id).sort();
          if(JSON.stringify(rows.map(r=>r.seat).sort())!==JSON.stringify(expected))throw Error("recruit rows absent or duplicate");
          for(const row of rows.filter(r=>namedSeats.includes(r.seat)&&r.round>=6)){
            const battle=observed.lastRoundBattles.find(x=>x.round===row.round&&(x.playerAId===row.seat||(!x.isGhost&&x.playerBId===row.seat)));
            if(!battle)throw Error("missing actual battle");
            sides.push(traceRecruitCombatSide(row,battle));
          }
        }else if(rows.length)throw Error("observer ran outside recruit");
        state=observed;
      }
      if(state.phase!=="gameOver")throw Error("truncated "+seed);
      const game={seed,phaseCount,trajectorySha256:digest.digest("hex"),sides};
      summarizeCombatLineage([game]);games.push(game);
      appendFileSync(path,JSON.stringify({kind:"complete",game})+"\n");
      console.error("completed "+seed+" ("+games.length+"/"+manifest.schedule.length+")");
    }
    const report={kind:"summary",protocol:"actual-recruit-combat-lineage-v1",rules:aiLateGamePoolIdentity("frostlamp",roster),
      manifestSha256:manifest.manifestSha256,source:{script:sha(readFileSync(new URL(import.meta.url))),engine:sha(readFileSync(new URL("../lib/game/engine.ts",import.meta.url)))},
      summary:summarizeCombatLineage(games)};
    appendFileSync(path,JSON.stringify(report)+"\n");writeFileSync(read("--summary"),JSON.stringify(report,null,2)+"\n");
  }
}
