import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const parent="e5434b582cd8a11fd6160333d1817d5a5cd8d4ac",p="docs/ai-experiments/r305/";
const prior=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024});
const current=f=>readFileSync(f,"utf8"),sha=x=>createHash("sha256").update(x).digest("hex");
for(const f of ["app/GameClient.tsx","lib/game/ai.ts","lib/game/ai-composition.ts","lib/game/save.ts","lib/game/hero-powers.ts","lib/game/tavern-spells.ts","lib/game/client-save-storage.ts","lib/game/timewarp.ts"])assert.equal(current(f),prior(f),f);
const proto=JSON.parse(current(p+"protocol.json"));assert.equal(proto.parent,parent);for(const [f,h] of Object.entries(proto.files))assert.equal(sha(readFileSync(f)),h,f);
let c=current("lib/game/content.ts").replace('import {S15_V254_ROSTER_VERSION} from "./s15-rotation-v254.ts";\nexport {S15_V254_ROSTER_VERSION} from "./s15-rotation-v254.ts";\n','').replace('LIVE_ROSTER_VERSION = S15_V254_ROSTER_VERSION','LIVE_ROSTER_VERSION = S15_V253_ROSTER_VERSION').replace('export type PlayableRosterVersion = typeof S15_V254_ROSTER_VERSION | typeof S15_V253_ROSTER_VERSION','export type PlayableRosterVersion = typeof S15_V253_ROSTER_VERSION').replace('  if (value === S15_V254_ROSTER_VERSION) return "S15渐进卡池 v254";\n','');assert.equal(c,prior("lib/game/content.ts"));
let a=current("lib/game/s15-rotation-v253.ts").replace('import {hasV254Rules} from "./s15-rotation-v254.ts";\n','').replace('version===S15_V253_ROSTER_VERSION||hasV254Rules(version);','version===S15_V253_ROSTER_VERSION;');assert.equal(a,prior("lib/game/s15-rotation-v253.ts"));


let l=current("lib/game/lobby-systems.ts").replace('import {hasV254Rules,S15_BEATBOXER_PORTRAIT_ID} from "./s15-rotation-v254.ts";\n','').replace('  if(hasV254Rules(rosterVersion)&&definition.cardId===S15_BEATBOXER_PORTRAIT_ID)return {...definition,cost:7};\n','');assert.equal(l,prior("lib/game/lobby-systems.ts"));
let e=current("lib/game/engine.ts").replace('import {hasV254Rules,S15_BEATBOXER_PORTRAIT_ID} from "./s15-rotation-v254.ts";\n','').replace(' if((hasV254Rules(state.contentVersion)&&definition.cardId===S15_BEATBOXER_PORTRAIT_ID)||(hasV253Rules(state.contentVersion)',' if((hasV253Rules(state.contentVersion)').replaceAll('||cardId===S15_BEATBOXER_PORTRAIT_ID','').replaceAll('||d.cardId===S15_BEATBOXER_PORTRAIT_ID','').replaceAll('||definition.cardId===S15_BEATBOXER_PORTRAIT_ID','');assert.equal(e,prior("lib/game/engine.ts"));
const scope=execFileSync("git",["diff","--name-only",parent,"HEAD","--","app","lib","public"],{encoding:"utf8"}).trim().split("\n").filter(Boolean);if(process.argv.includes("--committed"))assert.deepEqual(scope,["lib/game/content.ts","lib/game/engine.ts","lib/game/lobby-systems.ts","lib/game/s15-rotation-v253.ts","lib/game/s15-rotation-v254.ts"]);
console.log("R305_EXACT_BEATBOXER_PRICE_AND_OBSERVATION_ONLY_SCOPE_OK");
