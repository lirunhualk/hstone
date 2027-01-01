import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {Script} from "node:vm";
import ts from "typescript";
import * as engine from "../lib/game/engine.ts";
import * as content from "../lib/game/content.ts";
import * as clientSave from "../lib/game/client-save.ts";
import * as darkmoonPrizes from "../lib/game/darkmoon-prizes.ts";
import * as setup from "../lib/game/setup.ts";
import * as spellcraft from "../lib/game/spellcraft.ts";
import * as trinkets from "../lib/game/trinket-offers.ts";
import * as lobby from "../lib/game/lobby-systems.ts";
import * as tavern from "../lib/game/tavern-spells.ts";
import * as heroPowers from "../lib/game/hero-powers.ts";
import {S15_V150_GENERATED_ONLY_PRINTS} from "../lib/game/s15-rotation-v150.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {fixture,versions,clean} from "../scripts/r286-evolving-save-fixture.mjs";
const source=ts.createSourceFile("GameClient.tsx",readFileSync("app/GameClient.tsx","utf8"),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const validator=source.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==="isGameState");assert.ok(validator);
const declarations=source.statements.filter(s=>s.end<=validator.end&&(ts.isFunctionDeclaration(s)||ts.isVariableStatement(s))).map(s=>s.getText(source)).join("\n");
const compiled=ts.transpileModule(declarations,{compilerOptions:{target:ts.ScriptTarget.ES2022}});
const {gate,spellGate}=new Script(compiled.outputText+"\n({gate:isGameState,spellGate:isSpellcraftSpell});").runInNewContext({...engine,...content,...clientSave,...darkmoonPrizes,...setup,...spellcraft,...trinkets,...lobby,...tavern,...heroPowers,S15_V150_GENERATED_ONLY_PRINTS});
for(const v of versions)for(const golden of [false,true]){
 test("actual six successive strategy tiers, exact cast and whole client validation: "+v+" golden="+golden,()=>{
  for(const {tier,spell,model,after,received} of fixture(v,golden).sequence){
   assert.equal(spellGate(spell),true,"tier "+tier);assert.equal(gate(model),true,"whole before "+tier);assert.equal(gate(after),true,"whole after "+tier);assert.equal(received.length,golden?2:1);
   assert.deepEqual(normalizePersistedGameState(clean(model)),model);assert.deepEqual(normalizePersistedGameState(clean(after)),after);
  }
 });
 test("forged evolving fields and legacy normalization stay strict: "+v+" golden="+golden,()=>{
  const {sequence}=fixture(v,golden);const {model,spell}=sequence[1];const base=sequence[0].spell;
  const legacy=clean(base);delete legacy.rewardTier;assert.equal(spellGate(legacy),true);
  for(const patch of [{rewardTier:0},{rewardTier:7},{rewardTier:2.5},{rewardTier:"2"},{rewardTier:null},{rewardTier:undefined},{description:base.description},{description:spell.description+"伪造"},{name:"伪造"},{cardId:golden?"BG31_920t":"BG31_920_Gt"},{effectMultiplier:golden?1:2},{effectMultiplier:3},{target:"friendly"},{spellFamily:"generated"},{definitionId:"spellcraft-crab-rider"}])assert.equal(spellGate({...spell,...patch}),false,JSON.stringify(patch));
  for(const patch of [{rewardTier:99},{description:base.description},{description:spell.description+"伪造"},{name:"伪造"},{cardId:"forged"},{effectMultiplier:3},{target:"friendly"},{spellFamily:"generated"}]){
   const corrupt=clean(model);Object.assign(corrupt.players[0].hand.find(c=>c.instanceId===spell.instanceId),patch);const n=normalizePersistedGameState(corrupt);assert.equal(gate(n),false,JSON.stringify(patch));
  }
  const old=clean(sequence[0].model);const oldSpell=old.players[0].hand.find(c=>c.instanceId===base.instanceId);oldSpell.rewardTier=99;const normalized=normalizePersistedGameState(old);assert.equal(normalized.players[0].hand.find(c=>c.instanceId===base.instanceId).rewardTier,undefined);assert.equal(gate(normalized),true);
 });
}
test("all other canonical spellcraft static descriptions stay exact",()=>{
 for(const d of spellcraft.SPELLCRAFT_DEFINITIONS.filter(d=>d.id!=="spellcraft-evolving-strategy")){
  const instance={kind:"spellcraft",instanceId:"strict-control",definitionId:d.id,cardId:d.cardId,name:d.name,description:d.description,target:d.target,spellFamily:d.spellFamily??"spellcraft"};
  assert.equal(spellGate(instance),true,d.id);assert.equal(spellGate({...instance,description:d.description+"伪造",rewardTier:2}),false,d.id);
 }
});
