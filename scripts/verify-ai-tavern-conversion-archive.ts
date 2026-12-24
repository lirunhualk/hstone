/** Validate a historical diagnostic without initializing any retired seed. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {dirname,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import type {AiTavernConversionDiagnostic} from "../lib/game/engine.ts";
const hash=(value:Buffer)=>createHash("sha256").update(value).digest("hex");
const assert=(condition:unknown,message:string)=>{if(!condition)throw Error(message);};
type HistoricalRow=AiTavernConversionDiagnostic&{seed:number};
export function verifyTavernConversionArchive(summaryPath:string){
  const summary=JSON.parse(readFileSync(summaryPath,"utf8"));
  assert(summary.protocol==="actual-tavern-conversion-recovery-v1","summary protocol");
  const base=dirname(summaryPath);
  const read=(file:string,expected:string)=>{assert(/^[a-zA-Z0-9_.-]+$/u.test(file),"unsafe archive file");const bytes=readFileSync(resolve(base,file));assert(hash(bytes)===expected,"archive checksum "+file);return bytes;};
  const protocol=JSON.parse(read(summary.protocolFile,summary.protocolSha256).toString());
  const manifest=JSON.parse(read(summary.manifestFile,summary.manifestSha256).toString());
  const raw=gunzipSync(read(summary.archiveFile,summary.archiveSha256));
  assert(hash(raw)===summary.rawSha256,"raw checksum");
  const report=JSON.parse(raw.toString());
  assert(report.protocol===summary.protocol&&report.protocolSha256===summary.protocolSha256&&report.manifestSha256===summary.manifestSha256,"report provenance");
  assert(JSON.stringify(report.source)===JSON.stringify(protocol.source)&&JSON.stringify(report.rules)===JSON.stringify(manifest.rules),"source or rules");
  assert(protocol.minWindows===20&&protocol.minSeats===7&&protocol.capPhases===80&&protocol.seedEnvelope.start===100940001&&protocol.seedEnvelope.end===100942000,"frozen protocol");
  assert(manifest.onlyInitialPublicTribes===true&&manifest.playedGames===0&&manifest.request.blockStart===100940001&&manifest.request.blockSize===2000&&manifest.selected.length===24,"seed manifest");
  const seeds:number[]=manifest.selected.map((r:{seed:number})=>r.seed);
  assert(new Set(seeds).size===24&&seeds.every(s=>Number.isInteger(s)&&s>=100940001&&s<=100942000),"seed range");
  assert(report.completed===24&&JSON.stringify(report.phases.map((p:{seed:number})=>p.seed))===JSON.stringify(seeds),"complete schedule");
  assert(report.phases.every((p:{phaseCount:number;trajectorySha256:string})=>Number.isInteger(p.phaseCount)&&p.phaseCount>0&&p.phaseCount<=80&&/^[0-9a-f]{64}$/u.test(p.trajectorySha256)),"phase provenance");
  const rows:HistoricalRow[]=report.rows;
  const effects=new Set(["pointyArrow","tavernDishBanana","frostlampKindling","repairJob","seafoodStew","shiftingTide","backToBack","deepwaterClan"]);
  for(const row of rows){
    assert(seeds.includes(row.seed)&&/^player-[1-7]$/u.test(row.seat)&&row.round>=6&&row.tier>=3&&effects.has(row.effect),"row scope");
    assert(row.options.length>0&&row.options.some(o=>JSON.stringify(o)===JSON.stringify(row.chosen))&&new Set(row.options.map(o=>o.instanceId)).size===row.options.length,"legal selected option");
    assert(row.options.every(o=>Number.isFinite(o.floor)&&o.floor>=0&&Number.isFinite(o.army)&&o.army>=0&&Number.isInteger(o.tea)&&o.tea>=0&&typeof o.protectedEffect==="boolean"),"invalid option");
    const best=Math.max(row.chosen.floor,...row.options.filter(o=>!o.protectedEffect&&o.army>=row.chosen.army&&o.tea>=row.chosen.tea).map(o=>o.floor));
    assert(Number.isFinite(row.actualBoardDelta)&&typeof row.structuralWindow==="boolean"&&(!row.structuralWindow||!row.chosen.protectedEffect),"structural window");
    assert(row.gap===(row.structuralWindow?Math.max(0,best-Math.max(row.chosen.floor,row.actualBoardDelta)):0),"row gap");
  }
  const positive=rows.filter(r=>r.gap>0),windows=new Set(positive.map(r=>r.seed+"/"+r.seat+"/"+r.round));
  const seats=[...new Set(positive.map(r=>r.seat))].sort();
  const result={casts:rows.length,positive:positive.length,windows:windows.size,seats,gate:windows.size>=20&&seats.length===7,
    totalGap:positive.reduce((sum,row)=>sum+row.gap,0),
    positiveByEffect:Object.fromEntries([...new Set(positive.map(r=>r.effect))].sort().map(e=>[e,positive.filter(r=>r.effect===e).length])),
    windowsBySeat:Object.fromEntries(seats.map(seat=>[seat,new Set(positive.filter(r=>r.seat===seat).map(r=>r.seed+"/"+r.round)).size]))};
  assert(JSON.stringify(report.summary)===JSON.stringify(result)&&JSON.stringify(summary.summary)===JSON.stringify(result),"recomputed summary");
  return {completed:report.completed,phases:report.phases.reduce((s:number,p:{phaseCount:number})=>s+p.phaseCount,0),...result};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.length!==3)throw Error("expected archive summary path");
  console.log(JSON.stringify(verifyTavernConversionArchive(process.argv[2]),null,2));
}
