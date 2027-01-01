import assert from "node:assert/strict";
import {gameReducer,type GameState,type BoardMinionInstance} from "../lib/game/engine.ts";
import {S15_V241_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v241.ts";
import {S15_V242_RETIRED_MINION_IDS as IDS} from "../lib/game/s15-rotation-v242.ts";
import {base as priorBase,shopOnly,buy,restore,clean,syntheticOffer,resolve} from "./eternal-retirement-fixtures.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
export {shopOnly,buy,restore,clean,syntheticOffer,resolve,IDS};
export const TEA=IDS[0],HERALD=IDS[1],COIN="tavern-spell-tavern-coin",TEASET="s15-tavern-spell-misplaced-tea-set";
export function base(v:PlayableRosterVersion):GameState{
 const s=priorBase(v,9);s.players[0].tavernTier=6;s.players[0].gold=50;return s;
}
export function hand(s:GameState,id:string):BoardMinionInstance{
 const c=s.players[0].hand.find((x):x is BoardMinionInstance=>x.kind==="minion"&&x.definitionId===id);assert.ok(c);return c;
}
export function play(s:GameState,id:string):GameState{return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:hand(s,id).instanceId});}
export function castCoin(s:GameState){ 
 // Actual ordinary Tavern spell purchase rather than fabricated cast history.
 s.players[0].spellShop=null;s.players[0].additionalSpellShop=[];for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;
 s.spellPool[COIN]=1;s.players[0].gold=50;
 s=gameReducer(s,{type:"REFRESH_SHOP"});const c=s.players[0].spellShop;assert.ok(c?.definitionId===COIN);s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:c.instanceId});const coin=s.players[0].hand.find(x=>x.definitionId===COIN);assert.ok(coin);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:coin.instanceId});assert.equal(s.players[0].lastTavernSpellDefinitionId,COIN);return s;
}
export function oldCopy(id:string):BoardMinionInstance{
 // Actual old native Siren's Song from genuine obtained tier-seven Zarjira.
 let s=base(O);const rod="greater-trinket-bg30-magicitem-993";
 // A controlled zero-stock Zarjira is obtained by the actual native random
 // tier-seven generation effect; do not invent an ordinary inventory claim.
 let source:GameState|undefined;for(let i=1;i<=128&&!source;i++){const q=structuredClone(s);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=resolve(syntheticOffer(q,rod),rod);if(n.players[0].hand.some(x=>x.definitionId==="BG27_514"))source=n;}
 assert.ok(source);s=play(source,"BG27_514");const song=s.players[0].hand.find(x=>x.kind==="spellcraft"&&x.definitionId==="spellcraft-sirens-song");assert.ok(song);s=shopOnly(s,id);s=gameReducer(s,{type:"CAST_SPELLCRAFT",cardInstanceId:song.instanceId,targetInstanceId:s.players[0].shop[0].instanceId});const c=hand(s,id);assert.equal(c.poolCopies,0);return c;
}
