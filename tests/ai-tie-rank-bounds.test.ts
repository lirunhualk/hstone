import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {competitionRankGroups,weightedRankBounds,mirrorSeedBounds,deploymentSeedBounds,
  summarizeMirrorScreen,summarizeDeployment,summarizeMetric,
  type ArmOutcome,type DeploymentSeed,type MirrorSeed,type Bounds} from "../scripts/ai-tie-rank-bounds.ts";

const tied=[7,6,1,4,2,3,4,7];
const unique=[8,7,6,5,4,3,2,1];
function finished(placements:readonly number[],actualChanges=0):ArmOutcome{return {status:"finished",placements,actualChanges};}
const truncated:ArmOutcome={status:"truncated",placements:[null,null,null,8,null,null,null,null],actualChanges:0};
function closeTo(a:number,b:number){assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);}
function checkBounds(got:Bounds,want:Bounds){for(const k of ["lower","midrank","upper"] as const)closeTo(got[k],want[k]);}
function permute<T>(values:readonly T[]):T[][]{
  if(values.length===0)return [[]];
  return values.flatMap((v,i)=>permute(values.filter((_,j)=>j!==i)).map(other=>[v,...other]));
}
function actualPermutations(ranks:readonly number[]):number[][]{
  let states=[Array<number>(8).fill(0)];
  for(const {seats,slots} of competitionRankGroups(ranks)){
    states=states.flatMap(state=>permute(slots).map(assigned=>{
      const next=[...state];seats.forEach((seat,i)=>next[seat]=assigned[i]);return next;
    }));
  }
  return states;
}
test("competition ranking occupies exact slots and rejects fake or malformed ranks",()=>{
  const groups=competitionRankGroups(tied);
  assert.deepEqual(groups.find(g=>g.slots[0]===4),{seats:[3,6],slots:[4,5]});
  assert.deepEqual(groups.find(g=>g.slots[0]===7),{seats:[0,7],slots:[7,8]});
  for(const bad of [[1,2,3,4,4,5,7,8],[1,2,3,4,4,6,7,9],[0,2,3,4,5,6,7,8],
    [1,2,3,4,5,6,7,null],[1,2,3,4,5,6,7.5,8],[1,2,3,4,5,6,7]])assert.throws(()=>competitionRankGroups(bad));
});
test("cutoff crossing tie has marginal top-four interval [0,1], not two guaranteed top-four places",()=>{
  const w=[0,0,0,1,0,0,0,0];
  checkBounds(weightedRankBounds(tied,w,"rank"),{lower:4,midrank:4.5,upper:5});
  checkBounds(weightedRankBounds(tied,w,"top4"),{lower:0,midrank:.5,upper:1});
  checkBounds(weightedRankBounds(tied,[0,0,0,1,0,0,1,0],"top4"),{lower:1,midrank:1,upper:1});
});
test("signed group weights use exact assignment extrema, matching exhaustive enumeration",()=>{
  const weights=[-1,.7,0,1,-.4,.2,-.5,1.3];
  const ranks=[1,2,2,4,4,4,7,7];
  const permutations=actualPermutations(ranks);
  for(const metric of ["rank","top4","win"] as const){
    const values=permutations.map(p=>p.reduce((total,rank,s)=>total+weights[s]*
      (metric==="rank"?rank:Number(rank<=(metric==="top4"?4:1))),0));
    checkBounds(weightedRankBounds(ranks,weights,metric),{lower:Math.min(...values),midrank:values.reduce((a,b)=>a+b,0)/values.length,upper:Math.max(...values)});
  }
});
test("mirrored screen preserves proved no-change, never silently infers it from same final ranks",()=>{
  const row:MirrorSeed={seed:1,arms:[finished(tied),finished(tied)]};
  const unproven=mirrorSeedBounds(row)!;assert.ok(unproven.rank.lower<0&&unproven.rank.upper>0);
  const proven=mirrorSeedBounds({...row,identicalNoChangeProven:true})!;
  assert.deepEqual(proven,{rank:{lower:0,midrank:0,upper:0},top4:{lower:0,midrank:0,upper:0},win:{lower:0,midrank:0,upper:0}});
  assert.throws(()=>mirrorSeedBounds({...row,identicalNoChangeProven:true,arms:[finished(tied,1),finished(tied)]}));
  assert.throws(()=>mirrorSeedBounds({...row,identicalNoChangeProven:true,arms:[finished(tied),finished(unique)]}));
  assert.equal(mirrorSeedBounds({seed:2,arms:[finished(tied),truncated]}),null);
});
function unchangedDeployment():DeploymentSeed{
  return {seed:1,baseline:finished(tied),substitutions:Array.from({length:7},(_,i)=>({
    seat:i+1,...finished(tied),identicalNoChangeProven:true}))};
}
test("deployment means same physical AI seat, never seat 0, and shared baseline tie assignments are coupled",()=>{
  const row=unchangedDeployment();
  checkBounds(deploymentSeedBounds(row)!.rank,{lower:0,midrank:0,upper:0});
  const changed={...row,substitutions:row.substitutions.map(a=>a.seat===3||a.seat===6?
    {...a,...finished(tied,1),identicalNoChangeProven:false}:a)};
  // Each candidate lobby's isolated seat can occupy 4 or 5, but the shared
  // baseline must use both 4 and 5 exactly once.
  checkBounds(deploymentSeedBounds(changed,[3,6])!.rank,{lower:-.5,midrank:0,upper:.5});
  checkBounds(deploymentSeedBounds(changed,[3,6])!.top4,{lower:-.5,midrank:0,upper:.5});
  assert.throws(()=>deploymentSeedBounds(row,[0]));
  assert.throws(()=>deploymentSeedBounds({...row,substitutions:row.substitutions.slice(1)}));
  assert.throws(()=>deploymentSeedBounds({...row,substitutions:[...row.substitutions.slice(0,6),row.substitutions[0]]}));
  assert.equal(deploymentSeedBounds({...row,substitutions:row.substitutions.map(a=>a.seat===3?{seat:3,...truncated}:a)}),null);
  const summary=summarizeDeployment([row],[1]);assert.equal(summary.validSeeds,1);assert.equal(Object.keys(summary.bySeat).length,7);
});
test("incomplete results and duplicate/missing schedules cannot masquerade as complete promotion evidence",()=>{
  const row:MirrorSeed={seed:1,arms:[finished(tied,2),truncated]};
  const s=summarizeMirrorScreen([row],[1]);assert.equal(s.validSeeds,0);assert.equal(s.unresolvedSeeds,1);
  assert.deepEqual(s.games,{finished:1,truncated:1,tiedFinished:1,top4CutoffTies:1,actualChanges:2});
  assert.equal(s.promotionEligible,false);
  assert.equal(s.metrics.rank,null);
  assert.throws(()=>summarizeMirrorScreen([row],[1,2]));
  assert.throws(()=>summarizeMirrorScreen([row,row],[1,1]));
  assert.throws(()=>summarizeMirrorScreen([row],[2]));
  assert.equal(summarizeMetric([{lower:-1,midrank:0,upper:1}])?.approximateSampling95,null);
});
test("archived v85 rejection is a fixed regression fixture, never a new experimental seed or promotion",()=>{
  type Old={seed:number;arms:{parity:number;steps:number;placements:number[];changes:unknown[]}[]};
  const old=JSON.parse(readFileSync(new URL("../docs/ai-late-game-research/2026-12-24-resource-rally-lead-v1-result.json",import.meta.url),"utf8")) as {devGatePass:boolean;rows:Old[]};
  assert.equal(old.devGatePass,false);
  assert.deepEqual(old.rows[0].arms[0].placements,tied);
  const rows:MirrorSeed[]=old.rows.map(r=>{
    assert.deepEqual(r.arms.map(a=>a.parity),[0,1]);
    assert.ok(r.arms.every(a=>a.steps<80&&a.placements.every(n=>n!==null)));
    const arms=r.arms.map(a=>finished(a.placements,a.changes.length)) as [ArmOutcome,ArmOutcome];
    // Original wrapper's only experimental state mutation was the logged
    // swap, so zero swaps in both deterministic arms proves no modification.
    const noChange=arms.every(a=>a.actualChanges===0);
    return {seed:r.seed,arms,identicalNoChangeProven:noChange};
  });
  const result=summarizeMirrorScreen(rows,Array.from({length:24},(_,i)=>99890001+i));
  assert.deepEqual(result.games,{finished:48,truncated:0,tiedFinished:35,top4CutoffTies:5,actualChanges:20});
  assert.equal(result.validSeeds,24);assert.equal(result.promotionEligible,false);
  // Independent exhaustive enumeration of occupied rank permutations, not
  // a hardcoded desired direction. No-change rows cancel exactly.
  const independent=rows.map(r=>{
    if(r.identicalNoChangeProven)return {lower:0,midrank:0,upper:0};
    const result={lower:0,midrank:0,upper:0};
    r.arms.forEach((a,parity)=>{
      const scores=actualPermutations(a.placements as number[]).map(p=>
        p.reduce((total,rank,i)=>total+rank*(i%2===parity?1:-1)/8,0));
      result.lower+=Math.min(...scores);
      result.midrank+=scores.reduce((total,v)=>total+v,0)/scores.length;
      result.upper+=Math.max(...scores);
    });
    return result;
  });
  for(const k of ["lower","midrank","upper"] as const)closeTo(result.metrics.rank![k],
    independent.reduce((total,a)=>total+a[k],0)/independent.length);
  assert.equal(result.metrics.rank!.midrank,0.078125);
  const seven=summarizeMirrorScreen(rows,rows.map(r=>r.seed),[1,2,3,4,5,6,7]);
  assert.equal(seven.promotionEligible,false);
  assert.match(seven.method,/screen-only/);
});

test("deployment gate cannot promote a mathematically identical no-op or a missing seed",async()=>{
  const {assessTieAwareDeployment}=await import("../scripts/ai-tie-rank-bounds.ts");
  const rows=Array.from({length:100},(_,i)=>({...unchangedDeployment(),seed:i+1}));
  const result=assessTieAwareDeployment(rows,rows.map(r=>r.seed));
  assert.equal(result.mathematicalGatePass,false);
  assert.equal(result.liveApproval,false);
  assert.ok(result.reasons.includes("conservative-rank-gate"));
  assert.ok(result.reasons.includes("unexposed-seat-7"));
});

test("the mathematical gate recognizes a complete synthetic improvement, but never authorizes a live release",async()=>{
  const {assessTieAwareDeployment}=await import("../scripts/ai-tie-rank-bounds.ts");
  const base=[1,2,3,4,5,6,7,8];
  const rows=Array.from({length:100},(_,i):DeploymentSeed=>({seed:i+1,baseline:finished(base),
    substitutions:Array.from({length:7},(_,k)=>{
      const seat=k+1,ranks=[...base];[ranks[0],ranks[seat]]=[ranks[seat],ranks[0]];
      return {seat,...finished(ranks,1)};
    })}));
  const result=assessTieAwareDeployment(rows,rows.map(r=>r.seed));
  assert.equal(result.mathematicalGatePass,true);
  assert.equal(result.liveApproval,false);
  closeTo(result.metrics.rank!.upper,-4);
  const incomplete=rows.map((row,i)=>i===0?{...row,substitutions:row.substitutions.map(a=>a.seat===1?{seat:1,...truncated}:a)}:row);
  const invalid=assessTieAwareDeployment(incomplete,incomplete.map(r=>r.seed));
  assert.equal(invalid.mathematicalGatePass,false);
  assert.ok(invalid.reasons.includes("incomplete-deployment-schedule"));
});
