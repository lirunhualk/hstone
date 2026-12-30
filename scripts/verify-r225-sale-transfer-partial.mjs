/** Verify only actually recovered original prefix. Do not replay consumed seeds. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,readdirSync} from "node:fs";
import {gunzipSync} from "node:zlib";
const p="docs/ai-late-game-research/2026-12-30-v193-sale-transfer",sha=b=>createHash("sha256").update(b).digest("hex");
const report=JSON.parse(readFileSync(p+"-partial-report.json","utf8")),protocol=JSON.parse(readFileSync(p+"-protocol.json","utf8"));
const dir=p+"-raw-parts",archive=Buffer.concat(readdirSync(dir).sort().map(f=>readFileSync(dir+"/"+f))),raw=gunzipSync(archive);
assert.equal(sha(archive),report.rawFirst15GzipSha256);assert.equal(sha(raw),report.rawFirst15Sha256);
const rows=raw.toString().trim().split("\n").map(x=>JSON.parse(x));
assert.equal(rows.length,15);assert.deepEqual(rows.map(r=>r.seed),protocol.schedule.slice(0,15));assert.deepEqual(rows.map(r=>r.seed),report.first15Seeds);
assert.equal(rows.reduce((n,r)=>n+r.phases,0),report.first15Phases);
for(const row of rows){assert.equal(row.phases,row.parityChecks);assert.equal(row.phases,row.saveChecks);assert.equal(row.phases,row.hashes.length);}
assert.equal(sha(gunzipSync(readFileSync(p+"-observer.ts.gz"))),protocol.sources["./diagnose-ai-transfer-sale-v1.ts"]);
console.log("R225 recovered first 15 exact raw rows verified; remaining nine not available; no replay, no full archive claim.");
