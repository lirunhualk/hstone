import assert from "node:assert/strict";
export const PROFILES=["balanced","magnetic","tempo","triple","powerLevel","economy","deathrattle"];
export function summarize(rows,schedule){
 assert.deepEqual(rows.map(({index,seed,shard})=>({index,seed,shard})),schedule);
 let phases=0,windows=0,eligible=0,pairs=0,statDominant=0,probed=0;const reasons={},strict=[],games=new Set(),profiles={};const exposure={};
 for(const g of rows){assert.equal(g.status,"gameOver");assert.equal(g.phases,g.saves);assert.equal(g.phases,g.parity);phases+=g.phases;const seen=new Set();
 for(const w of g.observations){windows++;assert.ok(w.round>=9&&w.seat!=="player-0"&&PROFILES.includes(w.profile));const key=w.seat+"|"+w.round;assert.ok(!seen.has(key));seen.add(key);eligible+=Number(w.eligible);
 if(!w.eligible)assert.equal(w.pairs.length,0);
 const pairSeen=new Set();for(const r of w.pairs){pairs++;exposure[w.profile]=(exposure[w.profile]??0)+1;assert.ok(w.eligible&&w.board.includes(r.old.instanceId)&&w.hand.includes(r.held.instanceId));assert.equal(r.old.definitionId,r.held.definitionId);const pk=r.old.instanceId+"|"+r.held.instanceId;assert.ok(!pairSeen.has(pk));pairSeen.add(pk);assert.deepEqual(r.statDelta,[r.held.attack-r.old.attack,r.held.health-r.old.health]);if(r.statDelta.every(x=>x>=0)&&Math.max(...r.statDelta)>=2)statDominant++;reasons[r.reason]=(reasons[r.reason]??0)+1;probed+=Number(r.probe!==null);
 if(!r.strict){assert.notEqual(r.reason,"strict");continue;}
 assert.equal(r.reason,"strict");assert.equal(r.old.golden,false);assert.equal(r.held.golden,false);assert.equal(r.old.poolCopies,1);assert.equal(r.held.poolCopies,1);assert.equal(r.ownedOrdinary.length,2);assert.ok(r.statDelta.every(x=>x>=0)&&Math.max(...r.statDelta)>=2);assert.equal(r.bodyDifferences.length,0);assert.equal(r.actualSell,1);assert.ok(r.probe.saleAccepted&&r.probe.playAccepted&&r.probe.saleRng&&r.probe.finalRng);assert.equal(r.probe.saleGold,1);assert.equal(r.probe.salePool,1);assert.equal(r.probe.saleDifferences.length,0);assert.equal(r.probe.finalDifferences.length,0);assert.equal(r.probe.finalBoard[r.index],r.held.instanceId);assert.ok(!r.probe.finalHand.includes(r.held.instanceId));games.add(g.seed);profiles[w.profile]=(profiles[w.profile]??0)+1;strict.push({seed:g.seed,seat:w.seat,profile:w.profile,round:w.round,definitionId:r.old.definitionId,statDelta:r.statDelta,baselinePlan:r.baselinePlan,battle:w.actualBattle??null});}
 }}
 const covered=PROFILES.filter(p=>profiles[p]>0);
 return {games:rows.length,phases,windows,eligible,pairs,broadStatDominant:statDominant,probed,reasons,exposureByProfile:exposure,strict:{pairs:strict.length,independentGames:games.size,seeds:[...games].sort((a,b)=>a-b),coveredProfiles:covered,byProfile:profiles,rows:strict,passes:games.size>=12&&covered.length===7},promotion:false};
}
