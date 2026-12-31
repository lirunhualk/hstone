/** Historical Aranna and R251 original proofs are run on their exact frozen source checkouts. Current presentation-only scope is strict inverse bytes. */
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
const parent="9cd4dbcc152fbad1a3b0bd9a6bdf7ddb73855e1f",old=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024}),now=f=>readFileSync(f,"utf8");
const app="app/GameClient.tsx",powers="lib/game/hero-powers.ts",before="{humanHeroPower?.effect === \"attacksForFirstFreeBuy\" && humanHeroPowerProgress",after="{(humanHeroPower?.effect === \"attacksForFirstFreeBuy\" ||\n                humanHeroPower?.effect === \"attacksForTriple\") && humanHeroPowerProgress";
assert.equal(old(app).split(before).length,2);assert.equal(now(app),old(app).replace(before,after));
const first="description: \"在15个友方随从攻击后，获取一份三连奖励。 （还剩15个！）\",",second="description: \"在15个友方随从攻击后，获取一份三连奖励。\",",branch="    case \"attacksForTriple\": {\n      const remaining = safeCounter(counters, HERO_POWER_COUNTER_KEYS.luoAttacks);\n      if (safeCounter(counters, HERO_POWER_COUNTER_KEYS.luoGranted) > 0) return \"三连奖励已结算\";\n      return remaining > 0 ? `剩${remaining}次友方攻击` : \"三连奖励待结算\";\n    }\n";
const changed=now(powers);assert.equal(changed.split(branch).length,2);assert.equal(changed.split(second).length,2);assert.equal(changed.replace(branch,"").replace(second,first),old(powers));
for(const f of ["lib/game/engine.ts","lib/game/ai.ts","lib/game/save.ts","lib/game/content.ts"])assert.equal(now(f),old(f),f);
console.log("R257_LOH_PRESENTATION_ONLY_EXACT_INVERSE_OK");
