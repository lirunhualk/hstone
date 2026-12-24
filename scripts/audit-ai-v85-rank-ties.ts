/** Fixed historical fixture audit only. No simulation, no seed access,
 * no alteration of the original failed unique-rank gate. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {summarizeMirrorScreen,type MirrorSeed,type ArmOutcome} from "./ai-tie-rank-bounds.ts";
const source=new URL("../docs/ai-late-game-research/2026-12-24-resource-rally-lead-v1-result.json",import.meta.url);
const raw=readFileSync(source);
const sha=createHash("sha256").update(raw).digest("hex");
assert.equal(sha,"5cf773bb12019fb5e37d5e7b80b9b9058b03786b5540d1c00aaa522ac5f21938");
type Old={seed:number;arms:{parity:number;steps:number;placements:number[];changes:unknown[]}[]};
const old=JSON.parse(raw.toString("utf8")) as {method:string;devGatePass:boolean;rows:Old[];profiles:string[]};
assert.equal(old.method,"paired-mirrored-mixed-lobby-resource-rally-v1");
assert.equal(old.devGatePass,false);
const rows:MirrorSeed[]=old.rows.map(r=>{
  assert.deepEqual(r.arms.map(a=>a.parity),[0,1]);
  assert.ok(r.arms.every(a=>a.steps<80&&a.placements.every(n=>n!==null)));
  const arms=r.arms.map(a=>({status:"finished",placements:a.placements,actualChanges:a.changes.length} as ArmOutcome)) as [ArmOutcome,ArmOutcome];
  // Verified fixed v85 experimental wrapper's sole state change was the
  // recorded swap. A pair with neither arm swapping follows exactly the
  // deterministic baseline in both mirrors. Equality of rank alone is not
  // taken as proof for any pair that logged a change.
  return {seed:r.seed,arms,identicalNoChangeProven:arms.every(a=>a.actualChanges===0)};
});
const expected=Array.from({length:24},(_,i)=>99890001+i);
const hash=(file:string)=>createHash("sha256").update(readFileSync(new URL(file,import.meta.url))).digest("hex");
const result={scope:"Historical regression fixture only; no new evaluation, no updated v85 gate, no promotion",sourceSha256:sha,
  evaluatorSha256:hash("./ai-tie-rank-bounds.ts"),auditSha256:hash(import.meta.url),
  originalDevGatePass:old.devGatePass,identicalNoChangePairs:rows.filter(r=>r.identicalNoChangeProven).length,
  allEightSeatScreen:summarizeMirrorScreen(rows,expected),sevenSeatScreenNotDeployment:summarizeMirrorScreen(rows,expected,[1,2,3,4,5,6,7]),
  byProfile:Object.fromEntries([...new Set(old.profiles)].sort().map(profile=>{
    const seats=old.profiles.flatMap((p,i)=>p===profile?[i]:[]);
    return [profile,summarizeMirrorScreen(rows,expected,seats)];
  })),promotionEligible:false};
console.log(JSON.stringify(result,null,2));
