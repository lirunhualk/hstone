/** Controlled native v169 game reducer, not a strength or natural frequency test. */
import assert from 'node:assert/strict';
import {createLobbyGame,gameReducer,scoreMinionForAi} from '../lib/game/engine.ts';
import {getAiStrategyProfile} from '../lib/game/ai.ts';
import {S15_V169_ROSTER_VERSION} from '../lib/game/s15-rotation-v169.ts';
const ID='BG26_802',PARTNER='BG31_809',TOKEN='live-beetle-token';
function fixture(golden,ledger){
  let state;
  for(let i=0;i<200;i++){
    const s=createLobbyGame(1000003+i*7919,undefined,'frostlamp-v2',S15_V169_ROSTER_VERSION);
    if(s.activeTribes.includes('beast')&&s.pool[ID]>0&&s.pool[PARTNER]>0){state=s;break;}
  }
  assert.ok(state);const choice=state.pendingInteraction;assert.equal(choice?.kind,'heroChoice');
  state=gameReducer(state,{type:'RESOLVE_INTERACTION',interactionId:choice.interactionId,optionInstanceId:choice.optionIds[0]});
  function buyPlay(id,count){
    const p=state.players[0];Object.assign(p,{heroPowerId:null,heroPowerCounters:{},trinketIds:[],shop:[],spellShop:null,additionalSpellShop:[],gold:30,tavernTier:6});
    for(const k of Object.keys(state.pool))state.pool[k]=0;for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
    state.pool[id]=count;state=gameReducer(state,{type:'REFRESH_SHOP'});
    assert.equal(state.players[0].shop.length,count);
    for(let i=0;i<count;i++)state=gameReducer(state,{type:'BUY_MINION',shopIndex:0});
    const card=state.players[0].hand.find(c=>c.kind==='minion'&&c.definitionId===id);assert.ok(card);
    state=gameReducer(state,{type:'PLAY_HAND_CARD',cardInstanceId:card.instanceId});
    state.players[0].hand=state.players[0].hand.filter(c=>c.kind!=='tripleReward');
    return state.players[0].board.find(c=>c.definitionId===id);
  }
  buyPlay(ID,golden?3:1);buyPlay(PARTNER,1);
  const p=state.players[0],source=p.board.find(c=>c.definitionId===ID),partner=p.board.find(c=>c.definitionId===PARTNER);
  assert.ok(source&&partner);assert.equal(source.golden,golden);
  Object.assign(source,{attack:1,health:1000,taunt:false,reborn:false});Object.assign(partner,{attack:1,health:1,taunt:true,reborn:false});
  Object.assign(p,{board:[partner,source],beetleAttackBonus:ledger,beetleHealthBonus:0,gold:0,health:1000,armor:0,shop:[],spellShop:null,additionalSpellShop:[],hand:[]});state.round=9;
  const enemy=state.players[1];Object.assign(enemy,{heroPowerId:null,heroPowerCounters:{},trinketIds:[],health:1000,armor:0,gold:0,shop:[],hand:[],spellShop:null,additionalSpellShop:[],frozen:false});
  enemy.board=[{...structuredClone(source),instanceId:'controlled-wall',definitionId:'annihilan-battlemaster',cardId:'annihilan-battlemaster',name:'wall',tribe:'demon',tribes:['demon'],golden:false,poolCopies:0,attack:10,health:1000,taunt:true}];
  for(const dead of state.players.slice(2))Object.assign(dead,{alive:false,health:0,gold:0,board:[],shop:[],hand:[],spellShop:null,additionalSpellShop:[]});
  const before=JSON.stringify(state),scores=[];
  for(let i=1;i<=7;i++){
    const q={...p,id:'player-'+i,isHuman:false};scores.push({seat:q.id,profile:getAiStrategyProfile(q.id).id,owned:scoreMinionForAi(q,source),held:scoreMinionForAi({...q,board:[partner],hand:[source]},source)});
  }
  assert.equal(JSON.stringify(state),before);
  const next=gameReducer(state,{type:'END_TURN'}),battle=next.lastRoundBattles.find(b=>b.playerAId===p.id||b.playerBId===p.id);assert.ok(battle);
  const summon=battle.events.find(e=>e.type==='summon'&&e.targetPlayerId===p.id&&e.minion?.definitionId===TOKEN);assert.ok(summon);
  assert.equal(summon.minion.attack,2+ledger+5,"actual native growth before summon");
  const buff=battle.events.find(e=>e.type==='buff'&&e.actorInstanceId===source.instanceId&&e.targetInstanceId===summon.targetInstanceId);assert.ok(buff);
  const delta=(2+ledger+5)*(golden?2:1);assert.equal(buff.attackDelta,delta);assert.equal(buff.minion.attack,2+ledger+5+delta);
  return {golden,ledger,scores,actual:{summonAttack:summon.minion.attack,delta,finalAttack:buff.minion.attack,subsequentAttacks:battle.events.filter(e=>e.type==='attack'&&e.actorInstanceId===summon.targetInstanceId&&e.index>buff.index).map(e=>e.amount)}};
}
const forms=[];for(const golden of [false,true])for(const ledger of [0,30])forms.push(fixture(golden,ledger));
console.log(JSON.stringify({scope:'Four fixed synthetic native v169 combat fixtures; original seven scorer profiles, ledger changed only on own player. Not a natural seed or counterfactual rank test.',forms},null,2));
