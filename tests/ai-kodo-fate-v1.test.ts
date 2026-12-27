import assert from "node:assert/strict";
import test from "node:test";
import {summarizeKodoFate} from "../scripts/diagnose-ai-kodo-fate-v1.ts";
type Game=Parameters<typeof summarizeKodoFate>[0][number];
type Side=Game["rows"][number];
function side(overrides:Partial<Side>={}):Side{return {seat:"player-1",round:9,ghost:false,source:[],summons:0,receipts:[],before:[],afterIds:[],soldIds:[],purchasedIds:[],eligible:false,priorReceiptIds:[],retainedPriorSummonerIds:[],...overrides};}
function game(seed:number,rows:Side[]):Game{return {seed,stratum:"unconditional",event:null,beast:true,phases:30,allSides:rows.length,rows,trajectorySha256:"a".repeat(64)};}
const source={id:"kodo",golden:false,attack:21,health:50,index:0};
const receipt={source:"kodo",target:"token",attack:42,health:100,index:2,summonIndex:1,sourceAttack:21,golden:false};
test("Kodo observation counts native pulses without promoting a frequent source",()=>{
  const summary=summarizeKodoFate([game(1,[side({source:[source],summons:1,receipts:[receipt]})]),game(2,[side({source:[source],summons:1,receipts:[receipt],ghost:true})])]);
  assert.equal(summary.sides,1);assert.equal(summary.receipts,1);assert.equal(summary.health,100);assert.equal(summary.receiptGames,1);assert.equal(summary.exposureGate,false);assert.equal(summary.promotion,false);
});
test("Kodo strict sale screen does not count held, absent, or unrelated prior source",()=>{
  const before=[{id:"kodo",score:70,stats:71,golden:false,zone:"board" as const}];
  const base={before,soldIds:["kodo"],eligible:true,priorReceiptIds:["kodo"],retainedPriorSummonerIds:["summoner"]};
  const summary=summarizeKodoFate([game(1,[side(base),side({...base,round:10,priorReceiptIds:["other"]}),side({...base,round:11,retainedPriorSummonerIds:[]}),side({...base,round:12,afterIds:["kodo"]})])]);
  assert.equal(summary.nativeSales,4);assert.equal(summary.strictSaleScreen,1);assert.equal(summary.saleGames,1);assert.equal(summary.exposureGate,false);
});
test("Kodo evidence rejects duplicate games, duplicate receipts, and invalid multipliers",()=>{
  const a=game(1,[side({source:[source],receipts:[receipt]})]);assert.throws(()=>summarizeKodoFate([a,a]),/duplicate seeds/);
  assert.throws(()=>summarizeKodoFate([game(2,[side({source:[source],receipts:[receipt,receipt]})])]),/duplicate receipt/);
  assert.throws(()=>summarizeKodoFate([game(3,[side({source:[source],receipts:[{...receipt,attack:21}]})])]),/bad receipt/);
});
