/** New evaluation protocol. Do not reinterpret historical promotion gates.
 * Resolve only the exact occupied rank slots of every legal tied group.
 * No seat-id tie breaker, stochastic tie resolution or partial-rank imputation.
 */
export const TIE_RANK_PROTOCOL="competition-rank-slot-bounds-v1";
const N=8;
export type Metric="rank"|"top4"|"win";
export type Bounds={lower:number;midrank:number;upper:number};
export type Metrics=Record<Metric,Bounds>;
export type ArmOutcome={
  status:"finished"|"truncated";
  placements:readonly (number|null)[];
  actualChanges:number;
};
export type MirrorSeed={
  seed:number;arms:readonly [ArmOutcome,ArmOutcome];
  /** Caller must have proved the sole experimental mutation never occurred
   * in either mirror and all remaining transitions are deterministic. */
  identicalNoChangeProven?:boolean;
};
export type SubstitutionArm=ArmOutcome & {
  seat:number;
  /** Only true when the benchmark proves the same complete trajectory as
   * baseline, not merely equality of the final rank. */
  identicalNoChangeProven?:boolean;
};
export type DeploymentSeed={seed:number;baseline:ArmOutcome;substitutions:readonly SubstitutionArm[]};
export type RankGroup={seats:number[];slots:number[]};
const METRICS:readonly Metric[]=["rank","top4","win"];
const zero=():Bounds=>({lower:0,midrank:0,upper:0});
const plus=(a:Bounds,b:Bounds):Bounds=>({lower:a.lower+b.lower,midrank:a.midrank+b.midrank,upper:a.upper+b.upper});
const statsFor=(metric:Metric,rank:number)=>metric==="rank"?rank:Number(rank<=(metric==="top4"?4:1));

export function competitionRankGroups(placements:readonly (number|null)[]):RankGroup[]{
  if(placements.length!==N||placements.some(p=>p===null||!Number.isInteger(p)||p<1||p>N))throw Error("invalid finished placement");
  const sorted=placements.map((rank,seat)=>({rank:rank!,seat})).sort((a,b)=>a.rank-b.rank);
  const groups:RankGroup[]=[];
  for(let i=0;i<N;){
    const rank=sorted[i].rank;
    if(rank!==i+1)throw Error("malformed competition rank: expected "+(i+1)+", got "+rank);
    let end=i+1;
    while(end<N&&sorted[end].rank===rank)end++;
    groups.push({seats:sorted.slice(i,end).map(v=>v.seat),slots:Array.from({length:end-i},(_,k)=>rank+k)});
    i=end;
  }
  return groups;
}

/** Exact min/max of a linear statistic over all permutations of tied slots.
 * Rearrangement inequality: ascending rank statistic and ascending weight
 * attain max, opposite order attains min; uniform ordering gives midpoint
 * expectation for that fixed group. Signed seat weights are supported. */
export function weightedRankBounds(placements:readonly (number|null)[],weights:readonly number[],metric:Metric):Bounds{
  if(weights.length!==N||weights.some(w=>!Number.isFinite(w)))throw Error("invalid seat weights");
  if(!METRICS.includes(metric))throw Error("invalid metric");
  let out=zero();
  for(const group of competitionRankGroups(placements)){
    const w=group.seats.map(i=>weights[i]).sort((a,b)=>a-b);
    const values=group.slots.map(r=>statsFor(metric,r)).sort((a,b)=>a-b);
    const weighted=(v:readonly number[])=>w.reduce((s,x,i)=>s+x*v[i],0);
    const mean=values.reduce((s,x)=>s+x,0)/values.length;
    out=plus(out,{lower:weighted([...values].reverse()),
      midrank:w.reduce((s,x)=>s+x*mean,0),upper:weighted(values)});
  }
  return out;
}

function assertArm(arm:ArmOutcome){
  if(arm.status!=="finished"&&arm.status!=="truncated")throw Error("invalid game status");
  if(!Number.isSafeInteger(arm.actualChanges)||arm.actualChanges<0)throw Error("invalid actual change count");
  if(arm.status==="finished")competitionRankGroups(arm.placements);
  else if(arm.placements.length!==N||arm.placements.some(p=>p!==null&&(!Number.isInteger(p)||p<1||p>N)))throw Error("invalid partial placement");
}
function sameRanks(a:ArmOutcome,b:ArmOutcome){
  return a.placements.every((r,i)=>r===b.placements[i]);
}
function assertSeats(seats:readonly number[]){
  if(!seats.length||new Set(seats).size!==seats.length||seats.some(s=>!Number.isInteger(s)||s<0||s>=N))throw Error("invalid evaluated seats");
}
function metricsFrom(f:(metric:Metric)=>Bounds):Metrics{
  return Object.fromEntries(METRICS.map(m=>[m,f(m)])) as Metrics;
}
export function mirrorSeedBounds(row:MirrorSeed,seats:readonly number[]=[0,1,2,3,4,5,6,7]):Metrics|null{
  assertSeats(seats);
  if(row.arms.length!==2)throw Error("expected exactly two mirrored games");
  row.arms.forEach(assertArm);
  if(row.identicalNoChangeProven&&(row.arms.some(a=>a.actualChanges!==0)||!sameRanks(...row.arms)))throw Error("invalid no-change proof");
  if(row.arms.some(a=>a.status!=="finished"))return null;
  if(row.identicalNoChangeProven)return metricsFrom(()=>zero());
  return metricsFrom(metric=>row.arms.reduce((result,arm,parity)=>{
    const weights=Array.from({length:N},(_,i)=>seats.includes(i)?(i%2===parity?1:-1)/seats.length:0);
    return plus(result,weightedRankBounds(arm.placements,weights,metric));
  },zero()));
}

/** Same physical seat substitution: one shared baseline and EXACTLY one
 * separately simulated full candidate lobby for each real AI seat 1..7.
 * Correlated assignments in the single baseline are bounded jointly.
 */
export function deploymentSeedBounds(row:DeploymentSeed,seats:readonly number[]=[1,2,3,4,5,6,7]):Metrics|null{
  assertSeats(seats);
  if(seats.includes(0))throw Error("player seat 0 is not a deployed AI opponent");
  assertArm(row.baseline);
  if(row.baseline.actualChanges!==0)throw Error("baseline has experimental actions");
  if(row.substitutions.length!==7||new Set(row.substitutions.map(a=>a.seat)).size!==7||
    row.substitutions.some(a=>!Number.isInteger(a.seat)||a.seat<1||a.seat>7))throw Error("expected all seven same-seat substitutions");
  row.substitutions.forEach(a=>{
    assertArm(a);
    if(a.identicalNoChangeProven&&(a.actualChanges!==0||!sameRanks(row.baseline,a)))throw Error("invalid no-change proof");
  });
  if(row.baseline.status!=="finished"||row.substitutions.some(a=>a.status!=="finished"))return null;
  const changed=seats.filter(seat=>!row.substitutions.find(a=>a.seat===seat)!.identicalNoChangeProven);
  return metricsFrom(metric=>{
    const baselineWeights=Array.from({length:N},(_,i)=>changed.includes(i)?-1/seats.length:0);
    let result=weightedRankBounds(row.baseline.placements,baselineWeights,metric);
    for(const arm of row.substitutions.filter(a=>changed.includes(a.seat))){
      const weights=Array.from({length:N},(_,i)=>i===arm.seat?1/seats.length:0);
      result=plus(result,weightedRankBounds(arm.placements,weights,metric));
    }
    return result;
  });
}
export function countGameStatuses(arms:readonly ArmOutcome[]){
  const out={finished:0,truncated:0,tiedFinished:0,top4CutoffTies:0,actualChanges:0};
  for(const arm of arms){
    assertArm(arm);out.actualChanges+=arm.actualChanges;
    if(arm.status==="truncated"){out.truncated++;continue;}
    out.finished++;
    const groups=competitionRankGroups(arm.placements);
    if(groups.some(g=>g.slots.length>1))out.tiedFinished++;
    if(groups.some(g=>g.slots[0]<=4&&g.slots[g.slots.length-1]>4))out.top4CutoffTies++;
  }
  return out;
}
const mean=(x:readonly number[])=>x.reduce((s,v)=>s+v,0)/x.length;
const se=(x:readonly number[])=>Math.sqrt(x.reduce((s,v)=>s+(v-mean(x))**2,0)/(x.length-1)/x.length);
export type MetricSummary=Bounds & {seeds:number;approximateSampling95:readonly [number,number]|null};
/** One independent cluster per seed. Sampling limits are normal-approximate
 * endpoint confidence limits, distinct from exact descriptive tie bounds;
 * not a simultaneous finite-sample guarantee. */
export function summarizeMetric(values:readonly Bounds[]):MetricSummary|null{
  if(!values.length)return null;
  for(const v of values)if([v.lower,v.midrank,v.upper].some(x=>!Number.isFinite(x))||
    v.lower>v.midrank+1e-10||v.midrank>v.upper+1e-10)throw Error("invalid seed bounds");
  const lo=values.map(v=>v.lower),hi=values.map(v=>v.upper);
  const lower=mean(lo),midrank=mean(values.map(v=>v.midrank)),upper=mean(hi);
  return {seeds:values.length,lower,midrank,upper,approximateSampling95:values.length<2?null:
    [lower-1.96*se(lo),upper+1.96*se(hi)]};
}
function assertSchedule(rows:readonly {seed:number}[],expected:readonly number[]){
  if(!expected.length||expected.some(n=>!Number.isSafeInteger(n)||n<1)||new Set(expected).size!==expected.length||
    rows.length!==expected.length||rows.some((r,i)=>r.seed!==expected[i]))throw Error("missing, duplicate or out-of-order seed schedule");
}
function summarizeAll(values:readonly (Metrics|null)[]){
  const complete=values.filter((v):v is Metrics=>v!==null);
  return {validSeeds:complete.length,unresolvedSeeds:values.length-complete.length,
    metrics:Object.fromEntries(METRICS.map(m=>[m,summarizeMetric(complete.map(x=>x[m]))])) as Record<Metric,MetricSummary|null>};
}
export function summarizeMirrorScreen(rows:readonly MirrorSeed[],expected:readonly number[],seats:readonly number[]=[0,1,2,3,4,5,6,7]){
  assertSchedule(rows,expected);
  return {protocol:TIE_RANK_PROTOCOL,method:"mirrored-screen-only",evaluatedSeats:[...seats],promotionEligible:false as const,
    games:countGameStatuses(rows.flatMap(r=>[...r.arms])),...summarizeAll(rows.map(r=>mirrorSeedBounds(r,seats)))};
}
export function summarizeDeployment(rows:readonly DeploymentSeed[],expected:readonly number[]){
  assertSchedule(rows,expected);
  const all=summarizeAll(rows.map(r=>deploymentSeedBounds(r)));
  const bySeat=Object.fromEntries(Array.from({length:7},(_,i)=>i+1).map(seat=>[
    seat,{...summarizeAll(rows.map(r=>deploymentSeedBounds(r,[seat]))),
      actualChanges:rows.reduce((s,r)=>s+r.substitutions.find(a=>a.seat===seat)!.actualChanges,0)}]));
  return {protocol:TIE_RANK_PROTOCOL,method:"seven-same-seat-substitutions",games:countGameStatuses(rows.flatMap(r=>[r.baseline,...r.substitutions])),
    ...all,bySeat};
}

/** Conservative mathematical gate only. Caller still needs frozen source,
 * fresh independent seeds, actual exposure provenance, rules and release
 * validation. A mixed-lobby screen cannot be passed as a deployment result.
 */
export function assessTieAwareDeployment(
  rows:readonly DeploymentSeed[],expected:readonly number[],
){
  const summary=summarizeDeployment(rows,expected);
  const {rank,top4,win}=summary.metrics;
  const reasons:string[]=[];
  if(expected.length<100)reasons.push("fewer-than-100-independent-seeds");
  if(summary.unresolvedSeeds!==0||summary.games.truncated!==0)reasons.push("incomplete-deployment-schedule");
  if(!rank?.approximateSampling95||rank.upper>-.05||rank.approximateSampling95[1]>=0)reasons.push("conservative-rank-gate");
  if(!top4?.approximateSampling95||top4.lower<0||top4.approximateSampling95[0]<-.03)reasons.push("conservative-top4-gate");
  if(!win?.approximateSampling95||win.lower<0||win.approximateSampling95[0]<-.03)reasons.push("conservative-win-gate");
  for(const [seat,result] of Object.entries(summary.bySeat)){
    const rank=result.metrics.rank;
    if(result.actualChanges<=0)reasons.push("unexposed-seat-"+seat);
    if(!rank?.approximateSampling95||rank.upper>.10||rank.approximateSampling95[1]>.35)reasons.push("seat-regression-"+seat);
  }
  return {...summary,mathematicalGatePass:reasons.length===0,reasons,
    liveApproval:false as const};
}
