/** Post-registered, descriptive-only read of original observations; never a policy gate. */
export function describeHeroResourceContext(rows){
 const georgeEligible=[],chromie={unused:0,zeroGold:0,positiveGold:0,round9Plus:0,positiveRound9Plus:0,positiveGames:[],positiveProfiles:{},positiveStopReasons:{}};
 const positiveGames=new Set();
 for(const g of rows){
  const actual=new Set(g.observations.filter(o=>o.kind==="activation").map(o=>[o.before.seat,o.before.round,o.before.power].join("|")));
  for(const o of g.observations){
   if(o.kind!=="stop")continue;const s=o.snapshot;
   if(o.george?.eligible)georgeEligible.push({seed:g.seed,seat:s.seat,profile:s.profile,round:s.round,gold:s.gold,stop:o.stop.stopReason,initialGeorge:s.seat===g.georgeSeat,permanentShields:s.board.filter(m=>m.shield&&!m.temporaryShield).length,boardSize:s.board.length,legalTargets:o.george.options.filter(x=>x.quote).length,candidateTargets:o.george.options.filter(x=>x.candidate).map(x=>({body:s.board.find(m=>m.id===x.id),probe:x}))});
   if(s.power!=="hero-power-bg34_hero_001p"||!o.quote?.affordable||!o.quote?.usable||s.used||actual.has([s.seat,s.round,s.power].join("|")))continue;
   chromie.unused++;chromie.round9Plus+=Number(s.round>=9);
   if(s.gold===0){chromie.zeroGold++;continue;}
   if(s.gold>0){chromie.positiveGold++;chromie.positiveRound9Plus+=Number(s.round>=9);positiveGames.add(g.seed);chromie.positiveProfiles[s.profile]=(chromie.positiveProfiles[s.profile]??0)+1;const why=o.stop?.stopReason??"unknown";chromie.positiveStopReasons[why]=(chromie.positiveStopReasons[why]??0)+1;}
  }
 }
 chromie.positiveGames=[...positiveGames].sort((a,b)=>a-b);
 return {label:"post-registered descriptive context only; does not modify frozen primary qualification",georgeEligible,chromie};
}
