/** Exact reconstruction of the frozen hand-capacity output; no game replay. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {basename,dirname,join} from "node:path";
import {pathToFileURL} from "node:url";
import {gunzipSync} from "node:zlib";
import type {AiHandCapacityRow} from "../lib/game/engine.ts";
const sha=(s:string|Buffer)=>createHash("sha256").update(s).digest("hex");
type Row=AiHandCapacityRow&{seed:number;combatGains:Array<{kind:string;result:string;actorId:string|null}>;battleOutcome:string|null};
export function verifyHandCapacityArchive(path:string){
  const summary=JSON.parse(readFileSync(path,"utf8"));
  if(summary?.metadata?.protocol!=="actual-hand-capacity-v1"||!Array.isArray(summary?.shards)||
    !/^[a-f0-9]{64}$/.test(summary?.rawSha256))throw Error("invalid summary");
  const schedule=summary.metadata.phases.map((p:{seed:number})=>p.seed);
  const seeds:number[]=[],rows:Row[]=[],seen=new Set<string>();
  for(const shard of summary.shards){
    if(typeof shard.file!=="string"||basename(shard.file)!==shard.file||!Array.isArray(shard.seeds))throw Error("invalid shard path/schedule");
    const compressed=readFileSync(join(dirname(path),shard.file));
    if(sha(compressed)!==shard.sha256)throw Error("compressed shard mismatch");
    const json=gunzipSync(compressed).toString("utf8");
    if(sha(json)!==shard.jsonSha256)throw Error("uncompressed shard mismatch");
    const records:Row[]=JSON.parse(json);
    if(!Array.isArray(records)||records.length!==shard.rows)throw Error("row count mismatch");
    for(const row of records){
      if(!shard.seeds.includes(row.seed)||!/^player-[1-7]$/.test(row.seat)||!Number.isInteger(row.round)||row.round<6||
        !["combat","recruit"].includes(row.phase))throw Error("out of scope row");
      const key=[row.seed,row.seat,row.round,row.phase].join("/");
      if(seen.has(key))throw Error("duplicate row "+key);
      if(row.phase==="recruit"?(!row.afterActions||!row.afterEndTurn||!row.stop):!!(row.afterActions||row.afterEndTurn||row.stop))throw Error("invalid phase boundaries "+key);
      for(const snap of [row.before,row.afterActions,row.afterEndTurn,row.after].filter(s=>s!==null)){
        if(snap.hand.length>10||new Set(snap.hand.map(c=>c.id)).size!==snap.hand.length)throw Error("invalid hand snapshot "+key);
      }
      for(const g of row.grants)if(g.count<1||g.handSize>10||!Number.isInteger(g.count)||
        (g.result==="blocked"&&g.handSize!==10))throw Error("invalid explicit capacity record "+key);
      seen.add(key);rows.push(row);
    }
    seeds.push(...shard.seeds);
  }
  if(JSON.stringify(seeds)!==JSON.stringify(schedule)||new Set(seeds).size!==seeds.length||rows.length!==summary.metadata.total.n)
    throw Error("missing seed or row");
  const raw=JSON.stringify({...summary.metadata,rows})+"\n";
  if(sha(raw)!==summary.rawSha256)throw Error("raw reconstruction mismatch");
  return {rawSha256:summary.rawSha256,rows:rows.length,seeds:seeds.length,shards:summary.shards.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2])throw Error("summary required");
  console.log(JSON.stringify(verifyHandCapacityArchive(process.argv[2])));
}
