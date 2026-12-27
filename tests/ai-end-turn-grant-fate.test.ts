import {expectedNewDistinct} from "../scripts/diagnose-ai-temple-keyword-growth.ts";
import assert from "node:assert/strict";
import test from "node:test";
import {summarizeGrantFate} from "../scripts/diagnose-ai-end-turn-grant-fate.ts";

type Game=Parameters<typeof summarizeGrantFate>[0][number];
type Row=Game["rows"][number];
function fixture(fate:"held"|"sale"|"cast"|"combat"|"unknown"|"terminal"|"not-start"|"removed"="held"):Game{
  const m={id:"physical-1",definitionId:"generated",kind:"minion" as const};
  const card={...m,state:"no-scored-replacement",golden:false};
  const fillers=Array.from({length:9},(_,i)=>({...card,id:"filler-"+i}));
  const cast={spellId:m.id};
  const r={seat:"player-1",round:8,profile:"economy",aliveAfterCombat:true,
    end:{before:{hand:[]},after:{hand:fate==="removed"?[]:[m]},events:[{
      kind:"minion",definitionId:"producer",mechanic:"gainMinion",handAdded:[m],
      retained:[{id:"host",delta:5}],
    }]},stop:{stopReason:"budget",gold:0},grants:[],nextCombatIds:["host"]};
  const hand=fate==="held"?[...fillers,card]:fillers;
  const later={seat:r.seat,round:9,profile:r.profile,aliveAfterCombat:false,end:{before:{hand:[]},after:{hand:[]},events:[]},
    start:{hand:fate==="not-start"?fillers:[...fillers,card]},actions:{hand},stop:{stopReason:"hand-full",gold:3},
    casts:fate==="cast"?[cast]:[],sales:fate==="sale"?[{instanceId:m.id}]:[],nextCombatIds:fate==="combat"?[m.id,"host"]:["host"],
    grants:[{stage:"end-turn",result:"blocked",count:2}]};
  return {seed:1,phases:4,trajectorySha256:"fixture",rows:(fate==="terminal"?[r]:[r,later]) as unknown as Row[]};
}
test("physical prior EOT grant still held at real late full stop is one diagnostic window",()=>{
  const s=summarizeGrantFate([fixture()]);
  assert.deepEqual(s.all.fate,{"still-held-after-actions":1});
  assert.equal(s.gate.windows,1);assert.equal(s.gate.passed,false);
  assert.equal(s.all.positiveStatsToCurrentCombatIds,5);
  assert.equal(s.all.positiveStatsToNextCombatIds,5);
  assert.equal(s.all.lateBlockedEndTurn,2);
});
test("explicit receipts, absent IDs and terminal outcomes remain distinct",()=>{
  for(const [kind,expected] of [["sale","sold"],["cast","targeted-cast"],["combat","same-id-next-combat"],["unknown","left-hand-unattributed"],["terminal","terminal"],["not-start","absent-before-next-recruit"],["removed","removed-before-end"]] as const){
    const s=summarizeGrantFate([fixture(kind)]);
    assert.deepEqual(s.all.fate,{[expected]:1});assert.equal(s.gate.windows,0);
  }
});
test("failure to reach next recruitment is not treated as wasted stats",()=>{
  const s=summarizeGrantFate([fixture("terminal")]);
  assert.equal(s.all.positiveStatsToCurrentCombatIds,5);assert.equal(s.all.positiveEventsWithNextRecruit,0);
  assert.equal(s.all.positiveStatsToNextCombatIds,0);
});
test("duplicates fail rather than inflate sample coverage",()=>{
  assert.throws(()=>summarizeGrantFate([fixture(),fixture()]),/duplicate seed/);
  const f=fixture();f.rows.push(f.rows[0]);assert.throws(()=>summarizeGrantFate([f]),/duplicate seat-turn/);
});

test("spent diagnostic and unrun sealed confirmation cannot be used by benchmark",async()=>{
  const {evaluateAiBenchmarkSeedAccess}=await import("../scripts/ai-seed-ledger.ts");
  for(const [startSeed,seeds] of [[102480001,32],[102480032,1],[102490001,200],[102490200,1]]) {
    assert.equal(evaluateAiBenchmarkSeedAccess({startSeed,seeds}).allowed,false);
  }
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102500001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102520001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102530001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102530048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102540001,seeds:3}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102550001,seeds:24}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102560001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102570001,seeds:3}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102580001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102590001,seeds:3}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102600001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102610001,seeds:3}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102620001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102630001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102640001,seeds:3}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102650001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102660001,seeds:3}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102670001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102680001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102690001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102700001,seeds:100}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102710001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102720001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102720032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102730001,seeds:16}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102730016,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102740001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102740032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102750001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102750048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102751001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102751008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102760001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102760048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102761001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102761008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102770001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102770032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102771001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102771008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102780001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102780032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102790001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102790032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102791001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102791008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102800001,seeds:49}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102800049,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102810001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102810032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102811001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102811008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102820001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102820032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102821001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102821008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102830001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102830032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102831001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102831008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102840001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102840032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102841001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102841008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102850001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102850048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102860001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102860032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102861001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102861008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102870001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102870048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102871001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102871008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102880001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102881001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102890001,seeds:64}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102891001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102892001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102900001,seeds:48}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102901001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102902001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102903001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102910001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102910048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102920001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102920032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102921008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102930001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102930048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102940001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102940064,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102950001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102960000,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102960001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102960032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102961008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102961009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102970001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102970032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102971008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102971009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102980001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102980128,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102980129,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:102990001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103000000,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103000001,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103010001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103010032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103010033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103011001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103011008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103011009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103020001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103020048,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103020049,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103030001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103030032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103030033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103040001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103040032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103040033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103050001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103050032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103050033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103051001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103051008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103051009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103060001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103060032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103060033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103070001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103070032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103070033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103080001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103080032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103080033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103081001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103081008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103081009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103090001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103090032,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103090033,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103091001,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103091008,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103091009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103100001,seeds:16}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103110001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103111001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103112001,seeds:8}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103120001,seeds:32}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103121001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103121009,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103130001,seeds:2000}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103132000,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103132001,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103140001,seeds:2000}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103142000,seeds:1}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103142001,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103150001,seeds:2000}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103152001,seeds:1}).allowed,true);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103153001,seeds:8}).allowed,false);
  assert.equal(evaluateAiBenchmarkSeedAccess({startSeed:103153009,seeds:1}).allowed,true);
});

test("Temple expected new distinct keywords uses missing-target denominator, caps without replacement",()=>{
  assert.equal(expectedNewDistinct(["taunt","reborn","windfury"],[],2),1);
  assert.equal(expectedNewDistinct(["taunt","reborn","windfury"],["taunt","reborn","windfury"],2),2);
  assert.equal(expectedNewDistinct(["taunt","reborn","windfury"],["taunt","reborn","windfury"],4),3);
  assert.equal(expectedNewDistinct(["taunt","reborn","windfury","venomous","divineShield","resilient"],["taunt"],4),0);
  assert.throws(()=>expectedNewDistinct(["taunt"],["reborn"],2));
});
