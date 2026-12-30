import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics,qualifiesNeutralTrinketOpportunity,type GameState,type NeutralTrinketOpportunity,type NeutralTrinketPriceReceipt} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V197_ROSTER_VERSION as V} from "../lib/game/s15-rotation-v197.ts";
const spec={blockStart:103800001,blockSize:2000,salt:"r229-v197-neutral-trinket-opportunities-v1",candidateCount:2000};
const ANVIL="BG30_MagicItem_403",EYE="BG30_MagicItem_981";
const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,96).map(seed=>({seed,tribes:(parent.createLobbyGame(seed,undefined,F,V) as GameState).activeTribes}));
assert.equal(new Set(schedule.map(x=>x.seed)).size,96);
const manifest={spec,schedule,maxPhases:80,policy:"First 96 unconditional seeds, no redraw/selection by outcomes. All real Anvil/Eye offers audited separately; formal seats player-1 through player-7 only; standard paid round 6/9 offers only, at least 2 genuine typeless board minions, target and original alternative affordable and actual original acquired; Eye also at least 2 free hand slots. One independent single-seat one-off native intervention from the exact phase input per qualifying observation, same visible offer, no runtime policy. Same game distinct seats/observations never count as independent games. Actual subsequent recruit/combat and source receipts, no full-game win or OOS inference. Each trinket separately requires >=12 distinct natural games and all 7 profiles/seats to consider a later independent candidate. No sample extension or threshold adjustment."};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBuffer=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBuffer.toString()),manifest);assert.equal(sha(manifestBuffer),protocol.manifestSha256);
type Seat=NeutralTrinketOpportunity["seat"];
type Option=NeutralTrinketOpportunity["options"][number];
const isTarget=(o:Option)=>o.cardId===ANVIL||o.cardId===EYE;
function independentVisibleGate(o:NeutralTrinketOpportunity,d:Option):boolean{
 return /^player-[1-7]$/.test(o.seat)&&["lesser-trinket-offer","greater-trinket-offer"].includes(o.source)&&isTarget(d)&&d.affordable&&d.id!==o.baselineChosenId&&o.options.some(x=>x.id===o.baselineChosenId&&x.affordable)&&o.board.filter(m=>m.tribes.length===0).length>=2&&(d.cardId!==EYE||o.handSize<=8);
}
function validateOffer(o:NeutralTrinketOpportunity){
 assert.ok(o.options.some(isTarget));assert.equal(new Set(o.options.map(d=>d.id)).size,o.options.length);
 for(const d of o.options){assert.ok(Number.isFinite(d.score));assert.equal(d.affordable,d.cost<=o.gold);if(isTarget(d)){assert.equal(d.cost,d.cardId===ANVIL?1:2);assert.equal(qualifiesNeutralTrinketOpportunity(o,d.id),independentVisibleGate(o,d));}}
 const ranked=o.options.filter(d=>d.affordable).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 assert.equal(o.baselineChosenId,ranked[0]?.id??null);if(o.acquired){const d=o.options.find(d=>d.id===o.actualChosenId);assert.ok(d?.affordable);assert.equal(o.chargedCost,d.cost);}
}
function snapshot(s:GameState,id:Seat){
 const p=s.players.find(p=>p.id===id);assert.ok(p);const sum=(k:"attack"|"health")=>p.board.reduce((a,m)=>a+m[k],0);
 return {round:s.round,phase:s.phase,health:p.health,armor:p.armor,alive:p.alive,gold:p.gold,goldSpentThisTurn:p.goldSpentThisTurn,tavernTier:p.tavernTier,boardSize:p.board.length,attack:sum("attack"),healthStats:sum("health"),neutralCount:p.board.filter(m=>m.tribes.length===0).length,handSize:p.hand.length,trinketIds:[...p.trinketIds],tavernSpellsCast:p.tavernSpellsCast};
}
function combat(s:GameState,id:Seat,round:number){
 const b=s.lastRoundBattles.find(b=>b.round===round&&(b.playerAId===id||b.playerBId===id)&&!(b.isGhost&&b.playerBId===id));
 if(!b)return null;
 const a=b.playerAId===id;
 return {round:b.round,opponent:a?b.playerBId:b.playerAId,ghost:b.isGhost,winner:b.winnerId,result:b.winnerId===null?"draw":b.winnerId===id?"win":"loss",damageReceived:a?b.damageToPlayerA:b.damageToPlayerB,damageDealt:a?b.damageToPlayerB:b.damageToPlayerA,heroBefore:a?b.playerAHealthBefore:b.playerBHealthBefore,heroAfter:a?b.playerAHealthAfter:b.playerBHealthAfter,armorBefore:a?b.playerAArmorBefore:b.playerBArmorBefore,armorAfter:a?b.playerAArmorAfter:b.playerBArmorAfter};
}
type Snap=ReturnType<typeof snapshot>;
type Battle=ReturnType<typeof combat>;
type Branch={offerIndex:number;optionId:string;counterfactual:NeutralTrinketOpportunity;baseAfter:Snap;altAfter:Snap;baseCombatAfter:Snap;altCombatAfter:Snap;baseBattle:Battle;altBattle:Battle;baseReceipts:NeutralTrinketPriceReceipt[];altReceipts:NeutralTrinketPriceReceipt[];alternativeAcquisition:NeutralTrinketPriceReceipt};
type Row=typeof schedule[number]&{phases:number;saves:number;trajectory:string;offers:NeutralTrinketOpportunity[];receipts:NeutralTrinketPriceReceipt[];branches:Branch[];final:readonly {seat:Seat;placement:number|null;alive:boolean}[]};
const projection=(o:NeutralTrinketOpportunity)=>{const {actualChosenId,acquired,chargedCost,goldSpentDelta,goldAfter,...before}=o;void actualChosenId;void acquired;void chargedCost;void goldSpentDelta;void goldAfter;return before;};
function validateReceipt(r:NeutralTrinketPriceReceipt){
 if(r.kind==="anvil"){assert.deepEqual(r.tribes,[]);assert.equal(r.attackAfter,r.attackBefore*3);assert.equal(r.healthAfter,r.healthBefore*3);}
 if(r.kind==="eye"){assert.deepEqual(r.tribes,[]);assert.equal(r.handAfter,r.handBefore+(r.result==="added"?1:0));if(r.ghost)assert.equal(r.result,"noOwner");}
}
function validateBranch(b:Branch,o:NeutralTrinketOpportunity){
 const d=o.options.find(d=>d.id===b.optionId);assert.ok(d&&independentVisibleGate(o,d)&&o.acquired);
 assert.deepEqual(projection(b.counterfactual),projection(o));assert.equal(b.counterfactual.actualChosenId,d.id);assert.ok(b.counterfactual.acquired);assert.equal(b.counterfactual.chargedCost,d.cost);
 const a=b.alternativeAcquisition;assert.ok(a.kind==="acquire"&&a.id===d.id&&a.seat===o.seat&&a.source==="paid");assert.equal(a.cost,d.cost);assert.equal(a.goldSpentDelta,d.cost);
 assert.equal(b.baseAfter.round,o.round);assert.equal(b.altAfter.round,o.round);assert.ok(b.altAfter.trinketIds.includes(d.id));
 for(const r of [...b.baseReceipts,...b.altReceipts]){assert.equal(r.seat,o.seat);validateReceipt(r);}
}
function summarize(rows:Row[]){
 assert.deepEqual(rows.map(({seed,tribes})=>({seed,tribes})),schedule);
 const result={games:0,phases:0,saves:0,anvil:{},eye:{},promotion:false};
 function evaluate(cardId:string){
  const eligibleGames=new Set<number>(),profiles=new Set<string>(),seats=new Set<string>();
  const qualifying:{seed:number;seat:Seat;profile:string;round:number;option:string}[]=[];
  const count={offers:0,affordable:0,actualChosen:0,actualAcquired:0,atLeastTwoNeutral:0,eligible:0,branches:0,bothBattle:0,sameOpponent:0,betterBattle:0,equalBattle:0,worseBattle:0,damageReceivedReduction:0,damageDealtChange:0,immediateGoldChange:0,anvilTriggers:0,anvilAttackGain:0,anvilHealthGain:0,eyeAdded:0,eyeHandFull:0,eyeNoCandidate:0,eyeNoOwner:0,baselineNativeAnvilTriggers:0,baselineNativeEyeAdded:0};
  const opponentComparison=(v:string)=>v==="win"?1:v==="draw"?0:-1;
  for(const r of rows){
   for(let i=0;i<r.offers.length;i++){
    const o=r.offers[i];validateOffer(o);assert.equal(o.baselineChosenId,o.actualChosenId);
    for(const d of o.options.filter(d=>d.cardId===cardId)){count.offers++;if(d.affordable)count.affordable++;if(o.actualChosenId===d.id){count.actualChosen++;if(o.acquired)count.actualAcquired++;}if(o.board.filter(m=>m.tribes.length===0).length>=2)count.atLeastTwoNeutral++;
     const b=r.branches.find(b=>b.offerIndex===i&&b.optionId===d.id),qualifies=independentVisibleGate(o,d)&&o.acquired;
     assert.equal(Boolean(b),qualifies);
     if(!b)continue;
     count.eligible++;count.branches++;eligibleGames.add(r.seed);profiles.add(o.profile);seats.add(o.seat);qualifying.push({seed:r.seed,seat:o.seat,profile:o.profile,round:o.round,option:d.id});
     validateBranch(b,o);count.immediateGoldChange+=b.altAfter.gold-b.baseAfter.gold;
     if(b.baseBattle&&b.altBattle){count.bothBattle++;if(b.baseBattle.opponent===b.altBattle.opponent&&b.baseBattle.ghost===b.altBattle.ghost){count.sameOpponent++;const cmp=opponentComparison(b.altBattle.result)-opponentComparison(b.baseBattle.result);if(cmp>0)count.betterBattle++;else if(cmp===0)count.equalBattle++;else count.worseBattle++;count.damageReceivedReduction+=b.baseBattle.damageReceived-b.altBattle.damageReceived;count.damageDealtChange+=b.altBattle.damageDealt-b.baseBattle.damageDealt;}}
     for(const rec of b.altReceipts){if(cardId===ANVIL&&rec.kind==="anvil"&&rec.id===d.id){count.anvilTriggers++;count.anvilAttackGain+=rec.attackAfter-rec.attackBefore;count.anvilHealthGain+=rec.healthAfter-rec.healthBefore;}
      if(cardId===EYE&&rec.kind==="eye"&&rec.id===d.id){if(rec.result==="added")count.eyeAdded++;if(rec.result==="handFull")count.eyeHandFull++;if(rec.result==="noCandidate")count.eyeNoCandidate++;if(rec.result==="noOwner")count.eyeNoOwner++;}}
    }
   }
   for(const rec of r.receipts){validateReceipt(rec);if(cardId===ANVIL&&rec.kind==="anvil")count.baselineNativeAnvilTriggers++;if(cardId===EYE&&rec.kind==="eye"&&rec.result==="added")count.baselineNativeEyeAdded++;}
  }
  return {...count,independentGames:eligibleGames.size,profiles:[...profiles].sort(),seats:[...seats].sort(),qualifying,canInvestigateLater:eligibleGames.size>=12&&profiles.size===7&&seats.size===7};
 }
 for(const r of rows){assert.equal(r.saves,r.phases);result.games++;result.phases+=r.phases;result.saves+=r.saves;}
 result.anvil=evaluate(ANVIL);result.eye=evaluate(EYE);return result;
}
if(process.argv.includes("--verify")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summarize(raw.toString().trim().split("\n").map(l=>JSON.parse(l))),report.summary);console.log("verified without replay");process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const journal=arg("--journal"),rows:Row[]=[];writeFileSync(journal,"",{flag:"wx"});
for(const c of schedule){
 let s=createHeadlessLobbyGame(c.seed,undefined,F,V),baseline:GameState=parent.createHeadlessLobbyGame(c.seed,undefined,F,V);
 assert.deepEqual(s,baseline);assert.deepEqual(s.activeTribes,c.tribes);
 const offers:NeutralTrinketOpportunity[]=[],receipts:NeutralTrinketPriceReceipt[]=[],branches:Branch[]=[],a=createHash("sha256").update(hash(s));let phases=0,saves=0;
 while(s.phase!=="gameOver"&&phases<80){
  const step=advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(s);baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(step.next),hash(baseline));assert.equal(step.interventions,0);
  let baseBattleStep:ReturnType<typeof advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics>|undefined;
  for(const o of step.offers){
   const oi=offers.length;offers.push(o);validateOffer(o);assert.equal(o.actualChosenId,o.baselineChosenId);
   for(const d of o.options.filter(d=>independentVisibleGate(o,d)&&o.acquired)){
    assert.ok(o.baselineChosenId);const shadow=advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(s,{seat:o.seat,round:o.round,source:o.source,optionId:d.id,baselineChosenId:o.baselineChosenId});assert.equal(shadow.interventions,1);
    const target=shadow.offers.find(t=>t.seat===o.seat&&t.round===o.round&&t.source===o.source&&t.actualChosenId===d.id);assert.ok(target);
    const acquisition=shadow.receipts.find(r=>r.kind==="acquire"&&r.seat===o.seat&&r.round===o.round&&r.id===d.id&&r.source==="paid");assert.ok(acquisition);
    const baseAfter=snapshot(step.next,o.seat),altAfter=snapshot(shadow.next,o.seat);
    if(!baseBattleStep&&step.next.phase==="recruit")baseBattleStep=advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(step.next);
    const altBattleStep=shadow.next.phase==="recruit"?advanceHeadlessGameWithNeutralTrinketOpportunityDiagnostics(shadow.next):undefined;
    const baseCombatAfter=baseBattleStep?.next??step.next,altCombatAfter=altBattleStep?.next??shadow.next;
    const b:Branch={offerIndex:oi,optionId:d.id,counterfactual:target,baseAfter,altAfter,baseCombatAfter:snapshot(baseCombatAfter,o.seat),altCombatAfter:snapshot(altCombatAfter,o.seat),baseBattle:combat(baseCombatAfter,o.seat,o.round),altBattle:combat(altCombatAfter,o.seat,o.round),baseReceipts:(baseBattleStep?.receipts??[]).filter(r=>r.seat===o.seat),altReceipts:(altBattleStep?.receipts??[]).filter(r=>r.seat===o.seat),alternativeAcquisition:acquisition};
    validateBranch(b,o);branches.push(b);
   }
  }
  receipts.push(...step.receipts);s=step.next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(s))));saves++;a.update(hash(s));
 }
 assert.equal(s.phase,"gameOver");const row:Row={...c,phases,saves,trajectory:a.digest("hex"),offers,receipts,branches,final:s.players.map(p=>({seat:p.id,placement:p.placement??null,alive:p.alive}))};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.seed,phases,offers.length,branches.length);
}
const summary=summarize(rows);writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBuffer),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n");console.log(JSON.stringify(summary,null,2));
