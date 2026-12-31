/** Historical exact parent R251/R256/R257 proofs stay unchanged. Current Gallywix presentation-only scope is strict inverse bytes. */
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
const parent="8e85fdd231d2849c3ba0b033e4ae05a05a4056cf",old=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024}),now=f=>readFileSync(f,"utf8");
const app="app/GameClient.tsx",powers="lib/game/hero-powers.ts",before="humanHeroPower?.effect === \"attacksForTriple\") && humanHeroPowerProgress",after="humanHeroPower?.effect === \"attacksForTriple\" ||\n                humanHeroPower?.effect === \"goldAfterSellNextTurn\") && humanHeroPowerProgress";
assert.equal(old(app).split(before).length,2);assert.equal(now(app),old(app).replace(before,after));
const first="description: \"在你出售一个随从后，下回合获得1枚铸币。0在你出售一个随从后，下回合获得1枚铸币。（已储存0枚）\",",second="description: \"在你出售一个随从后，下回合获得1枚铸币。\",",priorProgress="return `下回合已储存${safeCounter(counters, HERO_POWER_COUNTER_KEYS.smartSavingsGold)}枚铸币`;",newProgress="return `下轮储存${safeCounter(counters, HERO_POWER_COUNTER_KEYS.smartSavingsGold)}金`;";
const changed=now(powers);assert.equal(changed.split(second).length,2);assert.equal(changed.split(newProgress).length,2);assert.equal(changed.replace(second,first).replace(newProgress,priorProgress),old(powers));
for(const f of ["lib/game/engine.ts","lib/game/ai.ts","lib/game/save.ts","lib/game/content.ts"])assert.equal(now(f),old(f),f);
console.log("R258_GALLYWIX_PRESENTATION_ONLY_EXACT_INVERSE_OK");
