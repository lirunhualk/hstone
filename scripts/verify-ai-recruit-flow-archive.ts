/** Reconstruct the exact originally emitted diagnostic JSON from a compact
 * metadata file and ordered JSON shards. Never runs games or reads outcomes
 * from an unreported source. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {basename,dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
const sha=(s:string)=>createHash("sha256").update(s).digest("hex");
export function verifyRecruitFlowArchive(path:string){
  const summary=JSON.parse(readFileSync(path,"utf8"));
  if(summary?.metadata?.protocol!=="actual-recruit-flow-v1"||!Array.isArray(summary?.shards)||
    !/^[a-f0-9]{64}$/.test(summary?.rawSha256))throw Error("invalid summary");
  const schedule=summary.metadata.phases.map((p:{seed:number})=>p.seed);
  const seeds:number[]=[],rows:unknown[]=[],seen=new Set<string>();
  for(const shard of summary.shards){
    if(typeof shard.file!=="string"||basename(shard.file)!==shard.file||!Array.isArray(shard.seeds))throw Error("invalid shard path/schedule");
    const json=readFileSync(join(dirname(path),shard.file),"utf8");
    if(sha(json)!==shard.sha256)throw Error("shard hash mismatch "+shard.file);
    const records=JSON.parse(json);
    if(!Array.isArray(records)||records.length!==shard.rows)throw Error("shard row count mismatch");
    for(const row of records){
      if(!shard.seeds.includes(row.seed)||!/^player-[1-7]$/.test(row.seat)||!Number.isInteger(row.round)||row.round<6)throw Error("out of scope row");
      const key=[row.seed,row.seat,row.round].join("/");
      if(seen.has(key))throw Error("duplicate recruit row");
      seen.add(key);rows.push(row);
    }
    seeds.push(...shard.seeds);
  }
  if(JSON.stringify(seeds)!==JSON.stringify(schedule)||new Set(seeds).size!==seeds.length||rows.length!==summary.metadata.total.n)
    throw Error("incomplete or reordered seed/row schedule");
  const raw=JSON.stringify({...summary.metadata,rows})+"\n";
  if(sha(raw)!==summary.rawSha256)throw Error("raw reconstruction SHA256 mismatch");
  return {rawSha256:summary.rawSha256,rows:rows.length,seeds:seeds.length,shards:summary.shards.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2])throw Error("summary path required");
  console.log(JSON.stringify(verifyRecruitFlowArchive(process.argv[2])));
}
