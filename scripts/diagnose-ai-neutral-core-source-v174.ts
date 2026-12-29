/** R199 recovery: native acquisition receipts, no policy or rule change. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {gunzipSync} from "node:zlib";
import {advanceHeadlessGameWithNeutralCoreSourceDiagnostics,type AiNeutralCoreReceipt,type GameState} from "../lib/game/engine.ts";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V174_ROSTER_VERSION} from "../lib/game/s15-rotation-v174.ts";
import {FROSTLAMP_V174_GUIDE_ID as GUIDE,FROSTLAMP_V174_NAVIGATOR_ID as NAV,isFrostlampTypeless} from "../lib/game/frostlamp-season.ts";
export const spec={blockStart:103380001,blockSize:2000,salt:"r199-v174-neutral-core-source-recovery-v1",candidateCount:2000};
export const count=16,stopRound=12;
const core=new Set([GUIDE,NAV]);const sha=(x:string|Buffer)=>createHash("sha256").update(x).digest("hex"),hash=(x:unknown)=>sha(JSON.stringify(x));
type Owned={seat:string;id:string;definitionId:string;golden:boolean;zone:"board"|"hand";neutralBoard:number};
type Phase={index:number;round:number;phase:string;afterRound:number;afterPhase:string;before:Owned[];after:Owned[];events:AiNeutralCoreReceipt[]};
export type Game={seed:number;systemEventId:string|null;phases:number;trajectory:string;rows:Phase[]};
function owned(state:GameState):Owned[]{return state.players.filter(p=>p.id!=="player-0"&&!p.isHuman).flatMap(p=>{
  const neutralBoard=p.board.filter(c=>c.health>0&&isFrostlampTypeless(c)).length;
  return [...p.board.filter(c=>core.has(c.definitionId)).map(c=>({seat:p.id,id:c.instanceId,definitionId:c.definitionId,golden:c.golden,zone:"board" as const,neutralBoard})),...p.hand.flatMap(c=>c.kind==="minion"&&core.has(c.definitionId)?[{seat:p.id,id:c.instanceId,definitionId:c.definitionId,golden:c.golden,zone:"hand" as const,neutralBoard}]:[])];});}
const key=(seat:string,id:string,def:string)=>[seat,id,def].join("/");
const choiceSource=(e:Extract<AiNeutralCoreReceipt,{kind:"discover"}>)=>e.completionSource==="tripleRewardCast"?"triple-reward-discover":e.sourceDefinitionId?`discover:${e.sourceDefinitionId}`:e.completionSource?`discover-completion:${e.completionSource}`:"discover-explicit-source-unavailable";
type Entry={seed:number;seat:string;id:string;definitionId:string;source:string;sourceId:string|null;firstRound:number;golden:boolean;played:boolean;boardObserved:boolean;firstBoardRound:number|null};
export function summarizeCoreSources(games:readonly Game[]){
  assert.equal(new Set(games.map(g=>g.seed)).size,games.length,"duplicate games");
  const discovery:Record<string,{choices:number;coreOptions:number;selected:number;settled:number}>={};const channels:Record<string,{entries:number;games:number;played:number;boardObserved:number;golden:number}>={};
  const entries:Entry[]=[],cases:Array<{seed:number;seat:string;profile:string;round:number;id:string;definitionId:string;gap:number;source:string}>=[];
  const sourceGames=new Map<string,Set<number>>(),offerGames=new Set<number>(),eventCounts:Record<string,number>={};const choicesByCore:Record<string,{offered:number;selected:number;settled:number}>={};let phases=0;
  const vague=new Set(["unclassified-add","discover-hand-unlinked","unattributed-boundary"]);
  for(const g of games){const known=new Map<string,Entry>(),choiceIds=new Set<string>();
    const claim=(seat:string,id:string,definitionId:string,golden:boolean,round:number,source:string,sourceId:string|null=null)=>{
      const k=key(seat,id,definitionId);const old=known.get(k);if(!old)known.set(k,{seed:g.seed,seat,id,definitionId,golden,firstRound:round,source,sourceId,played:false,boardObserved:false,firstBoardRound:null});
      else if(vague.has(old.source)&&!vague.has(source)){old.source=source;old.sourceId=sourceId;}return known.get(k)!;};
    const mark=(p:Owned,round:number)=>{const e=claim(p.seat,p.id,p.definitionId,p.golden,round,"unattributed-boundary");if(p.zone==="board"){e.boardObserved=true;e.firstBoardRound??=round;}};
    for(const [i,p] of g.rows.entries()){assert.equal(p.index,i);phases++;if(i>0)assert.deepEqual(p.before,g.rows[i-1].after);for(const c of p.before)mark(c,p.round);
      for(const e of p.events){assert.notEqual(e.seat,"player-0");eventCounts[e.kind]=(eventCounts[e.kind]??0)+1;
        if(e.kind==="discover"){
          assert.ok(e.options.some(c=>c.tier>=5));assert.equal(new Set(e.options.map(c=>c.id)).size,e.options.length);assert.ok(e.options.some(c=>c.id===e.selectedId&&c.definitionId===e.selectedDefinitionId));assert.equal(e.settled,e.resultId!==null);
          const ck=key(e.seat,e.selectedId,e.selectedDefinitionId);assert.ok(!choiceIds.has(ck),"duplicate choice");choiceIds.add(ck);
          const source=choiceSource(e),d=discovery[source]??={choices:0,coreOptions:0,selected:0,settled:0};d.choices++;
          const offers=e.options.filter(o=>core.has(o.definitionId));d.coreOptions+=offers.length;if(offers.length)offerGames.add(g.seed);
          for(const o of offers){const c=choicesByCore[o.definitionId]??={offered:0,selected:0,settled:0};c.offered++;if(o.id===e.selectedId){c.selected++;d.selected++;if(e.settled){c.settled++;d.settled++;}}}
          if(core.has(e.selectedDefinitionId)&&e.settled&&e.resultId&&(e.destination==="hand"||e.destination==="transform")){const selected=e.options.find(o=>o.id===e.selectedId)!;claim(e.seat,e.resultId,e.selectedDefinitionId,selected.golden,e.round,source,e.sourceId);}
          if(e.mode==="best"&&e.destination==="hand"&&e.specialEffect===null&&e.settled&&e.neutralBoard>=3&&e.hp>=15&&e.boardSize<7&&e.handSize<10&&!core.has(e.selectedDefinitionId)){
            const rival=e.options.find(o=>o.id===e.selectedId)!;for(const o of offers)if(!o.golden&&o.score!==null&&rival.score!==null&&rival.score>=o.score&&rival.score-o.score<2)cases.push({seed:g.seed,seat:e.seat,profile:e.profile,round:e.round,id:o.id,definitionId:o.definitionId,gap:rival.score-o.score,source});}
        }else{
          assert.ok(core.has(e.definitionId));
          if(e.kind==="hand")claim(e.seat,e.id,e.definitionId,e.golden,e.round,e.origin==="discover"?"discover-hand-unlinked":e.origin??"unclassified-add",e.sourceId);
          if(e.kind==="purchase"){assert.ok(e.cost!==undefined&&e.cost>=0&&e.currency);claim(e.seat,e.id,e.definitionId,e.golden,e.round,"native-shop");}
          if(e.kind==="triple"){assert.equal(e.consumed?.length,3);assert.equal(new Set(e.consumed).size,3);claim(e.seat,e.id,e.definitionId,e.golden,e.round,"native-merge");}
          if(e.kind==="play"){const x=claim(e.seat,e.id,e.definitionId,e.golden,e.round,"unattributed-boundary");x.played=true;x.boardObserved=true;x.firstBoardRound??=e.round;}
        }
      }
      for(const c of p.after)mark(c,p.afterRound);
    }
    for(const e of known.values()){entries.push(e);const c=channels[e.source]??={entries:0,games:0,played:0,boardObserved:0,golden:0};c.entries++;c.played+=Number(e.played);c.boardObserved+=Number(e.boardObserved);c.golden+=Number(e.golden);const ids=sourceGames.get(e.source)??new Set<number>();ids.add(g.seed);sourceGames.set(e.source,ids);c.games=ids.size;}
  }
  const ng=new Set(cases.map(x=>x.seed)).size,np=new Set(cases.map(x=>x.profile)).size;
  return {games:games.length,phases,offerGames:offerGames.size,eventCounts,discovery,choicesByCore,channels,entries,screen:{count:cases.length,games:ng,profiles:np,gate:ng>=12&&np>=4,cases},promotion:false};
}
function arg(k:string){const i=process.argv.indexOf(k);assert.ok(i>=0&&process.argv[i+1],"missing "+k);return process.argv[i+1];}
async function run(){
  if(process.argv.includes("--verify")){const raw=gunzipSync(readFileSync(arg("--archive"))),report=JSON.parse(readFileSync(arg("--report"),"utf8")),manifest=readFileSync(arg("--manifest"));assert.equal(sha(raw),report.journalSha256);assert.equal(sha(manifest),report.manifestSha256);const games=raw.toString().trim().split("\n").map(l=>JSON.parse(l) as Game);assert.deepEqual(games.map(g=>g.seed),JSON.parse(manifest.toString()).schedule);assert.deepEqual(summarizeCoreSources(games),report.summary);console.log("verified without replay");return;}
  const base=resolve(arg("--baseline-dir")),selector=await import(pathToFileURL(resolve(base,"scripts/select-balanced-tribe-seeds.ts")).href),ledger=await import(pathToFileURL(resolve(base,"scripts/ai-seed-ledger.ts")).href);ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});const schedule=selector.hashedCandidateSeeds(spec).slice(0,count);
  if(process.argv.includes("--select")){writeFileSync(arg("--manifest"),JSON.stringify({spec,count,schedule,playedGames:0,stopRound,screen:"actual high-tier Discover / >=3 typeless / hp+armor>=15 / open board / hand room / unmodified best hand / ordinary core score gap [0,2) / selected no core / >=12games4profiles"},null,2)+"\n",{flag:"wx"});return;}
  const manifest=readFileSync(arg("--manifest"));assert.deepEqual(JSON.parse(manifest.toString()).schedule,schedule);assert.equal(JSON.parse(manifest.toString()).stopRound,stopRound);
  const old=await import(pathToFileURL(resolve(base,"lib/game/engine.ts")).href),oldBench=await import(pathToFileURL(resolve(base,"scripts/benchmark-ai-late-game.ts")).href),pool=aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION);assert.equal(pool.poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");assert.equal(hash(pool),hash(oldBench.aiLateGamePoolIdentity("frostlamp",S15_V174_ROSTER_VERSION)));
  const journal=arg("--journal");writeFileSync(journal,"",{flag:"wx"});const games:Game[]=[];
  for(const seed of schedule){let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION),parent=oldBench.createAiLateGameBenchmarkGame("frostlamp",seed,S15_V174_ROSTER_VERSION);assert.equal(hash(state),hash(parent));const d=createHash("sha256"),rows:Phase[]=[];const systemEventId=state.systemEventId;let phases=0;
    while(state.phase!=="gameOver"&&state.round<=stopRound&&phases<80){const events:AiNeutralCoreReceipt[]=[];const before=owned(state),next=advanceHeadlessGameWithNeutralCoreSourceDiagnostics(state,r=>events.push(r));parent=old.advanceHeadlessGame(parent);assert.equal(hash(next),hash(parent),`parent parity ${seed}/${phases}`);assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(next))));rows.push({index:phases,round:state.round,phase:state.phase,afterRound:next.round,afterPhase:next.phase,before,after:owned(next),events});phases++;state=next;d.update(hash(next));}
    assert.ok(state.phase==="gameOver"||state.round>stopRound);const game={seed,systemEventId,phases,trajectory:d.digest("hex"),rows};games.push(game);appendFileSync(journal,JSON.stringify(game)+"\n");console.error("completed",seed,phases,rows.reduce((n,r)=>n+r.events.length,0));}
  const report={spec,pool,manifestSha256:sha(manifest),journalSha256:sha(readFileSync(journal)),summary:summarizeCoreSources(games)};writeFileSync(arg("--report"),JSON.stringify(report,null,2)+"\n");console.log(JSON.stringify(report.summary,null,2));
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href)await run();
