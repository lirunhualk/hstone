/** Preserve the stage-1 AST auditor/history; annotate only stage-2 audited
 * branches, without treating static counts or function names as coverage. */
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {auditBonusKeywordSites} from "./audit-s15-bonus-keyword-sites.ts";
export function auditBonusKeywordSitesStage2(source:string){
  const prior=auditBonusKeywordSites(source);
  return {...prior,stage:2,stage2RouteNotes:{
    applyBuff:"actual owner + existing living board membership; fresh buff Taunt; explicit conditional shield result",
    buffMinions:"conditional shield only when actual live owner passed; unknown-owner or projected board excluded",
    applyBloodGemStats:"conditional shield only when actual living board owner passed",
    applyTavernSpellEffect:"Fortify, Defender and Tricky Trousers audited; other spell cases remain to verify separately",
    applySpellcraftCastPulse:"Ophidian Staff direct Reborn now observed; other case coverage unchanged",
    resolveDarkmoonPrizePulse:"Holy Light direct shield now observed",
    grantBeetleKeyword:"common actual AI and accepted human target route; branch choice or repeated keyword not counted",
    activateHeroPower:"exact owned transactional clone; buffer rows until successful native commit; tag heroPower",
    cloneHumanActionState:"only top-level actual reducer and pending resolution branches; ordinary cloneState/proposals remain excluded",
    combat:"unchanged stage-1 coverage; direct combat secrets, Rally shield, summons and conditional mirror still incomplete"
  },sites:prior.sites.map(site=>{
    let classification=site.classification;
    if(site.enclosing==="applyTavernSpellEffect"&&site.kind==="write"&&/target\.taunt\s*=\s*!target\.taunt/.test(site.code))
      classification="stage2 observed false to true after native toggle; true to false not a gain";
    if(["applyBuff","buffMinions","applyBloodGemStats"].includes(site.enclosing)&&site.kind==="call"&&/reconcileConditionalMinion\(/.test(site.code))
      classification="stage2 explicit conditional result; requires current actual living board owner";
    if(site.enclosing==="grantBeetleKeyword"&&site.kind==="call"&&/setS15BonusKeywordPresent\(/.test(site.code))
      classification="stage2 shared fresh grant primitive, actual AI/accepted human source/target";
    return {...site,classification};
  })};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const source=readFileSync(new URL("../lib/game/engine.ts",import.meta.url),"utf8");
  console.log(JSON.stringify(auditBonusKeywordSitesStage2(source),null,2));
}
