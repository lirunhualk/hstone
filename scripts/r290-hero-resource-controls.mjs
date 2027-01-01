import assert from 'node:assert/strict';
import {createLobbyGame,gameReducer,inspectR290GeorgeStop,advanceHeadlessGameWithHeroResourceDiagnostics,advanceHeadlessGame,createHeadlessLobbyGame} from '../lib/game/engine.ts';
import {LIVE_ROSTER_VERSION as V} from '../lib/game/content.ts';
import {FROSTLAMP_SEASON_ID as F} from '../lib/game/frostlamp-season.ts';
import {buy} from './lesser-coil-retirement-fixtures.ts';
let s;
for(let i=1;i<=500;i++){const g=createLobbyGame(i,1000,F,V),q=g.pendingInteraction;if(q.optionIds.includes('hero-tb-15')){s=gameReducer(g,{type:'RESOLVE_INTERACTION',interactionId:q.interactionId,optionInstanceId:'hero-tb-15'});console.log('control hero seed',i);break;}}
assert.ok(s);s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;s.round=9;
const h=()=>s.players[0];h().tavernTier=6;h().gold=100;h().board=[];h().hand=[];h().shop=[];h().heroPowerActiveThisTurn=false;h().trinketIds=[];
const ids=Object.keys(s.pool).filter(x=>s.pool[x]>0).slice(0,7);for(const id of ids){h().shop=[];s=buy(s,id);}
console.log('board',h().board.map(m=>[m.definitionId,m.attack,m.health,m.divineShield]),'power',h().heroPowerId);assert.equal(h().board.length,7);h().gold=2;const stop={profile:'balanced',round:9,tier:6,gold:2,handSize:h().hand.length,boardSize:7,boardStats:0,frozen:false,actions:12,refreshes:1,stopReason:'budget',heldMinions:0,heldSpells:0,refreshCost:1,refreshCurrency:'gold',freeRefreshAvailable:false,lowGoldSpellWindow:false,costlessSpellWindow:null};
const before=JSON.stringify(s),d=inspectR290GeorgeStop(s,h(),stop);console.log(JSON.stringify(d));assert.equal(JSON.stringify(s),before);assert.ok(d.options.some(x=>x.strict));
assert.equal(inspectR290GeorgeStop(s,h(),{...stop,stopReason:'refresh-limit'}).reason,'nonOrdinaryStop');h().heroPowerActiveThisTurn=true;assert.equal(inspectR290GeorgeStop(s,h(),stop).reason,'alreadyUsed');h().heroPowerActiveThisTurn=false;h().gold=0;assert.equal(inspectR290GeorgeStop(s,h(),stop).reason,'notAffordablePositive');h().gold=2;for(const m of h().board){m.divineShield=true;m.temporaryDivineShield=false;}assert.ok(!inspectR290GeorgeStop(s,h(),stop).options.some(x=>x.strict));
let g=createHeadlessLobbyGame(1,undefined,F,V);g.round=9;const rows=[],input=JSON.stringify(g),next=advanceHeadlessGameWithHeroResourceDiagnostics(g,x=>rows.push(x));assert.deepEqual(next,advanceHeadlessGame(g));assert.equal(JSON.stringify(g),input);console.log('control parity',rows.length);
