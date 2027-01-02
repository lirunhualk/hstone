import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
const base="docs/ai-experiments/r304/",sha=x=>createHash("sha256").update(x).digest("hex"),read=f=>readFileSync(f),json=f=>JSON.parse(read(f));
const protocol=json(base+"protocol.json"),manifest=json(base+"manifest.json"),report=json(base+"report.json");
assert.equal(protocol.parent,"46107a2487bcb59f1761a547a3a7084b89484b6c");assert.deepEqual(protocol.block,[104580001,104582000]);assert.equal(sha(read(base+"manifest.json")),protocol.manifestSha256);
for(const [f,h] of Object.entries(protocol.files))assert.equal(sha(read(f)),h,f);
assert.equal(sha(read(base+"native-control.log.txt")),protocol.controlLogSha256);assert.match(read(base+"native-control.log.txt").toString(),/ℹ pass 5/);

const raw=gunzipSync(read(base+"raw.jsonl.gz"));assert.equal(sha(raw),report.rawSha256);
const rows=raw.toString().trimEnd().split("\n").map(l=>JSON.parse(l));assert.equal(rows.length,24);assert.deepEqual(rows.map(({seed,tribes,old})=>({seed,tribes,old})),manifest.schedule);assert.equal(new Set(rows.map(r=>r.seed)).size,24);assert.equal(rows.filter(r=>r.old).length,4);assert.ok(rows.every(r=>r.status==="gameOver"&&r.phases===r.saves&&r.phases===r.parity&&r.seed>=104580001&&r.seed<=104582000));
console.log("R304_FROZEN_SOURCE_AND_RAW_OK",sha(raw),rows.length,rows.reduce((n,r)=>n+r.phases,0));
