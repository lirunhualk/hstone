import assert from "node:assert/strict";
import {gameReducer,type GameState} from "../lib/game/engine.ts";
import type {PlayableRosterVersion} from "../lib/game/content.ts";
import {fixture,offerCandidate,returnShop,restore,resolve,syntheticOffer,H} from "./bait-anklet-price-fixtures.ts";
import {buy} from "./lesser-coil-retirement-fixtures.ts";
export {restore,resolve,H};
export const K="greater-trinket-bg32-magicitem-200",S="lesser-trinket-bg30-magicitem-888",D="s15-BG36_763",U="BG24_715";
export function kibbleOffer(v:PlayableRosterVersion,slot=4,mixed=false,copy=false):GameState{
 if(!mixed&&!copy)return offerCandidate(v,"anklet",slot);
 let s=fixture(v,8);const p=s.players[0];p.gold=50;
 if(mixed){returnShop(s,p);s=buy(s,D);returnShop(s,s.players[0]);s=buy(s,U);returnShop(s,s.players[0]);}
 if(copy)s=restore(resolve(syntheticOffer(s,S),S));
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");s.rngState=Math.imul(slot,0x9e3779b1)>>>0;s=gameReducer(s,{type:"CONTINUE"});s.players[0].gold=20;return restore(s);
}
export function durableCombatSetup(s:GameState):GameState{
 const p=s.players[0],e=s.players[1];for(const m of p.board){m.attack=1;m.health=200;m.taunt=false;}
 for(const m of p.hand)if(m.kind==="minion"&&m.definitionId===H){m.attack=1;m.health=200;m.taunt=false;}
 e.board[0].attack=0;e.board[0].health=30;return restore(s);
}
