/** Prove only the Aranna passive status and its rendered row change game code.
 * The original R251 whole-file AST check remains run in the exact parent. */
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
const parent="e7c239df4fefc986893c57bc78ae9c8e71cbd8dc",old=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024}),now=f=>readFileSync(f,"utf8");
const app="app/GameClient.tsx",powers="lib/game/hero-powers.ts";
const before="            <span className=\"hero-power-description\">\n              {humanHeroPowerStatus ??\n                (game.lobbySystemsEnabled\n                  ? \"等待选择英雄\"\n                  : \"旧存档沿用中立英雄\")}\n            </span>",after="            <span className=\"hero-power-description\">\n              {humanHeroPower?.effect === \"attacksForFirstFreeBuy\" && humanHeroPowerProgress\n                ? humanHeroPowerProgress\n                : humanHeroPowerStatus ??\n                  (game.lobbySystemsEnabled\n                    ? \"等待选择英雄\"\n                    : \"旧存档沿用中立英雄\")}\n            </span>";
const base=old(app),i=base.lastIndexOf(before);assert.ok(i>=0);assert.equal(base.split(before).length,3);assert.equal(now(app),base.slice(0,i)+after+base.slice(i+before.length));
const first="description: \"在14个友方随从攻击后，每回合你购买的第一个随从免费。（还剩14个！）\",",second="description: \"在14个友方随从攻击后，每回合你购买的第一个随从免费。\",",branch="    case \"attacksForFirstFreeBuy\": {\n      const remaining = safeCounter(counters, HERO_POWER_COUNTER_KEYS.arannaAttacks);\n      if (remaining > 0) return `剩${remaining}次友方攻击`;\n      return safeCounter(counters, HERO_POWER_COUNTER_KEYS.arannaFreeBuyUsed) > 0\n        ? \"本轮免费已用\"\n        : \"本轮首买免费\";\n    }\n";
const changed=now(powers);assert.equal(changed.split(branch).length,2);assert.equal(changed.split(second).length,2);assert.equal(changed.replace(branch,"").replace(second,first),old(powers));
for(const f of ["lib/game/engine.ts","lib/game/ai.ts","lib/game/save.ts","lib/game/content.ts"])assert.equal(now(f),old(f),f);
console.log("R256_PRESENTATION_ONLY_EXACT_INVERSE_OK");
