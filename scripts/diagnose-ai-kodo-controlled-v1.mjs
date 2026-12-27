// Controlled diagnostic: prior native buy/three-copy/play/END_TURN fixtures,
// same source with/out a real non-Beast six-summon deathrattle partner.
// The detached scores do not alter combat or the strategy. No natural seed
// is consumed by these fixed artificial states. Do not treat as rank evidence.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {scoreMinionForAi} from '../lib/game/engine.ts';
import {getAiStrategyProfile} from '../lib/game/ai.ts';
import {S15_KODO_ID} from '../lib/game/s15-rotation-v169.ts';
const forms=[];
for(const golden of [false,true]){
  const data=JSON.parse(execFileSync(process.execPath,['--experimental-strip-types','scripts/kodo-v169-browser-fixture.mjs',...(golden?['--golden']:[])],{encoding:'utf8',maxBuffer:8*1024*1024}));
  const human=data.game.players[0],kodo=human.board.find(c=>c.definitionId===S15_KODO_ID),summoner=human.board.find(c=>c.definitionId==='BG30_125');
  assert.equal(kodo.golden,golden);assert.equal(summoner.golden,true);
  assert.equal(data.receipts.length,3);
  assert.deepEqual(data.receipts,Array.from({length:3},()=>[21*(golden?3:2),50*(golden?3:2)]));
  const beforeHash=JSON.stringify(data.game),scores=[];
  for(let i=1;i<=7;i++){
    const player={...human,id:`player-${i}`,isHuman:false};
    scores.push({seat:player.id,profile:getAiStrategyProfile(player.id).id,
      ownedWithoutPartner:scoreMinionForAi({...player,board:[kodo]},kodo),
      ownedWithPartner:scoreMinionForAi({...player,board:[kodo,summoner]},kodo),
      heldWithoutPartner:scoreMinionForAi({...player,board:[],hand:[kodo]},kodo),
      heldWithPartner:scoreMinionForAi({...player,board:[summoner],hand:[kodo]},kodo)});
  }
  assert.equal(JSON.stringify(data.game),beforeHash);
  forms.push({golden,sourceStats:[kodo.attack,kodo.health],partner:summoner.definitionId,partnerGolden:summoner.golden,actualReceipts:data.receipts,scores});
}
console.log(JSON.stringify({forms,scope:'Native score on matched visible board vs fixed actual combat receipt. No causal rank or natural frequency claim.'},null,2));
