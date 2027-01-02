import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
const p="docs/ai-experiments/r295/",read=f=>readFileSync(f),sha=x=>createHash("sha256").update(x).digest("hex"),json=f=>JSON.parse(read(f));
const protocol=json(p+"protocol.json"),manifest=json(p+"manifest.json"),report=json(p+"report.json");
assert.equal(protocol.parent,"fd8c627ccb7a623689b998e3964ac1d984f53282");assert.deepEqual(protocol.block,[104500001,104502000]);assert.equal(sha(read(p+"manifest.json")),protocol.manifestSha256);
for(const [f,h] of Object.entries(protocol.files)){if(f==="tests/timewarp-painter-v245.test.ts"){const original=readFileSync("docs/ai-experiments/r295/frozen-native-test.ts.txt");assert.equal(sha(original),h,f);const actual=readFileSync(f,"utf8"),before="let f=acquirePainter(actualOffer(v)),s=playPainter(f.s,f.id);",after="const f=acquirePainter(actualOffer(v));let s=playPainter(f.s,f.id);";assert.equal(actual.split(after).length,2);assert.equal(actual.replace(after,before),original.toString("utf8"));assert.equal(sha(actual),"1f480df73dbbf6e5fc03475d429f7b11eb90c327265722213608da7aee32c8b2");}else assert.equal(sha(read(f)),h,f);}
assert.equal(sha(read(p+"native-control.log.txt")),protocol.controlLogSha256);assert.match(read(p+"native-control.log.txt").toString(),/ℹ pass 5/);
const original=read(p+"parent-native-control.log.txt").toString();assert.match(original,/PARENT_NATIVE_GENUINE_OFFER/);assert.match(original,/"slot":23/);assert.ok(original.includes("+6/+4")&&original.includes("+12/+8"));
assert.match(read(p+"pre-freeze-types-failure.log.txt").toString(),/TS7024/);assert.ok(!read(p+"pre-freeze-types-final.log.txt").toString().includes("error TS"));
const raw=gunzipSync(read(p+"raw.jsonl.gz"));assert.equal(sha(raw),report.rawSha256);const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));assert.equal(rows.length,24);assert.deepEqual(rows.map(({seed,tribes,old})=>({seed,tribes,old})),manifest.schedule);assert.equal(new Set(rows.map(r=>r.seed)).size,24);assert.equal(rows.filter(r=>r.old).length,4);assert.ok(rows.every(r=>r.phases===r.saves&&r.phases===r.parity&&r.status==="gameOver"&&r.seed>=104500001&&r.seed<=104502000));
console.log("R295_FROZEN_SOURCE_AND_RAW_OK",sha(raw),rows.length,rows.reduce((a,r)=>a+r.phases,0));
