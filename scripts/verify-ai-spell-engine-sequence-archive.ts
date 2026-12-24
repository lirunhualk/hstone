/** Replay the arithmetic on the closed historical archive, not the retired seeds. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {dirname,resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {summarizeSpellEngineSequences,type SequenceRow} from "./ai-spell-engine-sequence-summary.ts";
const hash=(value:Buffer)=>createHash("sha256").update(value).digest("hex");
const check=(condition:unknown,message:string)=>{if(!condition)throw Error(message);};
export function verifySpellEngineSequenceArchive(path:string){
  const index=JSON.parse(readFileSync(path,"utf8"));
  check(index.protocol==="actual-spell-engine-sequence-v1","archive protocol");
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
  check(protocol.minWindows===20&&protocol.minSeats===7&&protocol.capPhases===80&&protocol.seedEnvelope.start===101010001&&protocol.seedEnvelope.end===101012000,"frozen protocol");
  check(manifest.onlyInitialPublicTribes===true&&manifest.playedGames===0&&manifest.request.blockStart===101010001&&manifest.request.blockSize===2000&&manifest.request.candidateCount===256&&manifest.selected.length===24,"initialization manifest");
  const seeds:number[]=manifest.selected.map((r:{seed:number})=>r.seed);
  check(new Set(seeds).size===24&&seeds.every(s=>Number.isInteger(s)&&s>=101010001&&s<=101012000),"seeds");
  check(report.completed===24&&JSON.stringify(report.phases.map((p:{seed:number})=>p.seed))===JSON.stringify(seeds),"schedule");
  check(report.phases.every((p:{phaseCount:number;trajectorySha256:string})=>Number.isInteger(p.phaseCount)&&p.phaseCount>0&&p.phaseCount<=80&&/^[0-9a-f]{64}$/u.test(p.trajectorySha256)),"phase hashes");
  const rows:SequenceRow[]=report.rows;
  const keys=new Set<string>();
  const effects=new Set(["pointyArrow","tavernDishBanana","frostlampKindling","repairJob","seafoodStew","shiftingTide","backToBack","deepwaterClan"]);
  for(const row of rows){
    const key=row.seed+"/"+row.seat+"/"+row.round;
    check(!keys.has(key)&&seeds.includes(row.seed)&&/^player-[1-7]$/u.test(row.seat)&&row.round>=6&&row.tier>=3,"recruit scope/unique");keys.add(key);
    check(Number.isInteger(row.startGold)&&row.startGold>=0&&Number.isInteger(row.startHandSize)&&row.startHandSize>=0&&row.startHandSize<=10,"start state");
    check(row.startSpellIds.length<=row.startHandSize&&new Set(row.startSpellIds).size===row.startSpellIds.length,"start spells");
    for(const [i,a] of row.actions.entries()){
      check(typeof a.instanceId==="string"&&typeof a.definitionId==="string","action identity");
      if(a.kind==="buy"){
        check(Number.isInteger(a.cost)&&a.cost>=0&&["gold","health"].includes(a.currency)&&["minion","tavernSpell"].includes(a.cardKind),"purchase");
      }else if(a.kind==="cast"){
        check(effects.has(a.effect)&&a.boardSize>=1&&a.boardSize<=7&&a.handSize>=1&&a.handSize<=10&&a.gold>=0,"cast envelope");
        const origin=row.startSpellIds.includes(a.instanceId)?"held":row.actions.slice(0,i).some(x=>x.kind==="buy"&&x.cardKind==="tavernSpell"&&x.instanceId===a.instanceId)?"purchased":"other";
        check(a.origin===origin,"cast origin");
        check(new Set(a.offers.map(o=>o.instanceId)).size===a.offers.length&&a.offers.every(o=>o.instanceId!==a.targetId&&o.mechanisms.length>0&&Number.isInteger(o.cost)&&o.cost>=0&&o.cost<=a.gold&&Number.isInteger(o.sameDefinitionOwned)&&o.sameDefinitionOwned>=0),"visible affordable unique offers");
      }else check(a.kind==="play","action kind");
    }
  }
  const summary=summarizeSpellEngineSequences(rows);
  check(JSON.stringify(summary)===JSON.stringify(report.summary),"recomputed sequence summary");
  const {pairs: _pairs,...compact}=summary;
  void _pairs;
  check(JSON.stringify(compact)===JSON.stringify(index.summary),"index summary");
  return {completed:report.completed,phases:report.phases.reduce((s:number,p:{phaseCount:number})=>s+p.phaseCount,0),...compact};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  if(process.argv.length!==3)throw Error("expected archive summary path");
  console.log(JSON.stringify(verifySpellEngineSequenceArchive(process.argv[2]),null,2));
}
