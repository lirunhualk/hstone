/** Offline native order and actual combat receipt; no candidate arm. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getMinionDefinition,LIVE_ROSTER_VERSION} from '../lib/game/content.ts';
import {getHeroPowerDefinition} from '../lib/game/hero-powers.ts';
import {getTrinketDefinition,getSystemEventDefinition} from '../lib/game/lobby-systems.ts';
import {getAiStrategyProfile} from '../lib/game/ai.ts';
import {advanceHeadlessGameWithFinalOrderObservation} from '../lib/game/engine.ts';
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from './benchmark-ai-late-game.ts';
import type {PlayerState,BoardMinionInstance,BattleSummary} from '../lib/game/types.ts';
const spec={blockStart:103600001,blockSize:2000,salt:'r220-v188-taunt-attack-order-v1',candidateCount:2000,selectCount:24};
const sha=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const arg=(key:string)=>{const at=process.argv.indexOf(key);assert.ok(at>=0&&process.argv[at+1]);return process.argv[at+1]};
const position=/adjacent|leftmost|rightmost|flank|neighbor|copyLeft|leftFriendly|rightFriendly|destroyAndResummonLeft|相邻|最左|最右|两侧|两端|左侧|右侧|左边|右边|左右/iu;
const pos=(v:unknown)=>position.test(JSON.stringify(v)??'');
function ordinary(c:BoardMinionInstance):boolean{
  const d=getMinionDefinition(c.definitionId);
  return c.attack>0&&c.health>0&&!c.reborn&&!c.resilient&&!c.stealth&&!c.poisonous&&!c.venomous&&!c.windfury&&!c.cleave&&!c.alwaysAttacksLowestAttack&&
    !c.attachments.length&&!c.learnedDeathrattles?.length&&!c.temporaryCrabDeathrattles&&!c.temporaryGoldenCrabDeathrattles&&!c.crabDeathrattles&&!c.goldenCrabDeathrattles&&
    d.effectSupport!=='partial'&&!d.timewarp&&!d.mission&&!d.deathrattle?.length&&!d.rally?.length&&!d.aura&&!d.startOfCombat?.length&&!d.combatEnchantmentRetention&&
    !d.afterFriendlyAttacks&&!d.afterFriendlySummoned&&!d.selfGrowthOnFriendlySummon&&!d.afterFriendlyDamaged&&!d.afterFriendlyDealsDamage&&!d.afterFriendlyDied&&!d.afterFriendlyCombatDied&&!d.avenge&&!d.afterSelfDamaged?.length&&!d.afterAttackKills&&!d.whenAttackedGrantOtherShield&&!d.whenAttackedGainTavernSpell&&!d.afterFriendlyShieldLostSpellBonus&&!d.extraDeathrattles&&!d.combatTavernSpellExtraCasts&&!d.onFriendlySummonOverflow&&!d.onFriendlySummonOverflowToHighestHealth;
}
const brief=(c:BoardMinionInstance)=>({id:c.instanceId,definitionId:c.definitionId,attack:c.attack,health:c.health,taunt:c.taunt,shield:c.divineShield,ordinary:ordinary(c)});
function observe(player:PlayerState,round:number,priorCleave:boolean,event:string|null){
  const board=player.board,taunts=board.filter(c=>c.taunt),raw=board.map(brief);
  const positional=board.some(c=>pos(getMinionDefinition(c.definitionId))||c.attachments.length||c.learnedDeathrattles?.length)||
    player.nextCombatDoubleLeftmostAttack.length>0||(player.heroPowerId!==null&&pos(getHeroPowerDefinition(player.heroPowerId,LIVE_ROSTER_VERSION)))||
    player.trinketIds.some(id=>pos(getTrinketDefinition(id)))||(event!==null&&pos(getSystemEventDefinition(event)));
  // Preserve first shield breaker and all intervening special bodies. A
  // unique ordinary shielded taunt can advance only across plain unshielded
  // weaker attackers; leave the leftmost position and all visible positional
  // effects untouched. We do NOT use actual opponent information to qualify.
  const source=taunts.length===1?taunts[0]:undefined,index=source?board.indexOf(source):-1;
  const broad=!!source&&index>1&&source.divineShield&&source.attack>=2*board[index-1].attack;
  const destinations=broad?board.slice(1,index):[];
  const strict=broad&&round>=9&&player.tavernTier>=4&&board.length>=5&&!priorCleave&&!positional&&ordinary(source!)&&
    destinations.length>0&&destinations.every(c=>!c.taunt&&!c.divineShield&&ordinary(c)&&source!.attack>=2*c.attack);
  return {round,tier:player.tavernTier,seat:player.id,profile:getAiStrategyProfile(player.id).id,board:raw,priorCleave,positional,broad,strict,index,sourceId:source?.instanceId??null,passed:destinations.map(c=>c.instanceId)};
}
type Observation=ReturnType<typeof observe>;
function receipt(row:Observation,battle:BattleSummary){
  const board=battle.initialBoards[row.seat];assert.deepEqual(board.map(c=>c.instanceId),row.board.map(c=>c.id));
  const attacks=battle.events.filter(e=>e.type==='attack'&&e.actorPlayerId===row.seat);
  const death=battle.events.find(e=>e.type==='death'&&(e.targetInstanceId===row.sourceId||e.actorInstanceId===row.sourceId));
  const sourceAttacks=attacks.filter(e=>e.actorInstanceId===row.sourceId),passedAttacks=attacks.filter(e=>row.passed.includes(e.actorInstanceId??''));
  const beforeDeath=passedAttacks.filter(e=>death!==undefined&&e.index<death.index).map(e=>({index:e.index,id:e.actorInstanceId,amount:e.amount??null}));
  return {...row,firstSourceAttack:sourceAttacks[0]?.index??null,sourceAttackCount:sourceAttacks.length,deathIndex:death?.index??null,beforeDeath,
    strictLost:row.strict&&sourceAttacks.length===0&&death!==undefined&&beforeDeath.length>0,
    opposingCleaveDescriptive:battle.initialBoards[battle.playerAId===row.seat?battle.playerBId:battle.playerAId].some(c=>c.cleave),result:battle.winnerId===null?'tie':battle.winnerId===row.seat?'win':'loss'};
}
const base=resolve(arg('--baseline-dir'));
const selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href);
const ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,spec.selectCount);
const freeze={spec,schedule,version:LIVE_ROSTER_VERSION,pool:aiLateGamePoolIdentity('frostlamp',LIVE_ROSTER_VERSION),gate:{minGames:12,all7Profiles:true,criterion:'strict native opportunity; source died before first attack and actual passed ordinary attacker attacked earlier'},scriptSha:sha(readFileSync(new URL(import.meta.url)).toString()),engineSha:sha(readFileSync(new URL('../lib/game/engine.ts',import.meta.url)).toString()),maxPhases:80};
if(process.argv.includes('--select')){writeFileSync(arg('--manifest'),JSON.stringify(freeze,null,2)+'\n',{flag:'wx'});process.exit(0)}
assert.deepEqual(JSON.parse(readFileSync(arg('--manifest'),'utf8')),freeze);
const ref=await import(pathToFileURL(resolve(base,'lib/game/engine.ts')).href);
const journal=arg('--journal');writeFileSync(journal,'',{flag:'wx'});
for(const seed of schedule){
  let state=createAiLateGameBenchmarkGame('frostlamp',seed,LIVE_ROSTER_VERSION),steps=0;const rows=[];const hashes=[];
  while(state.phase!=='gameOver'&&steps<freeze.maxPhases){
    const before=sha(state),record:Observation[]=[];
    const next=advanceHeadlessGameWithFinalOrderObservation(state,r=>{if(r.round>=9&&r.player.tavernTier>=4&&r.player.board.length>=5)record.push(observe(r.player,r.round,r.priorCleave,state.systemEventId))});
    assert.equal(sha(next),sha(ref.advanceHeadlessGame(state)),`native parity ${seed}/${steps}`);assert.equal(sha(state),before);steps++;hashes.push(sha(next));
    for(const r of record){const battle=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));assert.ok(battle);rows.push(receipt(r,battle))}
    state=next;
  }
  assert.equal(state.phase,'gameOver');appendFileSync(journal,JSON.stringify({seed,steps,hashes,rows})+'\n');console.error(seed,steps,rows.length,rows.filter(r=>r.broad).length,rows.filter(r=>r.strict).length,rows.filter(r=>r.strictLost).length);
}
