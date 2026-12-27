import assert from "node:assert/strict";
import test from "node:test";
import {summarizeSlammaBeetle,type Pulse} from "../scripts/diagnose-ai-slamma-beetle-v1.ts";
type Game=Parameters<typeof summarizeSlammaBeetle>[0][number];type Side=Game["rows"][number];
function side(overrides:Partial<Side>={}):Side{return {seat:"player-1",round:9,ghost:false,sourceIds:[],boardBeforeIds:[],boardAfterIds:[],soldIds:[],purchasedSlammaIds:[],soldSlammaIds:[],eligible:false,startBeetleAttackBonus:30,startSlammaScores:[],pulses:[],priorPulses:[],...overrides};}
function game(seed:number,rows:Side[]):Game{return {seed,stratum:"beast",event:null,beast:true,phases:32,allSides:rows.length,rows,trajectorySha256:"a".repeat(64)};}
const pulse:Pulse={sourceId:"slamma",targetId:"beetle",targetDefinitionId:"live-beetle-token",sourceGolden:false,delta:37,targetAttackAfter:74,summonIndex:1,buffIndex:2,summonerId:"partner",attackIndices:[5],attackAmounts:[74]};
test("grown Beetle pulses, actual attacks and unique combat tokens are not independent games",()=>{
  const second={...pulse,sourceId:"slamma2",delta:74,targetAttackAfter:148,buffIndex:3};
  const r=summarizeSlammaBeetle([game(1,[side({sourceIds:["slamma","slamma2"],pulses:[pulse,second]})]),game(2,[side({sourceIds:["slamma"],pulses:[pulse],ghost:true})])]);
  assert.equal(r.highBeetlePulses,2);assert.equal(r.highAttackingBeetles,1);assert.equal(r.highGames,1);assert.equal(r.beetleDelta,111);assert.equal(r.exposureGate,false);assert.equal(r.promotion,false);
});
test("strict sale screen requires both prior partners and actual attacked Beetle",()=>{
  const base={boardBeforeIds:["slamma","partner"],boardAfterIds:["partner"],soldIds:["slamma"],soldSlammaIds:["slamma"],eligible:true,priorPulses:[pulse]};
  const r=summarizeSlammaBeetle([game(1,[side(base),side({...base,round:10,boardAfterIds:["slamma"],soldIds:["partner"],soldSlammaIds:[]}),side({...base,round:11,priorPulses:[{...pulse,attackIndices:[],attackAmounts:[]}]}),side({...base,round:12,boardBeforeIds:["slamma"]})])]);
  assert.deepEqual(r.windows.map(w=>w.kind),["slamma-sale","summoner-sale"]);assert.equal(r.screenGames,1);assert.equal(r.screenProfiles,1);assert.equal(r.exposureGate,false);
});
test("Slamma observation rejects duplicate games and malformed multiplier/receipt",()=>{
  const a=game(1,[side({sourceIds:["slamma"],pulses:[pulse]})]);assert.throws(()=>summarizeSlammaBeetle([a,a]),/duplicate games/);
  assert.throws(()=>summarizeSlammaBeetle([game(2,[side({sourceIds:["slamma"],pulses:[pulse,pulse]})])]),/duplicate pulse/);
  assert.throws(()=>summarizeSlammaBeetle([game(3,[side({sourceIds:["slamma"],pulses:[{...pulse,delta:1}]})])]),/invalid receipt/);
});
