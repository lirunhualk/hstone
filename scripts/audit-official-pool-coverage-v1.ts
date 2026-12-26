/** Compare an exact current repo's ordinary pool keys with a pinned client
 * data print. This is a coverage map, not server rotation authority. */
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createGame} from "../lib/game/engine.ts";
import {getMinionDefinition,S15_V141_ROSTER_VERSION as LIVE_ROSTER_VERSION,tierSevenDefinitionsForRosterVersion} from "../lib/game/content.ts";
type Card={id:string;name:string;text?:string;type?:string;set?:string;isBattlegroundsPoolMinion?:boolean;isBattlegroundsDuosExclusive?:boolean;techLevel?:number;attack?:number;health?:number;race?:string;races?:string[]};
const [enPath,zhPath]=process.argv.slice(2);
if(!enPath||!zhPath)throw Error("Provide the fixed 260747 enUS and zhCN cards.json files");
function cards(path:string,expected:string):Card[]{
  const bytes=readFileSync(path),sha=createHash("sha256").update(bytes).digest("hex");
  if(sha!==expected)throw Error("Wrong client-data SHA "+path);
  return JSON.parse(bytes.toString("utf8"));
}
const en=cards(enPath,"25e1ab24e5f1fb0da3a7a6259401700b6d585b5d6f2522a099d1f8e9ec116eba");
const zh=new Map(cards(zhPath,"71623ae5469a21917bec06dbbc5acdfbaf09f6f52a33bfd1bc790deb06909e9c").map(c=>[c.id,c]));
if(LIVE_ROSTER_VERSION!=="battlegrounds-36.0.3-247416-s15-mix-v141")throw Error("Use the exact v141 roster for reproduction");
const s=createGame(123,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
const present=new Set(Object.keys(s.pool).map(k=>getMinionDefinition(k).cardId));
const solo=en.filter(c=>c.isBattlegroundsPoolMinion&&c.set==="BATTLEGROUNDS"&&c.type==="MINION"&&!c.isBattlegroundsDuosExclusive&&
  (c.techLevel??0)>=1&&(c.techLevel??0)<=6);
const official=new Set(solo.map(c=>c.id)),missing=solo.filter(c=>!present.has(c.id));
const positiveCounts=new Map<string,number>(),lobbyCoverage:Record<string,number>={};
// Initialization only; these are not benchmark games or outcome trials.
for(let i=1;i<=64;i++){
  const seed=(Math.imul(0x9e3779b9,i)>>>0)||1;
  const init=createGame(seed,undefined,"frostlamp-v2",LIVE_ROSTER_VERSION);
  for(const tribe of init.activeTribes)lobbyCoverage[tribe]=(lobbyCoverage[tribe]??0)+1;
  for(const [key,count] of Object.entries(init.pool))if(count>0)positiveCounts.set(key,(positiveCounts.get(key)??0)+1);
}
const positiveIds=new Set([...positiveCounts.keys()].map(key=>getMinionDefinition(key).cardId));
const officialById=new Map(solo.map(c=>[c.id,c]));
const exactKeys=new Map<string,string[]>();
const statTierMismatches=Object.keys(s.pool).flatMap(key=>{
  const d=getMinionDefinition(key),c=officialById.get(d.cardId);if(!c)return [];
  const keys=exactKeys.get(d.cardId)??[];keys.push(key);exactKeys.set(d.cardId,keys);
  const local=[d.tier,d.attack,d.health],printed=[c.techLevel,c.attack,c.health];
  return JSON.stringify(local)===JSON.stringify(printed)?[]:[{key,cardId:d.cardId,name:c.name,nameZh:zh.get(c.id)?.name,local,printed,positiveInitializationCount:positiveCounts.get(key)??0}];
});
console.log(JSON.stringify({scope:"Compare exact physical ordinary pool registry card IDs from createGame on current v141 against latest flagged HearthstoneJSON ordinary Tier1–6 non-duos, not server availability or verified effects; Aberration mechanic group separate, tier7 and Duos excluded. Existing custom mixed pool cards intentionally not counted as official matching.",
  version:LIVE_ROSTER_VERSION,build:260747,flaggedSoloOrdinary:solo.length,exactMatched:solo.length-missing.length,
  missing:missing.length,missingAberration:missing.filter(c=>c.race==="ABERRATION").length,
  actualOrdinaryKeys:Object.keys(s.pool).length,actualNotMatchingFlaggedIds:[...present].filter(c=>!official.has(c)).sort(),
  tierSevenRegistryCount:tierSevenDefinitionsForRosterVersion(LIVE_ROSTER_VERSION).length,
  statTierMismatchScope:"Matched ordinary CardID registry rows; tuple tier/attack/health. Does not infer effect text correctness or actual availability in every lobby.",
  initializationOnly:{samples:64,seedRule:"unsigned Math.imul(0x9e3779b9,i), i=1..64; no games played",lobbyCoverage,
    exactPositiveMatched:solo.filter(c=>positiveIds.has(c.id)).length,presentButNeverPositive:solo.filter(c=>present.has(c.id)&&!positiveIds.has(c.id)).map(c=>c.id)},
  statTierMismatches,duplicateMatchingCardIds:[...exactKeys].filter(([,keys])=>keys.length>1).map(([cardId,keys])=>({cardId,keys,positiveInitializationCounts:keys.map(key=>positiveCounts.get(key)??0)})),
  missingCards:missing.map(c=>({cardId:c.id,tier:c.techLevel,tribes:c.races??[],name:c.name,nameZh:zh.get(c.id)?.name,textEn:c.text,textZh:zh.get(c.id)?.text}))},null,2));
