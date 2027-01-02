import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const parent="ac1eca6255f5c0b14942c10c56b1e9e7071d6083",p="docs/ai-experiments/r302/";
const prior=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024});
const current=f=>readFileSync(f,"utf8"),sha=x=>createHash("sha256").update(x).digest("hex");
for(const f of ["app/GameClient.tsx","lib/game/ai.ts","lib/game/ai-composition.ts","lib/game/save.ts","lib/game/hero-powers.ts","lib/game/tavern-spells.ts","lib/game/client-save-storage.ts","lib/game/timewarp.ts"])assert.equal(current(f),prior(f),f);
const proto=JSON.parse(current(p+"protocol.json"));assert.equal(proto.parent,parent);for(const [f,h] of Object.entries(proto.files))assert.equal(sha(readFileSync(f)),h,f);
let c=current("lib/game/content.ts").replace('import {S15_V251_ROSTER_VERSION} from "./s15-rotation-v251.ts";\nexport {S15_V251_ROSTER_VERSION} from "./s15-rotation-v251.ts";\n','').replace('LIVE_ROSTER_VERSION = S15_V251_ROSTER_VERSION','LIVE_ROSTER_VERSION = S15_V250_ROSTER_VERSION').replace('export type PlayableRosterVersion = typeof S15_V251_ROSTER_VERSION | typeof S15_V250_ROSTER_VERSION','export type PlayableRosterVersion = typeof S15_V250_ROSTER_VERSION').replace('  if (value === S15_V251_ROSTER_VERSION) return "S15渐进卡池 v251";\n','');assert.equal(c,prior("lib/game/content.ts"));
let a=current("lib/game/s15-rotation-v250.ts").replace('import {hasV251Rules} from "./s15-rotation-v251.ts";\n','').replace('version===S15_V250_ROSTER_VERSION||hasV251Rules(version);','version===S15_V250_ROSTER_VERSION;');assert.equal(a,prior("lib/game/s15-rotation-v250.ts"));

let l=current("lib/game/lobby-systems.ts").replace('import {hasV251Rules,isEyePrice,eyePrice} from "./s15-rotation-v251.ts";\n','').replace('  if(hasV251Rules(rosterVersion)&&isEyePrice(definition.cardId))return {...definition,cost:eyePrice()};\n','');assert.equal(l,prior("lib/game/lobby-systems.ts"));
let e=current("lib/game/engine.ts").replace('import {hasV251Rules,isEyePrice} from "./s15-rotation-v251.ts";\n','').replace(' if((hasV251Rules(state.contentVersion)&&isEyePrice(definition.cardId))||(hasV250Rules(state.contentVersion)',' if((hasV250Rules(state.contentVersion)').replaceAll('||isEyePrice(cardId)','').replaceAll('||isEyePrice(d.cardId)','').replaceAll('||isEyePrice(definition.cardId)','');assert.equal(e,prior("lib/game/engine.ts"));
const scope=execFileSync("git",["diff","--name-only",parent,"HEAD","--","app","lib","public"],{encoding:"utf8"}).trim().split("\n").filter(Boolean);if(process.argv.includes("--committed"))assert.deepEqual(scope,["lib/game/content.ts","lib/game/engine.ts","lib/game/lobby-systems.ts","lib/game/s15-rotation-v250.ts","lib/game/s15-rotation-v251.ts"]);
console.log("R302_EXACT_EYE_PRICE_AND_OBSERVATION_ONLY_SCOPE_OK");
