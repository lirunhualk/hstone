/** Actual standard/hero trinket offers at the start of recruit, no policy change. */
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createAiLateGameBenchmarkGame,aiLateGamePoolIdentity} from "./benchmark-ai-late-game.ts";
import {S15_V59_ROSTER_VERSION} from "../lib/game/content.ts";
import {advanceHeadlessGameWithTrinketOfferDiagnostics} from "../lib/game/engine.ts";
import {getTrinketDefinition} from "../lib/game/lobby-systems.ts";

const startSeed=98_520_001,seeds=24;
const byCard:Record<string,{affordable:number;chosen:number;offered:number;chosenLowHealth:number;chosenBoardSize:number;cost:number}>={};
const bySource:Record<string,number>={};
const byProfile:Record<string,number>={};
let picks=0,noChoice=0,ties=0,allOfficial=0,cheapAlternative=0,lowHealth=0,lowHealthCheapAlternative=0,complete=0,truncated=0;
for(let seed=startSeed;seed<startSeed+seeds;seed++){
 let state=createAiLateGameBenchmarkGame("frostlamp",seed,S15_V59_ROSTER_VERSION);
 while(state.phase!=="gameOver"&&state.round<=40){
  state=advanceHeadlessGameWithTrinketOfferDiagnostics(state,o=>{
    bySource[o.source]=(bySource[o.source]??0)+1;byProfile[o.profile]=(byProfile[o.profile]??0)+1;
    const affordable=o.options.filter(x=>x.affordable);
    const chosen=o.options.find(x=>x.id===o.chosenId);
    for(const opt of o.options){
      const item=byCard[opt.id]??={affordable:0,chosen:0,offered:0,chosenLowHealth:0,chosenBoardSize:0,cost:opt.cost};
      item.offered++;item.affordable+=Number(opt.affordable);
      if(opt.id===o.chosenId){item.chosen++;item.chosenLowHealth+=Number(o.healthWithArmor<=15);item.chosenBoardSize+=o.boardSize;}
    }
    if(!chosen){noChoice++;return;}
    if(!chosen.affordable)throw new Error("unaffordable choice");
    picks++;const low=o.healthWithArmor<=15;
    const cheap=affordable.some(opt=>opt.id!==chosen.id&&opt.cost<=chosen.cost-2);
    lowHealth+=Number(low);cheapAlternative+=Number(cheap);lowHealthCheapAlternative+=Number(low&&cheap);
    allOfficial+=Number(affordable.every(opt=>opt.effect==="officialTrinket"));
    ties+=Number(affordable.some(opt=>opt.id!==chosen.id&&opt.score===chosen.score));
  });
 }
 if(state.phase==="gameOver")complete++;else truncated++;
}
const cards=Object.fromEntries(Object.entries(byCard).sort(([a],[b])=>a.localeCompare(b)).map(([id,counts])=>[id,{name:getTrinketDefinition(id).name,...counts}]));
console.log(JSON.stringify({rules:aiLateGamePoolIdentity("frostlamp",S15_V59_ROSTER_VERSION),startSeed,seeds,complete,truncated,scope:"actual start-of-recruit offers on standard and hero/special offer paths; no counterfactual, counts are not independent",engineSha256:createHash("sha256").update(readFileSync(new URL("../lib/game/engine.ts",import.meta.url))).digest("hex"),picks,noChoice,ties,allOfficial,cheapAlternative,lowHealth,lowHealthCheapAlternative,bySource,byProfile,cards},null,2));
if(truncated)process.exitCode=1;
