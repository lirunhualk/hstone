/** Recompute closed archive arithmetic without reinitializing retired seeds. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {dirname,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {summarizeHeldBattlecryCycles,type HeldBattlecryCycleRow} from "./ai-held-battlecry-cycle-summary.ts";
const hash=(value:Buffer)=>createHash("sha256").update(value).digest("hex");
const check=(condition:unknown,message:string)=>{if(!condition)throw Error(message);};
export function verifyHeldBattlecryCycleArchive(path:string){
  const index=JSON.parse(readFileSync(path,"utf8"));
  check(index.protocol==="held-battlecry-cycle-v1","archive protocol");
  const read=(file:string,expected:string)=>{
    check(/^[a-zA-Z0-9_.-]+$/u.test(file),"unsafe archive filename");
    const data=readFileSync(resolve(dirname(path),file));
    check(hash(data)===expected,"checksum "+file);return data;
  };
  const protocol=JSON.parse(read(index.protocolFile,index.protocolSha256).toString());
  const manifest=JSON.parse(read(index.manifestFile,index.manifestSha256).toString());
  const raw=gunzipSync(read(index.archiveFile,index.archiveSha256));
  check(hash(raw)===index.rawSha256,"raw checksum");
  const report=JSON.parse(raw.toString());
  check(report.protocol===index.protocol&&report.protocolSha256===index.protocolSha256&&report.manifestSha256===index.manifestSha256,"provenance");
  check(JSON.stringify(report.source)===JSON.stringify(protocol.source)&&JSON.stringify(report.rules)===JSON.stringify(manifest.rules),"rules and source");
  check(protocol.minWindows===20&&protocol.minSeats===7&&protocol.capPhases===80&&protocol.seedEnvelope.start===101150001&&protocol.seedEnvelope.end===101152000,"frozen protocol");
  check(manifest.onlyInitialPublicTribes===true&&manifest.playedGames===0&&manifest.request.blockStart===101150001&&manifest.request.blockSize===2000&&manifest.request.candidateCount===256&&manifest.selected.length===24,"initialization manifest");
  const seeds:number[]=manifest.selected.map((r:{seed:number})=>r.seed);
  check(new Set(seeds).size===24&&seeds.every(s=>Number.isInteger(s)&&s>=101150001&&s<=101152000),"seed set");
  check(report.completed===24&&JSON.stringify(report.phases.map((p:{seed:number})=>p.seed))===JSON.stringify(seeds),"schedule");
  check(report.phases.every((p:{phaseCount:number;trajectorySha256:string})=>Number.isInteger(p.phaseCount)&&p.phaseCount>0&&p.phaseCount<=80&&/^[0-9a-f]{64}$/u.test(p.trajectorySha256)),"phase hashes");
  const rows:HeldBattlecryCycleRow[]=report.rows;
  const keys=new Set<string>();
  for(const row of rows){
    const key=row.seed+"/"+row.seat+"/"+row.round;
    check(!keys.has(key)&&seeds.includes(row.seed)&&/^player-[1-7]$/u.test(row.seat)&&row.round>=6&&row.tier>=3,"recruit scope/unique");
    keys.add(key);
    check(row.boardSize>=0&&row.boardSize<=7&&row.handSize>=0&&row.handSize<=10&&Number.isFinite(row.gold)&&row.gold>=0,"visible envelope");
    check(row.plans>=0&&row.cycles>=0&&row.eligible>=0&&row.eligible<=row.handSize,"enumeration");
    const planned=["rng-or-interaction","illegal","unsafe-settlement","confirmed"].includes(row.status);
    check(Boolean(row.plan)===planned,"plan scope");
    if(row.plan){
      check(row.boardSize===7&&row.handSize>=2&&row.plans>0&&row.plan.predictedBuff>0&&row.plan.predictedStatGain>0&&row.plan.predictedScoreGain>=0,"planned envelope");
      check(new Set([row.plan.soldId,row.plan.cycleId,row.plan.finalId]).size===3,"entity identities");
    }
    if(row.settled)check(row.status==="confirmed"&&row.settled.compositionGain>=-1e-9,"settlement condition");
  }
  const summary=summarizeHeldBattlecryCycles(rows);
  check(JSON.stringify(summary)===JSON.stringify(report.summary)&&JSON.stringify(summary)===JSON.stringify(index.summary),"summary recompute");
  return {completed:report.completed,phases:report.phases.reduce((s:number,p:{phaseCount:number})=>s+p.phaseCount,0),...summary};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.length!==3)throw Error("expected archive summary path");
  console.log(JSON.stringify(verifyHeldBattlecryCycleArchive(process.argv[2]),null,2));
}
