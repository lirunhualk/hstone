import assert from "node:assert/strict";
import {gameReducer,type GameState} from "../lib/game/engine.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {offerCandidate,returnShop} from "./bait-anklet-price-fixtures.ts";
import {fixture,restore,resolve,syntheticOffer,buy} from "./lesser-coil-retirement-fixtures.ts";
export {restore,resolve,syntheticOffer,returnShop,buy};
export const Y="lesser-trinket-bg30-magicitem-994",M="greater-trinket-bg32-magicitem-172",B="BG31_176",S="lesser-trinket-bg30-magicitem-888";
export function pastryMonsterFixture(v:PlayableRosterVersion,kind:"pastry"|"monster",slot=kind==="pastry"?18:2,copy=false):GameState{
 if(kind==="pastry"){assert.ok(!copy);return offerCandidate(v,"bait",slot);}
 let s=fixture(v,8);if(copy)s=restore(resolve(syntheticOffer(s,S),S));
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;s.players[0].goldSpentThisTurn=0;return restore(s);
}
