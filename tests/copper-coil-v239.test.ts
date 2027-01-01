import assert from "node:assert/strict";
import test from "node:test";
import {ACTIVE_TRINKET_DEFINITIONS,createGame,gameReducer,getTrinketDefinition,gameTransitionWithCopperCoilDiagnostics,type CopperCoilReceipt,type GameState,type GameAction,type BoardMinionInstance} from "../lib/game/engine.ts";
import {minionDefinitionsForSeason,type PlayableRosterVersion} from "../lib/game/content.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {FROSTLAMP_SEASON_ID as F,FROSTLAMP_V1_SEASON_ID as F1} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {S15_V238_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v238.ts";
import {S15_V239_ROSTER_VERSION as N,S15_GREATER_COPPER_COIL_ID as G,S15_GREATER_COPPER_COIL_TEXT,greaterCopperCoilStats} from "../lib/game/s15-rotation-v239.ts";
import {getTrinketAliasKind} from "../lib/game/lobby-systems.ts";
const def=(id:string)=>{const d=ACTIVE_TRINKET_DEFINITIONS.find(t=>t.cardId===id);assert.ok(d);return d;};
const restore=(s:GameState)=>{const n=normalizePersistedGameState(JSON.parse(JSON.stringify(s)));assert.ok(n);return n as GameState;};
function fixture(v:PlayableRosterVersion){
 const s=createGame(1,1000,F,v);assert.ok(s.activeTribes.includes("mech"));
 s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.goldSpentThisTurn=0;p.tavernTier=6;}
 return s;
}
function offer(s:GameState,cardId:string,gold:number,seat=0){const t=def(cardId),p=s.players[seat];s.humanPlayerId=p.id;for(const x of s.players)x.isHuman=x.id===p.id;p.gold=gold;p.goldSpentThisTurn=0;s.pendingInteraction={kind:"trinketChoice",interactionId:"r284-"+cardId,playerId:p.id,sourceInstanceId:"r284-choice",trinketTier:t.tier,optionIds:[t.id]};return {type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:t.id} as const;}
function observed(s:GameState,a:GameAction){const rows:CopperCoilReceipt[]=[],r=gameTransitionWithCopperCoilDiagnostics(s,a,x=>rows.push(x));assert.deepEqual(r.state,gameReducer(s,a));return {s:r.state,rows,accepted:r.accepted};}
function buy(s:GameState,id:string,play=true){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId===id).at(-1);assert.ok(h);return play?gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId}):s;}

test("Greater-only fixed print and cost, all other exact definitions and pools retained",()=>{
 for(const season of [undefined,F1,F]){const old=createGame(1,undefined,season,O),now=createGame(1,undefined,season,N);assert.deepEqual(old.pool,now.pool);assert.deepEqual(old.spellPool,now.spellPool);assert.deepEqual(minionDefinitionsForSeason(season,O),minionDefinitionsForSeason(season,N));restore(old);restore(now);}
 for(const d of ACTIVE_TRINKET_DEFINITIONS){const n=getTrinketDefinition(d.id,N),o=getTrinketDefinition(d.id,O);assert.deepEqual(n,d.cardId===G?{...o,description:S15_GREATER_COPPER_COIL_TEXT}:o);}
 assert.ok(isV170TrinketAvailable(N,G));assert.equal(def(G).tier,"greater");
});
test("true cost3, all eight controlled seats, refusal preserves resources and pools",()=>{
 for(const v of [N,O] as const)for(let seat=0;seat<8;seat++){const s=fixture(v),a=offer(s,G,3,seat),pool={...s.pool},spells={...s.spellPool},r=observed(s,a),p=r.s.players[seat];assert.ok(p.trinketIds.includes(def(G).id));assert.equal(p.gold,0);assert.equal(p.goldSpentThisTurn,3);assert.deepEqual(r.rows,[{kind:"acquire",seat:p.id,profile:r.rows[0]?.profile,round:s.round,id:def(G).id,cardId:G,source:"paid",cost:3,goldBefore:3,goldAfter:0,goldSpentDelta:3}]);assert.deepEqual(r.s.pool,pool);assert.deepEqual(r.s.spellPool,spells);restore(r.s);}
 for(const v of [N,O] as const){const s=fixture(v),r=observed(s,offer(s,G,2));assert.ok(!r.s.players[0].trinketIds.includes(def(G).id));assert.equal(r.s.players[0].gold,2);assert.equal(r.s.players[0].goldSpentThisTurn,0);assert.deepEqual(r.rows,[]);}
});
test("real bought normal and triple-golden magnetic sources, two sequential successful fusions, invalid target and exact independent copy counters",()=>{
 for(const v of [N,O] as const)for(const copy of [false,true]){
 let s=buy(fixture(v),"BG29_611");
 s=buy(s,"BG26_146",false);s=buy(s,"BG26_146",false);s=buy(s,"BG26_146",false);
 s=buy(s,"BG26_146",false);
 if(copy)s=observed(s,offer(s,"BG30_MagicItem_888",50)).s;
 s=restore(observed(s,offer(s,G,50)).s);
 const ids=s.players[0].trinketIds.filter(id=>getTrinketDefinition(id,v).cardId===G);
 assert.equal(ids.length,copy?2:1);if(copy)assert.ok(ids.some(id=>getTrinketAliasKind(id)==="souvenirCopy"));
 const sources=s.players[0].hand.filter((c):c is BoardMinionInstance=>c.kind==="minion"&&c.definitionId==="BG26_146");assert.equal(sources.length,2);assert.equal(sources.filter(c=>c.golden).length,1);
 const target=s.players[0].board[0].instanceId,stats=greaterCopperCoilStats(v);
 for(const [i,source] of sources.entries()){
 const fail=observed(s,{type:"MAGNETIZE_MINION",cardInstanceId:source.instanceId,targetInstanceId:"missing"});
 assert.equal(fail.accepted,false);assert.deepEqual(fail.s,s);assert.deepEqual(fail.rows,[]);
 const before=s.players[0].board[0],r=observed(s,{type:"MAGNETIZE_MINION",cardInstanceId:source.instanceId,targetInstanceId:target}),after=r.s.players[0].board[0];
 assert.equal(r.accepted,true);assert.equal(r.rows.length,ids.length);
 for(const row of r.rows){assert.ok(row.kind==="magnetize");assert.equal(row.counterBefore,i);assert.equal(row.counterAfter,i+1);assert.equal(row.sourceId,source.instanceId);assert.equal(row.targetId,target);assert.equal(row.attackAfter-row.attackBefore,stats.attack*(i+1));assert.equal(row.healthAfter-row.healthBefore,stats.health*(i+1));}
 assert.equal(after.attack-before.attack,source.attack+stats.attack*(i+1)*ids.length);
 assert.equal(after.health-before.health,source.health+stats.health*(i+1)*ids.length);
 assert.ok(!r.s.players[0].hand.some(c=>c.instanceId===source.instanceId));
 assert.ok(ids.every(id=>r.s.players[0].trinketCounters[id]===i+1));s=restore(r.s);
 }
 }
});
