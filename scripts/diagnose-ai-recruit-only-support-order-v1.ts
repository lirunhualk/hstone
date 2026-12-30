/** R221 native final-order observation only; no policy arm. A recruit-only
 * pure growth source is different from a combat support or a taunt. */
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
import type {PlayerState,BoardMinionInstance,BattleSummary,MagneticAttachment,MinionDefinition} from '../lib/game/types.ts';
const spec={blockStart:103620001,blockSize:2000,salt:'r221-v189-recruit-only-support-order-v1',candidateCount:2000,selectCount:24};
const sha=(v:unknown)=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const arg=(key:string)=>{const at=process.argv.indexOf(key);assert.ok(at>=0&&process.argv[at+1]);return process.argv[at+1]};
const position=/adjacent|leftmost|rightmost|flank|neighbor|copyLeft|leftFriendly|rightFriendly|destroyAndResummonLeft|相邻|最左|最右|两侧|两端|左侧|右侧|左边|右边|左右/iu;
const pos=(v:unknown)=>position.test(JSON.stringify(v)??'');
// Allowlist purely representational keys, not a partial blacklist of combat
// triggers. The only permitted source ability is afterFriendlyPlayed, which
// has a recruit-only native implementation. No end-of-turn/mission or
// combat Battlecry-sensitive Brann is included. Current ordinary registry
// positive supply contains BGS_004 (Wrath Weaver); legacy same card identity
// is separately recognized by its definition, never by guessed name.
const identityKeys=new Set(['id','cardId','goldenCardId','name','tier','tribe','tribes','associatedTribes','effectSupport','printedMechanics','legendary','attack','health','description','goldenDescription','printedPurchaseCost','alwaysGolden','taunt','divineShield','reborn','stealth','resilient','poisonous','venomous','windfury','cleave','alwaysAttacksLowestAttack','sellValue','goldenSellValue','collectible','canTriple','magnetic']);
function pure(d:MinionDefinition,support:boolean){
 if(d.effectSupport==='partial'||d.magnetic||d.taunt||d.reborn||d.stealth||d.resilient||d.poisonous||d.venomous||d.windfury||d.cleave||d.alwaysAttacksLowestAttack)return false;
 if(support!==!!d.afterFriendlyPlayed)return false;
 return Object.entries(d).every(([k,v])=>identityKeys.has(k)||v===undefined||v===false||v===null||(support&&k==='afterFriendlyPlayed'));
}
function clean(c:BoardMinionInstance,support:boolean){
 return c.attack>0&&c.health>0&&!c.taunt&&!c.reborn&&!c.stealth&&!c.resilient&&!c.poisonous&&!c.venomous&&!c.windfury&&!c.cleave&&!c.alwaysAttacksLowestAttack&&
  !c.attachments.length&&!c.learnedDeathrattles?.length&&!c.temporaryCrabDeathrattles&&!c.temporaryGoldenCrabDeathrattles&&!c.crabDeathrattles&&!c.goldenCrabDeathrattles&&pure(getMinionDefinition(c.definitionId),support);
}
function attachmentPos(a:MagneticAttachment):boolean{return pos(getMinionDefinition(a.definitionId))||a.attachments.some(attachmentPos);}
function boardPos(c:BoardMinionInstance):boolean{return pos(getMinionDefinition(c.definitionId))||c.attachments.some(attachmentPos)||c.learnedDeathrattles?.some(r=>pos(getMinionDefinition(r.definitionId)))===true;}
const brief=(c:BoardMinionInstance)=>({id:c.instanceId,definitionId:c.definitionId,attack:c.attack,health:c.health,taunt:c.taunt,shield:c.divineShield,
  printedRecruitSource:!!getMinionDefinition(c.definitionId).afterFriendlyPlayed,source:clean(c,true),ordinary:clean(c,false)});
function observe(player:PlayerState,round:number,priorCleave:boolean,event:string|null){
 const board=player.board,raw=board.map(brief);
 const positional=board.some(boardPos)||player.nextCombatDoubleLeftmostAttack.length>0||
  (player.heroPowerId!==null&&pos(getHeroPowerDefinition(player.heroPowerId,LIVE_ROSTER_VERSION)))||player.trinketIds.some(id=>pos(getTrinketDefinition(id)))||(event!==null&&pos(getSystemEventDefinition(event)));
 const broad:number[]=[],strict:number[]=[];
 for(let i=2;i<board.length;i++){
  const left=board[i-1],right=board[i];if(!raw[i].printedRecruitSource||left.taunt||right.taunt||left.attack<=0||right.attack<2*left.attack)continue;
  broad.push(i);if(priorCleave||positional||board[i-2]?.taunt||board[i+1]?.taunt||!raw[i].source||!raw[i-1].ordinary||
    (left.divineShield&&!right.divineShield)||(!right.divineShield&&right.health<left.health))continue;
  strict.push(i); // candidate, if ever frozen separately, may change at most first qualifying adjacent pair.
 }
 return {round,tier:player.tavernTier,seat:player.id,profile:getAiStrategyProfile(player.id).id,board:raw,priorCleave,positional,broad,strict};
}
type Observation=ReturnType<typeof observe>;
function receipt(row:Observation,battle:BattleSummary){
 assert.deepEqual(battle.initialBoards[row.seat].map(c=>c.instanceId),row.board.map(c=>c.id));
 const attack=battle.events.filter(e=>e.type==='attack'&&e.actorPlayerId===row.seat);
 const windows=row.broad.map(i=>{
   const source=row.board[i],delayed=row.board[i-1],sourceAttacks=attack.filter(e=>e.actorInstanceId===source.id),leftAttacks=attack.filter(e=>e.actorInstanceId===delayed.id);
   const death=battle.events.find(e=>e.type==='death'&&(e.targetInstanceId===source.id||e.actorInstanceId===source.id));
   const beforeDeath=leftAttacks.filter(e=>death!==undefined&&e.index<death.index).map(e=>e.index);
   const strict=row.strict.includes(i);
   return {i,sourceId:source.id,delayedId:delayed.id,sourceAttackCount:sourceAttacks.length,firstSourceAttack:sourceAttacks[0]?.index??null,
      leftAttackCount:leftAttacks.length,firstLeftAttack:leftAttacks[0]?.index??null,deathIndex:death?.index??null,beforeDeath,
      strict,lost:sourceAttacks.length===0&&death!==undefined&&beforeDeath.length>0};
 });
 return {...row,windows,result:battle.winnerId===null?'tie':battle.winnerId===row.seat?'win':'loss'};
}
const base=resolve(arg('--baseline-dir')),selector=await import(pathToFileURL(resolve(base,'scripts/select-balanced-tribe-seeds.ts')).href),ledger=await import(pathToFileURL(resolve(base,'scripts/ai-seed-ledger.ts')).href);
ledger.assertAiBenchmarkSeedAccess({startSeed:spec.blockStart,seeds:spec.blockSize});
const schedule=(selector.hashedCandidateSeeds(spec) as number[]).slice(0,spec.selectCount);
const freeze={spec,schedule,version:LIVE_ROSTER_VERSION,pool:aiLateGamePoolIdentity('frostlamp',LIVE_ROSTER_VERSION),gate:{minGames:12,all7Profiles:true,criterion:'first strict legal local non-taunt adjacent recruit-only source died before any attack, actual delayed ordinary attacker attacked earlier'},scriptSha:sha(readFileSync(new URL(import.meta.url)).toString()),engineSha:sha(readFileSync(new URL('../lib/game/engine.ts',import.meta.url)).toString()),maxPhases:80};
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
  for(const r of record){const battle=next.lastRoundBattles.find(b=>b.round===r.round&&(b.playerAId===r.seat||(!b.isGhost&&b.playerBId===r.seat)));assert.ok(battle);rows.push(receipt(r,battle));}
  state=next;
 }
 assert.equal(state.phase,'gameOver');appendFileSync(journal,JSON.stringify({seed,steps,hashes,rows})+'\n');console.error(seed,steps,rows.length,rows.reduce((n,r)=>n+r.broad.length,0),rows.reduce((n,r)=>n+r.strict.length,0),rows.filter(r=>r.windows.some(w=>w.i===r.strict[0]&&w.lost)).length);
}
