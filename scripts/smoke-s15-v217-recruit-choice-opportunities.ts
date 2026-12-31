import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {createHeadlessLobbyGame,advanceHeadlessGameWithTrinketOfferDiagnostics,type GameState,type RecruitEconomyChoiceDiagnostic,type AiTrinketOfferDiagnostic} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {S15_V217_ROSTER_VERSION as V,S15_BOB_BLEHEAD_ID as BOB,S15_MUSIC_BOX_ID as MUSIC,S15_REFLECTIVE_PENDANT_ID as PENDANT,isRecruitEconomyTrinket} from "../lib/game/s15-rotation-v217.ts";

const spec={blockStart:104020001,blockSize:2000,salt:"r250-v217-recruit-choice-strict-opportunities-v1",candidateCount:2000};
const profiles=["balanced","magnetic","tempo","triple","deathrattle","economy","powerLevel"];
const cards=[BOB,MUSIC,PENDANT];
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(v:unknown)=>sha(JSON.stringify(v));
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],k);return process.argv[i+1];}
const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const parent=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href);
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,96).map((seed,index)=>{
 const s:GameState=parent.createLobbyGame(seed,undefined,F,V);return {index,seed,tribes:s.activeTribes,shard:Math.floor(index/24)};
});
const manifest={spec,version:V,profiles,cards,schedule,shards:[0,1,2,3].map(i=>({id:i,start:i*24,end:i*24+23})),maxPhases:80,
 scope:"First 96 unconditional initial lobbies; no adaptive selection, anchor player-0 excluded from gate; round6 standard Lesser actual decisions only. Each individual card requires >=12 distinct games and all seven formal profiles for a future single candidate. Never combine cards, never promote policy on this diagnostic.",
 strict:{common:"Affordable, unchosen, actual competing chosen acquisition accepted, isolated same-point native clone accepted; exact live/RNG and chosen parity; only recorded physical immediate reward. No future or win-rate inference.",
 bob:"Owner tier >=3, no custom tier-match-only exception, eligible high-tier stock positive, exact zero-fee actual +3 gold award.",
 music:"Hand capacity, true eligible shared Battlecry pool stock positive, exact single pooled draw with debit1, native delivered physical entity or true triple.",
 pendant:"Hand capacity and actual generated plain non-golden source identity, zero pool debit, no attachments or blood gems, existing non-golden physical same identity >=1 on board/hand, delivered pair or true triple."}};
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify(manifest,null,2)+"\n",{flag:"wx"});process.exit(0);}
const manifestBytes=readFileSync(arg("--manifest")),protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));
assert.deepEqual(JSON.parse(manifestBytes.toString()),manifest);assert.equal(sha(manifestBytes),protocol.manifestSha256);
type Row=typeof schedule[number]&{phases:number;saves:number;parity:number;offers:RecruitEconomyChoiceDiagnostic[];trajectory:string};
type Branch=RecruitEconomyChoiceDiagnostic["branches"][number];
const owned=(s:RecruitEconomyChoiceDiagnostic["before"])=>[...s.board,...s.hand].filter(c=>c.kind==="minion");
function assertObservation(o:RecruitEconomyChoiceDiagnostic){
 assert.ok(o.liveUntouched&&o.chosenParity);assert.equal(o.round,6);assert.equal(o.tier,"lesser");assert.equal(o.source,"lesser-trinket-offer");
 assert.ok(o.options.length<=4&&o.options.length>0);assert.equal(new Set(o.options.map(d=>d.id)).size,o.options.length);
 assert.ok(o.options.some(d=>isRecruitEconomyTrinket(d.cardId)));
 const affordable=o.options.filter(d=>d.affordable).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 assert.equal(o.chosenId,affordable[0]?.id??null);for(const d of o.options)assert.equal(d.affordable,d.cost<=o.before.gold);
 assert.deepEqual(o.branches.map(b=>b.id),o.options.filter(d=>isRecruitEconomyTrinket(d.cardId)||d.id===o.chosenId).map(d=>d.id));
 for(const b of o.branches){const d=o.options.find(d=>d.id===b.id)!;assert.equal(b.cardId,d.cardId);assert.equal(b.affordable,d.affordable);
  if(!b.affordable){assert.equal(b.accepted,false);assert.equal(b.after,null);assert.equal(b.receipts.length,0);assert.equal(b.poolDelta.length,0);}
  else assert.ok(b.after);
  if(b.id===o.chosenId){assert.equal(b.accepted,o.actualAccepted);assert.deepEqual(b.after,o.actualAfter);}
 }
 if(o.seat!=="player-0")assert.ok(profiles.includes(o.profile));
}
function delivery(o:RecruitEconomyChoiceDiagnostic,b:Branch,id:string,definitionId:string){
 const before=owned(o.before),after=owned(b.after!);
 const direct=after.find(x=>x.id===id&&x.definitionId===definitionId&&!x.golden);
 const oldIds=new Set(before.map(x=>x.id)),existing=before.filter(x=>x.definitionId===definitionId&&!x.golden);
 const triple=after.find(x=>!oldIds.has(x.id)&&x.definitionId===definitionId&&x.golden&&x.grantsTripleReward);
 const trueTriple=!!triple&&existing.length>=2&&existing.filter(x=>!after.some(y=>y.id===x.id)).length>=2&&!direct;
 return {direct:!!direct,triple:trueTriple,existing:existing.length};
}
function qualification(o:RecruitEconomyChoiceDiagnostic,b:Branch):string{
 if(!b.affordable)return "unaffordable";
 if(b.id===o.chosenId)return "chosen";
 if(!o.actualAccepted)return "competitorNotAcquired";
 if(!b.accepted||!b.after)return "cloneRejected";
 const d=o.options.find(x=>x.id===b.id)!;
 const actual=b.receipts.filter(x=>x.kind==="acquire"&&x.id===d.id);
 assert.equal(actual.length,1);const a=actual[0];assert.ok(a.kind==="acquire");assert.equal(a.source,"paid");assert.equal(a.cost,d.cost);assert.equal(a.goldSpentDelta,d.cost);assert.equal(a.goldBefore-a.goldAfter,d.cost);assert.ok(b.after.owned.includes(d.id));
 if(b.cardId===BOB){
  const awards=b.receipts.filter(x=>x.kind==="bobGold"&&x.id===d.id);
  if(awards.length!==1)return "bobNoUniqueAward";const award=awards[0];assert.ok(award.kind==="bobGold");assert.equal(award.goldAfter-award.goldBefore,3);
  if(o.before.tavernTier<3)return "bobTierBelow3";if(o.tierMatchOnly)return "bobCustomTierMatch";if(o.pool.high<=0)return "bobHighPoolEmpty";
  return d.cost===0&&b.after.gold-o.before.gold===3?"qualified":"bobNetNot3";
 }
 if(o.before.hand.length>=10)return "handFull";
 const rewards=b.receipts.filter(x=>x.kind==="reward"&&x.id===d.id);
 if(rewards.length!==1)return "noUniqueReward";const r=rewards[0];assert.ok(r.kind==="reward");
 if(!r.draw||r.result!=="drawn")return r.result;
 const m=r.draw,x=delivery(o,b,m.id,m.definitionId);
 if(!x.direct&&!x.triple)return "noPhysicalDelivery";
 if(b.cardId===MUSIC){
  assert.ok(m.hasBattlecry&&m.tier<=o.before.tavernTier&&!m.golden&&m.poolCopies===1&&m.poolBefore-m.poolAfter===1);
  if(o.pool.battlecry<=0)return "musicPoolEmpty";
  return "qualified";
 }
 assert.equal(b.cardId,PENDANT);
 assert.ok(r.selected&&r.selected.definitionId===m.definitionId&&r.selected.id!==m.id&&!m.golden&&m.poolCopies===0&&m.poolBefore===m.poolAfter&&m.attachments===0&&m.bloodGemAttack===0&&m.bloodGemHealth===0);
 if(r.selected.golden)return "pendantGoldenSource";
 if(x.existing<1)return "pendantNoExistingPlain";
 return "qualified";
}
function summarize(rows:Row[],expected:typeof schedule){
 assert.deepEqual(rows.map(({index,seed,tribes,shard})=>({index,seed,tribes,shard})),expected);
 const stats=Object.fromEntries(cards.map(card=>[card,{offers:0,affordable:0,chosen:0,declined:0,qualified:0,anchorOffers:0,anchorQualified:0,reasons:{} as Record<string,number>,profiles:{} as Record<string,number>,games:new Set<number>(),competitors:{} as Record<string,number>,scoreMargins:[] as number[],direct:0,triple:0}]));
 let phases=0,saves=0,parity=0,decisions=0;
 for(const row of rows){phases+=row.phases;saves+=row.saves;parity+=row.parity;assert.equal(row.phases,row.saves);assert.equal(row.phases,row.parity);
  for(const o of row.offers){assertObservation(o);decisions++;
   for(const b of o.branches.filter(b=>isRecruitEconomyTrinket(b.cardId))){const x=stats[b.cardId],why=qualification(o,b),d=o.options.find(d=>d.id===b.id)!;
    if(o.seat==="player-0"){x.anchorOffers++;x.anchorQualified+=Number(why==="qualified");continue;}
    x.offers++;x.affordable+=Number(b.affordable);x.chosen+=Number(b.id===o.chosenId);x.declined+=Number(b.affordable&&b.id!==o.chosenId);x.reasons[why]=(x.reasons[why]??0)+1;
    if(b.affordable&&b.id!==o.chosenId){const chosen=o.options.find(y=>y.id===o.chosenId)!;x.competitors[chosen.id]=(x.competitors[chosen.id]??0)+1;x.scoreMargins.push(chosen.score-d.score);}
    if(why!=="qualified")continue;x.qualified++;x.games.add(row.seed);x.profiles[o.profile]=(x.profiles[o.profile]??0)+1;
    const reward=b.receipts.find(r=>r.kind==="reward"&&r.id===b.id);if(reward?.kind==="reward"&&reward.draw){const d=delivery(o,b,reward.draw.id,reward.draw.definitionId);x.direct+=Number(d.direct);x.triple+=Number(d.triple);}
   }
  }
 }
 const cardResults=Object.fromEntries(Object.entries(stats).map(([card,x])=>{const {games,scoreMargins,...rest}=x;const uniqueGames=[...games].sort((a,b)=>a-b);return [card,{...rest,uniqueGames,independentGames:uniqueGames.length,coveredProfiles:profiles.filter(p=>x.profiles[p]>0),scoreMargins:scoreMargins.sort((a,b)=>a-b),passesStrict:uniqueGames.length>=12&&profiles.every(p=>x.profiles[p]>0)}];}));
 return {games:rows.length,phases,saves,parity,decisions,cardResults,promotion:false};
}
const readRows=(raw:Buffer):Row[]=>raw.toString().trim().split("\n").map(l=>JSON.parse(l));
if(process.argv.includes("--verify")||process.argv.includes("--summarize")){
 const raw=gunzipSync(readFileSync(arg("--archive"))),rows=readRows(raw),summary=summarize(rows,schedule);
 if(process.argv.includes("--verify")){const report=JSON.parse(readFileSync(arg("--report"),"utf8"));assert.equal(sha(raw),report.rawSha256);assert.deepEqual(summary,report.summary);console.log("verified without replay");}
 else{writeFileSync(arg("--report"),JSON.stringify({spec,manifestSha256:sha(manifestBytes),rawSha256:sha(raw),summary},null,2)+"\n",{flag:"wx"});console.log(JSON.stringify(summary,null,2));}
 process.exit(0);
}
for(const [f,h] of Object.entries(protocol.candidateFilesSha256))assert.equal(sha(readFileSync(f)),h,"candidate drift "+f);
for(const [f,h] of Object.entries(protocol.baselineFilesSha256))assert.equal(sha(readFileSync(resolve(base,f))),h,"parent drift "+f);
const shard=Number(arg("--shard"));assert.ok(Number.isInteger(shard)&&shard>=0&&shard<4);const expected=schedule.filter(x=>x.shard===shard),journal=arg("--journal"),rows:Row[]=[];
writeFileSync(journal,"",{flag:"wx"});
for(const c of expected){
 let state=createHeadlessLobbyGame(c.seed,undefined,F,V),baseline:GameState=parent.createHeadlessLobbyGame(c.seed,undefined,F,V);
 assert.deepEqual(state.activeTribes,c.tribes);assert.deepEqual(state,baseline);const digest=createHash("sha256").update(hash(state)),offers:RecruitEconomyChoiceDiagnostic[]=[];let phases=0,saves=0,parity=0;
 while(state.phase!=="gameOver"&&phases<80){
  const generic:AiTrinketOfferDiagnostic[]=[],extra:RecruitEconomyChoiceDiagnostic[]=[];
  const next=advanceHeadlessGameWithTrinketOfferDiagnostics(state,o=>{if(o.round===6&&o.source==="lesser-trinket-offer"&&o.options.some(d=>cards.some(c=>d.id.endsWith(c.toLowerCase().replaceAll("_","-")))))generic.push(o);},o=>{assertObservation(o);extra.push(o);});
  assert.equal(extra.length,generic.length,"full offer observation coverage");
  for(let i=0;i<extra.length;i++){const o=extra[i],g=generic[i];assert.equal(o.profile,g.profile);assert.equal(o.before.gold,g.gold);assert.equal(o.chosenId,g.chosenId);assert.deepEqual(o.options.map(x=>({id:x.id,cost:x.cost,affordable:x.affordable,score:x.score,matchingMinions:x.matchingMinions,effect:x.effect})),g.options);offers.push(o);}
  baseline=parent.advanceHeadlessGame(baseline);assert.equal(hash(next),hash(baseline));parity++;state=next;phases++;assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(state))));saves++;digest.update(hash(state));
 }
 assert.equal(state.phase,"gameOver");const row={...c,phases,saves,parity,offers,trajectory:digest.digest("hex")};rows.push(row);appendFileSync(journal,JSON.stringify(row)+"\n");console.error(c.index,c.seed,phases,offers.length);
}
const summary=summarize(rows,expected);writeFileSync(arg("--report"),JSON.stringify({spec,shard,manifestSha256:sha(manifestBytes),rawSha256:sha(readFileSync(journal)),summary},null,2)+"\n",{flag:"wx"});console.log(JSON.stringify(summary,null,2));
