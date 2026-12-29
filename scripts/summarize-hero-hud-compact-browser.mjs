/** Recompute the published compact HUD evidence from exact raw browser logs. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
const prefix=new URL("../docs/card-pool-research/2026-12-30-hero-hud-",import.meta.url);
const hash=buffer=>createHash("sha256").update(buffer).digest("hex");
function artifact(name){
 const compressed=readFileSync(new URL(prefix.href+name+".json.gz"));
 const raw=gunzipSync(compressed);
 return {sha256:hash(raw),gzipSha256:hash(compressed),value:JSON.parse(raw.toString("utf8"))};
}
const b=artifact("baseline"),c=artifact("candidate"),r=artifact("rails");
assert.equal(b.value.origin,"http://localhost:3000/");assert.equal(c.value.origin,b.value.origin);assert.equal(r.value.origin,b.value.origin);
assert.equal(b.value.baseline,true);assert.equal(c.value.baseline,false);assert.equal(c.value.finalMatrix,true);assert.equal(r.value.railOnly,true);
const baseline=b.value.rows,candidate=c.value.rows,rails=r.value.rows;
assert.equal(baseline.length,17);assert.equal(candidate.length,28);assert.equal(rails.length,4);
const key=row=>row.fixture+"/"+row.viewport.width;
assert.equal(new Set(baseline.map(key)).size,17);assert.equal(new Set(candidate.map(key)).size,28);
for(const row of [...baseline,...candidate,...rails])assert.deepEqual(row.errors,[]);
const rowMap=new Map(candidate.map(row=>[key(row),row]));
const shared=baseline.map(row=>[row,rowMap.get(key(row))]);assert.ok(shared.every(([,current])=>current));
const geometry={};
for(const name of ["board","shop","side","hud","end"]){
 let max=0;
 for(const [old,current] of shared){
  for(const axis of ["x","y","w","h"])max=Math.max(max,Math.abs(old.scrolled[name][axis]-current.scrolled[name][axis]));
 }
 assert.ok(max<=0.2,name+" layout drift");geometry[name]=max;
}
const contains=(a,b)=>a.x>=b.x-1.5&&a.y>=b.y-1.5&&a.x+a.w<=b.x+b.w+1.5&&a.y+a.h<=b.y+b.h+1.5;
const detachedDesktopBadges=baseline.filter(row=>row.viewport.width>1100&&[row.scrolled.fee,row.scrolled.used].some(x=>x?.visible&&!contains(x,row.scrolled.power))).length;
const detachedDesktopPortraits=baseline.filter(row=>row.viewport.width>1100&&row.scrolled.portrait?.visible&&!contains(row.scrolled.portrait,row.scrolled.power)).length;
const compactBaseline=baseline.filter(row=>row.viewport.width<=1100);
assert.ok(compactBaseline.every(row=>!row.scrolled.fee?.visible&&!row.scrolled.used?.visible&&!row.scrolled.description?.visible));
let feeVisible=0,usedVisible=0,compactProgressVisible=0,containedPortraits=0;
const activationModes={};
for(const row of candidate){
 const g=row.scrolled;
 assert.ok(g.powerHit&&g.endHit&&row.initial.endHit);
 assert.ok(g.power.x>=-1&&g.power.x+g.power.w<=row.viewport.width+1&&g.power.y>=-.5&&g.power.y+g.power.h<=g.hud.y+g.hud.h+1.5);
 for(const item of [g.fee,g.used,g.progress,g.description,g.heroName,g.skill,g.portrait,g.portraitArt])if(item?.visible)assert.ok(contains(item,g.power));
 if(g.fee?.visible)feeVisible++;
 if(g.used?.visible)usedVisible++;
 if(g.progress?.visible){compactProgressVisible++;assert.ok(g.progress.scrollWidth<=g.progress.clientWidth+1);}
 if(g.portrait?.visible){assert.ok(g.portraitArt?.visible&&contains(g.portraitArt,g.portrait));containedPortraits++;}
 if(row.activation){assert.ok(row.activation.settled&&row.activation.reloaded&&row.activation.usedGeometry.used.visible);activationModes[row.activation.mode]=(activationModes[row.activation.mode]??0)+1;}
}
assert.equal(detachedDesktopBadges,4);assert.equal(detachedDesktopPortraits,5);
assert.equal(feeVisible,17);assert.equal(usedVisible,4);assert.equal(compactProgressVisible,21);
assert.deepEqual(activationModes,{mouse:4,keyboard:2,touch:4});
for(const row of rails){assert.ok(row.otherControls?.standing&&row.otherControls.scouting&&row.otherControls.shop&&row.otherControls.board&&row.otherControls.endTurnActual);assert.equal(row.otherControls.phase,"combat");}
const result={baselineRows:baseline.length,compactBaselineHiddenRows:compactBaseline.length,detachedDesktopBadges,detachedDesktopPortraits,
 candidateRows:candidate.length,distinctWidths:[...new Set(candidate.map(row=>row.viewport.width))].sort((a,b)=>a-b),feeVisible,usedVisible,compactProgressVisible,containedPortraits,
 matchedBaselineRows:shared.length,geometryMaxDriftCssPx:geometry,activationModes,railClickRows:rails.length,railEndTurnCombat:rails.length,pageErrors:0,
 nativeRoster:"battlegrounds-36.0.3-247416-s15-mix-v183",nativeChanges:false,benchmarkSeedsConsumed:false,
 raw:{baseline:{sha256:b.sha256,gzipSha256:b.gzipSha256},candidate:{sha256:c.sha256,gzipSha256:c.gzipSha256},rails:{sha256:r.sha256,gzipSha256:r.gzipSha256}}};
const json=JSON.stringify(result,null,2)+"\n";
if(process.argv.includes("--verify"))assert.equal(readFileSync(new URL(prefix.href+"summary.json"),"utf8"),json);
else process.stdout.write(json);
