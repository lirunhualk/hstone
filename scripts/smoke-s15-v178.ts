/** Fixed versioned Dragon retirement smoke. Same-stratum new-pool play is not
 * an AI strength comparison. Four old v177 games must match frozen parent. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type GameState} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {getTrinketDefinition} from "../lib/game/lobby-systems.ts";
import {S15_V178_ROSTER_VERSION,S15_V178_RETIRED_MINION_IDS,isV178RetiredMinion} from "../lib/game/s15-rotation-v178.ts";
import {S15_V177_ROSTER_VERSION} from "../lib/game/s15-rotation-v177.ts";
import {S15_V173_RETIRED_MINION_IDS,isV173RetiredMinion} from "../lib/game/s15-rotation-v173.ts";
import {S15_V172_RETIRED_MINION_IDS,isV172RetiredMinion,isV172TrinketAvailable} from "../lib/game/s15-rotation-v172.ts";
import {S15_V171_RETIRED_MINION_IDS,isV171RetiredMinion,isV171TrinketAvailable} from "../lib/game/s15-rotation-v171.ts";
import {S15_V170_RETIRED_MINION_IDS,isV170RetiredMinion,isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";

const spec={blockStart:103430001,blockSize:2000,salt:"r204-v178-dragon-retirement-v1",candidateCount:2000},compatRange={startSeed:103433001,seeds:4},unconditionalCount=12,targetedCount=8;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
function arg(k:string):string{const i=process.argv.indexOf(k);check(i>=0&&!!process.argv[i+1],"missing "+k);return process.argv[i+1];}
const frozenBase=resolve(arg("--baseline-dir"));
const {hashedCandidateSeeds}=await import(pathToFileURL(resolve(frozenBase,"scripts/select-balanced-tribe-seeds.ts")).href) as typeof import("./select-balanced-tribe-seeds.ts");
type Choice={seed:number;stratum:"unconditional"|"dragon";dragon:boolean;event:string|null};
type Game=Choice&{steps:number;dragonPurchases:number;dragonBoards:number;purchasesBySeat:Record<string,number>;sha256:string};
type Legacy={seed:number;steps:number;retiredSeen:number;sha256:string};
function schedule():Choice[]{const rows:Choice[]=[];let n=0;for(const [i,seed] of hashedCandidateSeeds(spec).entries()){
  const s=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V178_ROSTER_VERSION),dragon=s.activeTribes.includes("dragon");
  if(i<unconditionalCount)rows.push({seed,stratum:"unconditional",dragon,event:s.systemEventId});else if(dragon){rows.push({seed,stratum:"dragon",dragon,event:s.systemEventId});if(++n===targetedCount)break;}
}check(rows.length===unconditionalCount+targetedCount,"fixed stratum unavailable");return rows;}
function checkRetirees(s:GameState){for(const p of s.players)for(const id of p.trinketIds)check(isV172TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId)&&isV171TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId)&&isV170TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId),"retired portrait owned");if(s.pendingInteraction?.kind==="trinketChoice")for(const id of s.pendingInteraction.optionIds)check(isV172TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId)&&isV171TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId)&&isV170TrinketAvailable(s.contentVersion,getTrinketDefinition(id).cardId),"retired portrait offered");for(const id of [...S15_V178_RETIRED_MINION_IDS,...S15_V173_RETIRED_MINION_IDS,...S15_V172_RETIRED_MINION_IDS,...S15_V171_RETIRED_MINION_IDS,...S15_V170_RETIRED_MINION_IDS])check(!Object.hasOwn(s.pool,id),"retired shared pool "+id);
  const pending:unknown[]=[s];while(pending.length){const x=pending.pop();if(Array.isArray(x)){pending.push(...x);continue;}if(!x||typeof x!=="object")continue;const o=x as Record<string,unknown>;check(!isV178RetiredMinion(o.definitionId)&&!isV173RetiredMinion(o.definitionId)&&!isV172RetiredMinion(o.definitionId)&&!isV171RetiredMinion(o.definitionId)&&!isV170RetiredMinion(o.definitionId),"retired entity "+String(o.definitionId));
    if(o.poolCopiesByDefinitionId&&typeof o.poolCopiesByDefinitionId==="object")check(!Object.keys(o.poolCopiesByDefinitionId).some(id=>isV178RetiredMinion(id)||isV173RetiredMinion(id)||isV172RetiredMinion(id)||isV171RetiredMinion(id)||isV170RetiredMinion(id)),"retired owned stock");pending.push(...Object.values(o));}}
function summarize(games:Game[],legacy:Legacy[]){check(new Set([...games,...legacy].map(g=>g.seed)).size===games.length+legacy.length,"duplicate seed");
  const bySeat:Record<string,number>={};for(const g of games)for(const [seat,n] of Object.entries(g.purchasesBySeat))bySeat[seat]=(bySeat[seat]??0)+n;
  return {completed:games.length,phases:games.reduce((n,g)=>n+g.steps,0),verifiedSaves:games.reduce((n,g)=>n+g.steps,0),dragonPurchases:games.reduce((n,g)=>n+g.dragonPurchases,0),dragonBoardPhases:games.reduce((n,g)=>n+g.dragonBoards,0),dragonPurchasesBySeat:bySeat,dragonGames:games.filter(g=>g.dragon).length,legacyCompleted:legacy.length,legacyPhases:legacy.reduce((n,g)=>n+g.steps,0),legacyRetiredSeen:legacy.reduce((n,g)=>n+g.retiredSeen,0),promotion:false};}
if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,compatRange,unconditionalCount,targetedCount,playedGames:0,schedule:schedule()},null,2)+"\n",{flag:"wx"});}
else if(process.argv.includes("--verify")){
  const raw=gunzipSync(readFileSync(arg("--archive"))),r=JSON.parse(readFileSync(arg("--report"),"utf8")),m=JSON.parse(readFileSync(arg("--manifest"),"utf8"));check(sha(raw)===r.journalSha256&&sha(readFileSync(arg("--manifest")))===r.manifestSha256,"archive or manifest hash");const rows=raw.toString().trim().split("\n").map(l=>JSON.parse(l));const games=rows.filter(x=>x.kind==="new") as Game[],legacy=rows.filter(x=>x.kind==="legacy") as Legacy[];check(hash(games.map(g=>g.seed))===hash(m.schedule.map((c:Choice)=>c.seed))&&legacy.length===compatRange.seeds&&legacy.every((g,i)=>g.seed===compatRange.startSeed+i)&&hash(summarize(games,legacy))===hash(r.summary),"report drift");console.log("verified without replay");
}else{
  const protocol=JSON.parse(readFileSync(arg("--protocol"),"utf8"));check(hash(spec)===hash(protocol.spec)&&hash(compatRange)===hash(protocol.compatRange)&&protocol.maxPhases===80,"range drift");
  for(const [p,h] of Object.entries(protocol.candidateFilesSha256))check(sha(readFileSync(p))===h,"candidate drift "+p);
  const base=resolve(arg("--baseline-dir"));for(const [p,h] of Object.entries(protocol.baselineFilesSha256))check(sha(readFileSync(resolve(base,p)))===h,"parent drift "+p);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href),oldLedger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);
  oldLedger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});oldLedger.assertAiBenchmarkSeedAccess(compatRange);
  const manifest=JSON.parse(readFileSync(arg("--manifest"),"utf8"));check(sha(readFileSync(arg("--manifest")))===protocol.manifestSha256&&hash(manifest.schedule)===hash(schedule())&&manifest.playedGames===0,"manifest drift");
  const pool=aiLateGamePoolIdentity("frostlamp",S15_V178_ROSTER_VERSION),prior=oldBench.aiLateGamePoolIdentity("frostlamp",S15_V177_ROSTER_VERSION);check(pool.poolHash===protocol.poolHash&&prior.poolHash===protocol.baselinePoolHash&&pool.poolHash!==prior.poolHash&&hash(prior)===hash(aiLateGamePoolIdentity("frostlamp",S15_V177_ROSTER_VERSION)),"pool identity");
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[],legacy:Legacy[]=[];
  for(const choice of manifest.schedule as Choice[]){let s=createAiLateGameBenchmarkGame("frostlamp",choice.seed,S15_V178_ROSTER_VERSION),steps=0,dragonPurchases=0,dragonBoards=0;const purchasesBySeat:Record<string,number>={},h=createHash("sha256").update(hash(s));checkRetirees(s);
    while(s.phase!=="gameOver"&&steps<80){const flow=advanceHeadlessGameWithRecruitFlowDiagnostics(s,r=>{for(const p of r.purchases){check(!isV178RetiredMinion(p.definitionId)&&!isV173RetiredMinion(p.definitionId)&&!isV172RetiredMinion(p.definitionId)&&!isV171RetiredMinion(p.definitionId)&&!isV170RetiredMinion(p.definitionId),"retired acquired");if(p.kind==="minion"&&getMinionDefinition(p.definitionId).tribes?.includes("dragon")){dragonPurchases++;purchasesBySeat[r.seat]=(purchasesBySeat[r.seat]??0)+1;}}});check(hash(flow)===hash(advanceHeadlessGame(s)),"native parity "+choice.seed+"/"+steps);checkRetirees(flow);check(normalizePersistedGameState(JSON.parse(JSON.stringify(flow))),"save rejected "+choice.seed+"/"+steps);dragonBoards+=flow.players.filter(p=>p.board.some(c=>c.tribes.includes("dragon"))).length;s=flow;steps++;h.update(hash(s));}
    check(s.phase==="gameOver","truncated "+choice.seed);const g={...choice,steps,dragonPurchases,dragonBoards,purchasesBySeat,sha256:h.digest("hex")};games.push(g);appendFileSync(journal,JSON.stringify({kind:"new",...g})+"\n");console.error("new",choice.seed,steps,dragonPurchases);
  }
  for(let seed=compatRange.startSeed;seed<compatRange.startSeed+compatRange.seeds;seed++){
    let a=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V177_ROSTER_VERSION),b=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V177_ROSTER_VERSION),steps=0,retiredSeen=0;check(hash(a)===hash(b),"old initial drift");const h=createHash("sha256").update(hash(b));
    while(b.phase!=="gameOver"&&steps<80){a=old.advanceHeadlessGame(a);b=advanceHeadlessGame(b);steps++;check(hash(a)===hash(b),"old phase drift "+seed+"/"+steps);retiredSeen+=b.players.flatMap(p=>[...p.board,...p.hand,...p.shop]).filter(c=>isV178RetiredMinion(c.definitionId)).length;h.update(hash(b));}
    check(a.phase==="gameOver"&&b.phase==="gameOver","legacy truncated");const g={seed,steps,retiredSeen,sha256:h.digest("hex")};legacy.push(g);appendFileSync(journal,JSON.stringify({kind:"legacy",...g})+"\n");console.error("legacy",seed,steps,retiredSeen);
  }
  const report={spec,compatRange,pool,prior,protocolSha256:sha(readFileSync(arg("--protocol"))),manifestSha256:sha(readFileSync(arg("--manifest"))),journalSha256:sha(readFileSync(journal)),summary:summarize(games,legacy)};writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
