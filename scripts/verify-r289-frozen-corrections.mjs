import assert from "node:assert/strict";
import {stripTypeScriptTypes} from "node:module";
import {readFileSync as rf} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
const p="docs/card-pool-research/2027-01-02-v242-late-spell-retirement";
const protocol=JSON.parse(rf(p+"-protocol.json","utf8"));
const replacements={"tests/late-spell-retirement-v242.test.ts":p+"-original-control.ts.txt","scripts/verify-v242-late-spell-retirement-browser.mjs":p+"-original-browser.mjs.txt"};
for(const [name,want] of Object.entries(protocol.sourceSha256)){assert.equal(createHash("sha256").update(rf(replacements[name]??name)).digest("hex"),want,name);}
const a=rf(p+"-original-control.ts.txt","utf8"),b=rf("tests/late-spell-retirement-v242.test.ts","utf8");
assert.equal(b.replace("IDS,TEA,COIN","IDS,TEA,HERALD,COIN").replace("[O,N] as const","[O,N]"),a);
assert.equal(stripTypeScriptTypes(b,{mode:"transform"}),stripTypeScriptTypes(a.replace("IDS,TEA,HERALD,COIN","IDS,TEA,COIN"),{mode:"transform"}));
const x=rf(p+"-original-browser.mjs.txt","utf8"),y=rf("scripts/verify-v242-late-spell-retirement-browser.mjs","utf8");
const post='if(v===O&&kind===HERALD){m=castCoin(m);const stock={...m.pool};for(const c of m.players[0].shop){assert.ok(Object.hasOwn(m.pool,c.definitionId)&&c.poolCopies>0);m.pool[c.definitionId]+=c.poolCopies;stock[c.definitionId]+=c.poolCopies;}assert.deepEqual(m.pool,stock);m.players[0].shop=[];}';
assert.equal(y.replace(post,"if(v===O&&kind===HERALD)m=castCoin(m);"),x);
let ai=rf("tests/ai-late-game.test.ts","utf8");const imp='import {S15_V241_ROSTER_VERSION} from "../lib/game/s15-rotation-v241.ts";\n';assert.ok(ai.startsWith(imp));ai=ai.slice(imp.length);const start=ai.indexOf('test("actual AI manual refresh pulses'),end=ai.indexOf('test("resource-spell diagnostics',start);assert.ok(start>=0&&end>start);
const section=ai.slice(start,end);assert.equal(section.split("S15_V241_ROSTER_VERSION").length,4);ai=ai.slice(0,start)+section.replaceAll("S15_V241_ROSTER_VERSION","LIVE_ROSTER_VERSION")+ai.slice(end);
assert.equal(ai,execFileSync("git",["show",protocol.parent+":tests/ai-late-game.test.ts"],{encoding:"utf8",maxBuffer:8*1024*1024}));
console.log("R289_ORIGINAL_FROZEN_SOURCE_VERIFIED R289_EXACT_TYPE_BROWSER_FIXTURE_OLD_VERSION_INVERSE_OK");
