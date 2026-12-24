/** Validate source deltas and reconstruct the exact frozen diagnostic output
 * from metadata + ordered compressed row shards (offline, no game replay). */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {basename,dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import type {AiEndTurnSourceRow} from "../lib/game/engine.ts";
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
export function verifyEndTurnSourceArchive(path:string){
  const summary=JSON.parse(readFileSync(path,"utf8"));
  if(summary?.metadata?.protocol!=="actual-end-turn-sources-v1"||!Array.isArray(summary?.shards)||
    !/^[a-f0-9]{64}$/.test(summary?.rawSha256))throw Error("invalid summary");
  const schedule=summary.metadata.phases.map((p:{seed:number})=>p.seed);
  const seeds:number[]=[],rows:Array<AiEndTurnSourceRow&{seed:number}>=[],seen=new Set<string>();
  let eventCount=0,statSum=0;
  for(const shard of summary.shards){
    if(typeof shard.file!=="string"||basename(shard.file)!==shard.file||!Array.isArray(shard.seeds))throw Error("invalid shard path/schedule");
    const compressed=readFileSync(join(dirname(path),shard.file));
    if(sha(compressed)!==shard.sha256)throw Error("compressed shard hash mismatch "+shard.file);
    const json=gunzipSync(compressed).toString("utf8");
    if(sha(json)!==shard.jsonSha256)throw Error("uncompressed shard hash mismatch "+shard.file);
    const records:typeof rows=JSON.parse(json);
    if(!Array.isArray(records)||records.length!==shard.rows)throw Error("shard row count mismatch");
    for(const row of records){
      if(!shard.seeds.includes(row.seed)||!/^player-[1-7]$/.test(row.seat)||!Number.isInteger(row.round)||row.round<6)throw Error("out of scope row");
      const key=[row.seed,row.seat,row.round].join("/");
      if(seen.has(key))throw Error("duplicate recruit row");
      const stats=row.after.board.reduce((n,c)=>n+c.stats,0)-row.before.board.reduce((n,c)=>n+c.stats,0);
      const sum=(f:(e:typeof row.events[number])=>number)=>row.events.reduce((n,e)=>n+f(e),0);
      if(sum(e=>e.stats)!==stats||sum(e=>e.handAdded.length-e.handRemoved.length)!==row.after.hand.length-row.before.hand.length||
        (["gold","maxGold","pendingGold","hp","tavernStats","queued"] as const).some(k=>sum(e=>e[k])!==row.after[k]-row.before[k]))
        throw Error("unattributed source delta "+key);
      for(const event of row.events)
        if(event.stats!==event.retained.reduce((n,c)=>n+c.delta,0)+event.added.reduce((n,c)=>n+c.stats,0)-event.removed.reduce((n,c)=>n+c.stats,0))
          throw Error("event identity mismatch "+key);
      eventCount+=row.events.length;statSum+=stats;
      seen.add(key);rows.push(row);
    }
    seeds.push(...shard.seeds);
  }
  if(JSON.stringify(seeds)!==JSON.stringify(schedule)||new Set(seeds).size!==seeds.length||
    rows.length!==summary.metadata.total.n||eventCount!==summary.metadata.total.events||statSum!==summary.metadata.total.stats)
    throw Error("incomplete or reordered seed/row schedule");
  const raw=JSON.stringify({...summary.metadata,rows})+"\n";
  if(sha(raw)!==summary.rawSha256)throw Error("raw reconstruction SHA256 mismatch");
  return {rawSha256:summary.rawSha256,rows:rows.length,seeds:seeds.length,events:eventCount,stats:statSum,shards:summary.shards.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2])throw Error("summary path required");
  console.log(JSON.stringify(verifyEndTurnSourceArchive(process.argv[2])));
}
