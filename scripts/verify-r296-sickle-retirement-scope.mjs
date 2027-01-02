import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const parent="6f04d31a4be95cf86c814cf909e1d4530bcee653",p="docs/ai-experiments/r296/";
const prior=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024});
const current=f=>readFileSync(f,"utf8"),sha=x=>createHash("sha256").update(x).digest("hex");
for(const f of ["app/GameClient.tsx","lib/game/ai.ts","lib/game/ai-composition.ts","lib/game/engine.ts","lib/game/save.ts","lib/game/hero-powers.ts","lib/game/tavern-spells.ts","lib/game/lobby-systems.ts","lib/game/client-save-storage.ts","lib/game/timewarp.ts"])assert.equal(current(f),prior(f),f);
const proto=JSON.parse(current(p+"protocol.json"));assert.equal(proto.parent,parent);
for(const [f,h] of Object.entries(proto.files)){if(f==="tests/butcher-sickle-retirement-v246.test.ts"){const original=readFileSync("docs/ai-experiments/r296/frozen-native-test.ts.txt");assert.equal(sha(original),h,f);const actual=readFileSync(f,"utf8"),before='let a=restore(offerCandidate(v,"greater",19));',after='const a=restore(offerCandidate(v,"greater",19));';assert.equal(actual.split(after).length,2);assert.equal(actual.replace(after,before),original.toString("utf8"));assert.equal(sha(actual),"2d1d050b2d440d4a4b501c6a803ee897ad53833d03e9a772d6ff42287fee3bd2");}else assert.equal(sha(readFileSync(f)),h,f);}
let c=current("lib/game/content.ts");
c=c.replace('import {S15_V246_ROSTER_VERSION} from "./s15-rotation-v246.ts";\nexport {S15_V246_ROSTER_VERSION} from "./s15-rotation-v246.ts";\n','').replace('LIVE_ROSTER_VERSION = S15_V246_ROSTER_VERSION','LIVE_ROSTER_VERSION = S15_V245_ROSTER_VERSION').replace('export type PlayableRosterVersion = typeof S15_V246_ROSTER_VERSION | typeof S15_V245_ROSTER_VERSION','export type PlayableRosterVersion = typeof S15_V245_ROSTER_VERSION').replace('  if (value === S15_V246_ROSTER_VERSION) return "S15渐进卡池 v246";\n','');assert.equal(c,prior("lib/game/content.ts"));
let a=current("lib/game/s15-rotation-v244.ts").replace('import {isV246TrinketAvailable} from "./s15-rotation-v246.ts";\n','').replace('return (!hasV244Rules(version)||!S15_V244_RETIRED_TRINKET_CARD_IDS.some(id=>id===cardId))&&isV246TrinketAvailable(version,cardId);','return !hasV244Rules(version)||!S15_V244_RETIRED_TRINKET_CARD_IDS.some(id=>id===cardId);');assert.equal(a,prior("lib/game/s15-rotation-v244.ts"));
let b=current("lib/game/s15-rotation-v245.ts").replace('import {hasV246Rules} from "./s15-rotation-v246.ts";\n','').replace('version===S15_V245_ROSTER_VERSION||hasV246Rules(version);','version===S15_V245_ROSTER_VERSION;');assert.equal(b,prior("lib/game/s15-rotation-v245.ts"));
const scope=execFileSync("git",["diff","--name-only",parent,"HEAD","--","app","lib","public"],{encoding:"utf8"}).trim().split("\n").filter(Boolean);
if(process.argv.includes("--committed"))assert.deepEqual(scope,["lib/game/content.ts","lib/game/s15-rotation-v244.ts","lib/game/s15-rotation-v245.ts","lib/game/s15-rotation-v246.ts"]);
console.log("R296_EXACT_GREATER_SICKLE_ELIGIBILITY_ONLY_ENGINE_SAVE_POLICY_PARITY_OK");
