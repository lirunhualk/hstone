import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const parent="1982ae8d7054b5212f8e1bf51e3820317bb86843",p="docs/ai-experiments/r303/";
const prior=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024});
const current=f=>readFileSync(f,"utf8"),sha=x=>createHash("sha256").update(x).digest("hex");
for(const f of ["app/GameClient.tsx","lib/game/ai.ts","lib/game/ai-composition.ts","lib/game/save.ts","lib/game/hero-powers.ts","lib/game/tavern-spells.ts","lib/game/client-save-storage.ts","lib/game/timewarp.ts"])assert.equal(current(f),prior(f),f);
const proto=JSON.parse(current(p+"protocol.json"));assert.equal(proto.parent,parent);for(const [f,h] of Object.entries(proto.files))assert.equal(sha(readFileSync(f)),h,f);
let c=current("lib/game/content.ts").replace('import {S15_V252_ROSTER_VERSION} from "./s15-rotation-v252.ts";\nexport {S15_V252_ROSTER_VERSION} from "./s15-rotation-v252.ts";\n','').replace('LIVE_ROSTER_VERSION = S15_V252_ROSTER_VERSION','LIVE_ROSTER_VERSION = S15_V251_ROSTER_VERSION').replace('export type PlayableRosterVersion = typeof S15_V252_ROSTER_VERSION | typeof S15_V251_ROSTER_VERSION','export type PlayableRosterVersion = typeof S15_V251_ROSTER_VERSION').replace('  if (value === S15_V252_ROSTER_VERSION) return "S15渐进卡池 v252";\n','');assert.equal(c,prior("lib/game/content.ts"));
let a=current("lib/game/s15-rotation-v251.ts").replace('import {hasV252Rules} from "./s15-rotation-v252.ts";\n','').replace('version===S15_V251_ROSTER_VERSION||hasV252Rules(version);','version===S15_V251_ROSTER_VERSION;');assert.equal(a,prior("lib/game/s15-rotation-v251.ts"));


let l=current("lib/game/lobby-systems.ts").replace('import {hasV252Rules,isPastryMonsterPrice,pastryMonsterPrice} from "./s15-rotation-v252.ts";\n','').replace('  if(hasV252Rules(rosterVersion)&&isPastryMonsterPrice(definition.cardId))return {...definition,cost:pastryMonsterPrice(definition.cardId)};\n','');assert.equal(l,prior("lib/game/lobby-systems.ts"));
let e=current("lib/game/engine.ts").replace('import {hasV252Rules,isPastryMonsterPrice} from "./s15-rotation-v252.ts";\n','').replace(' if((hasV252Rules(state.contentVersion)&&isPastryMonsterPrice(definition.cardId))||(hasV251Rules(state.contentVersion)',' if((hasV251Rules(state.contentVersion)').replaceAll('||isPastryMonsterPrice(cardId)','').replaceAll('||isPastryMonsterPrice(d.cardId)','').replaceAll('||isPastryMonsterPrice(definition.cardId)','');assert.equal(e,prior("lib/game/engine.ts"));
const scope=execFileSync("git",["diff","--name-only",parent,"HEAD","--","app","lib","public"],{encoding:"utf8"}).trim().split("\n").filter(Boolean);if(process.argv.includes("--committed"))assert.deepEqual(scope,["lib/game/content.ts","lib/game/engine.ts","lib/game/lobby-systems.ts","lib/game/s15-rotation-v251.ts","lib/game/s15-rotation-v252.ts"]);
console.log("R303_EXACT_PASTRY_MONSTER_PRICE_AND_OBSERVATION_ONLY_SCOPE_OK");
