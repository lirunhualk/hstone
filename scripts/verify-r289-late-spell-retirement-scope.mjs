import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
const parent="997bcea2fcdf9eb93674a254ccd1f9cc1c911566";
const prior=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024});
const current=f=>readFileSync(f,"utf8");
function inverse(text,now,old){assert.equal(text.split(now).length,2,now);return text.replace(now,old);}
let engine=current("lib/game/engine.ts");
engine=inverse(engine,'import {hasV242Rules,isV242RetiredMinion} from "./s15-rotation-v242.ts";\n','');
engine=inverse(engine,'if (!(hasV242Rules(state.contentVersion)&&isV242RetiredMinion(definitionId)) &&\n      !(hasV241Rules(state.contentVersion)','if (!(hasV241Rules(state.contentVersion)');
assert.equal(engine,prior("lib/game/engine.ts"));
let save=current("lib/game/save.ts");
save=inverse(save,'import {hasV242Rules,isV242RetiredMinion} from "./s15-rotation-v242.ts";\n','');
save=inverse(save,'  if(hasV242Rules(value.contentVersion)&&hasRetiredMinionPoolOwnership(value,isV242RetiredMinion))return false;\n','');
assert.equal(save,prior("lib/game/save.ts"));
for(const f of ["app/GameClient.tsx","lib/game/ai.ts","lib/game/hero-powers.ts","lib/game/tavern-spells.ts","lib/game/client-save-storage.ts","lib/game/lobby-systems.ts"])assert.equal(current(f),prior(f));
console.log("R289_EXACT_ENGINE_SAVE_INVERSE_AND_CLIENT_POLICY_PARITY_OK");
