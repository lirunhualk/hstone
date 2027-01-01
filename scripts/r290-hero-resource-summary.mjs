import assert from "node:assert/strict";
export const PROFILES=["balanced","magnetic","tempo","triple","powerLevel","economy","deathrattle"];
const GEORGE="hero-power-tb_baconshop_hp_010";
export function summarizeHeroResources(rows,schedule){
 assert.deepEqual(rows.map(({index,seed,georgeSeat,shard,tribes})=>({index,seed,georgeSeat,shard,tribes})),schedule);
 const powers={},strictGames=new Set(),strictByProfile={},strictOptions=[],otherGeorge={rows:0,eligible:0,certified:0};let phases=0,windows=0,activations=0;
 for(const g of rows){
  assert.equal(g.status,"gameOver");assert.equal(g.phases,g.saves);assert.equal(g.phases,g.parity);phases+=g.phases;
  const actualUses=new Set(g.observations.filter(o=>o.kind==="activation").map(o=>[o.before.seat,o.before.round,o.before.power].join("|")));
  const stopSeen=new Set(),openSeen=new Set();
  for(const o of g.observations){
   const r=o.kind==="activation"?o.before:o.snapshot;
   assert.ok(r.seat!=="player-0"&&PROFILES.includes(r.profile)&&r.round>=6&&r.power);
   const power=powers[r.power]??={open:0,stop:0,activation:0,actualGoldCost:0,actualSpentDelta:0,actualNetGold:0,stopAffordableUsable:0,stopUnusedNoReceipt:0,stopLegalTargets:0,stopProfiles:{},actualProfiles:{},strictGeorgeReasons:{}};
   if(o.kind==="activation"){
    activations++;power.activation++;power.actualGoldCost+=o.cost;power.actualSpentDelta+=o.after.spent-r.spent;power.actualNetGold+=r.gold-o.after.gold;
    power.actualProfiles[r.profile]=(power.actualProfiles[r.profile]??0)+1;assert.equal(o.after.seat,r.seat);assert.equal(o.after.round,r.round);assert.ok(Number.isFinite(o.cost)&&o.cost>=0);continue;
   }
   windows++;const key=r.seat+"|"+r.round;const seen=o.kind==="open"?openSeen:stopSeen;assert.ok(!seen.has(key));seen.add(key);
   assert.equal(new Set(o.legalTargets).size,o.legalTargets.length);
   const visible=new Set([...r.board,...r.shop].map(c=>c.id));for(const id of o.legalTargets)assert.ok(visible.has(id));
   if(o.kind==="open"){power.open++;assert.equal(o.george,null);assert.equal(o.stop,null);continue;}
   power.stop++;power.stopProfiles[r.profile]=(power.stopProfiles[r.profile]??0)+1;
   if(o.quote?.affordable&&o.quote.usable){power.stopAffordableUsable++;power.stopLegalTargets+=o.legalTargets.length;if(!r.used&&!actualUses.has([r.seat,r.round,r.power].join("|")))power.stopUnusedNoReceipt++;}
   if(!o.george)continue;assert.equal(r.power,GEORGE);const geo=o.george;
   power.strictGeorgeReasons[geo.reason]=(power.strictGeorgeReasons[geo.reason]??0)+1;
   const certified=geo.options.filter(x=>x.strict);
   for(const p of certified){const m=r.board.find(c=>c.id===p.id);assert.ok(m&&m.attack>0&&(!m.shield||m.temporaryShield)&&p.quote&&p.candidate&&p.accepted&&p.permanentShield&&p.stateExact&&p.rngEqual);assert.ok(o.quote&&o.quote.usable&&o.quote.affordable&&o.quote.cost>0&&p.netGold===o.quote.cost&&p.spent===o.quote.cost&&o.legalTargets.includes(p.id));}
   if(r.seat!==g.georgeSeat){otherGeorge.rows++;otherGeorge.eligible+=Number(geo.eligible);otherGeorge.certified+=Number(certified.length>0);continue;}
   if(!certified.length)continue;
   assert.ok(geo.eligible&&geo.reason==="strict"&&r.round>=9&&r.tier>=4&&r.board.length===7&&r.board.every(m=>m.health>0)&&!r.used&&["budget","refresh-unavailable"].includes(o.stop?.stopReason));
   if(actualUses.has([r.seat,r.round,r.power].join("|"))){power.strictGeorgeReasons.sameTurnActivation=(power.strictGeorgeReasons.sameTurnActivation??0)+1;continue;}
   strictGames.add(g.seed);strictByProfile[r.profile]=(strictByProfile[r.profile]??0)+1;
   strictOptions.push({seed:g.seed,seat:r.seat,profile:r.profile,round:r.round,price:o.quote.cost,stop:o.stop.stopReason,targets:certified.map(c=>c.id),actualBattle:o.actualBattle??null});
  }
 }
 const independent=[...strictGames].sort((a,b)=>a-b),coveredProfiles=PROFILES.filter(p=>strictByProfile[p]>0);
 return {games:rows.length,phases,windows,activations,powers,otherGeorge,primary:{strictWindows:strictOptions.length,independentGames:independent.length,seeds:independent,coveredProfiles,byProfile:strictByProfile,options:strictOptions,passesStrict:independent.length>=12&&coveredProfiles.length===7},promotion:false};
}
