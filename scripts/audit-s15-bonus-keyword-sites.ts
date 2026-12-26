/** Conservative AST inventory of keyword writes/calls, not semantic coverage.
 * Future card triggers require review of each origin including transaction
 * clones, new bodies, merges, deferred combat retention and conditional flags. */
import ts from "typescript";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {S15_RANDOM_BONUS_KEYWORDS} from "../lib/game/s15-bonus-keywords.ts";

const keySet=new Set<string>(S15_RANDOM_BONUS_KEYWORDS);
const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
const names=new Set(["setS15BonusKeywordPresent","observeRecruitBonusKeywordGain","observeCombatBonusKeywordGain","reconcileConditionalMinion","makeCombatBonusKeywordsPermanent","gainCombatBonusKeywords"]);
type Site={line:number;enclosing:string;kind:string;code:string;classification:string};
function functionName(node:ts.Node):string{
  for(let p:ts.Node|undefined=node.parent;p;p=p.parent){
    if(ts.isFunctionDeclaration(p)&&p.name)return p.name.text;
    if(ts.isMethodDeclaration(p)&&p.name)return p.name.getText();
    if(ts.isVariableDeclaration(p)&&p.initializer&&(ts.isArrowFunction(p.initializer)||ts.isFunctionExpression(p.initializer)))return p.name.getText();
  }
  return "(top-level)";
}
const directReview:Readonly<Record<string,string>>={
  setHeroPowerCounter:"non-keyword dynamic counter; AST false positive",
  setEffectCounter:"non-keyword dynamic counter; AST false positive",
  triggerCombatDamageObservation:"non-keyword dynamic counter; AST false positive",
  triggerAfterAttackKills:"non-keyword dynamic counter; AST false positive",
  addCuratorStickerMinionsToHand:"creation/hand flag, not existing board gain",
  createPutricideCustomUndead:"created merged body/printed flags; not an existing board gain",
  applyTargetedSpellCastTrigger:"recruit caller covered; combat caller still needs explicit observation",
  reconcileConditionalMinion:"some actual callers covered; many unclassified conditional/helper invocations",
  applyBuff:"actual recruit stat/taunt path pending; owner context required",
  applyRecruitEffects:"summoned Taunt: creation versus subsequent grant requires timing review",
  observeTimewarpRecruitSummon:"summon-observer fresh grant candidate; verify timing/identity",
  beginAdaptableBeetleTarget:"actual AI target choice grant pending",
  beginOnPlayMinionChoice:"actual AI choice grant pending",
  applyMagneticSourceToHost:"existing host six flag transfers observed after merge, not new source body",
  grantInvocationKeyword:"recruit and combat native callers observed when return indicates fresh grant",
  applySpellcraftCastPulse:"direct Ophidian Staff Reborn grant pending",
  resolveDarkmoonPrizePulse:"direct target shield grant pending",
  populateHelpfulRefresh:"Tavern offer only, exclude from existing friendly warband",
  applyTavernSpellEffect:"direct Fortify/Defender/toggle Taunt grants pending",
  refreshShop:"Tavern offer keyword changes, not existing friendly warband",
  resolvePendingInteraction:"human accepted target-choice keyword grants pending; handle transactional effect",
  resolveFriendlyAttackedHeroSecrets:"direct actual combat shield grant pending",
  gainCombatBonusKeywords:"central combat enchanting caller observed; audit all callers and direct sources",
  observeTimewarpCombatSummon:"summon observer fresh grant candidate, verify timing",
  applyCombatSummonHeroPower:"summon-time flag; establish creation vs subsequent grant",
  summonCombatMinion:"printed/sourced summon flag; establish creation vs subsequent grant",
  summonPendingBeetles:"spawned Beetle Taunt; creation, not existing body by default",
  triggerRallyOnce:"direct shield gain and persistent mirror; count only actual fresh grant if unified",
  summonBeetlesFromTrinket:"spawned Beetle Taunt; creation, not existing body by default",
  activateHeroPowerMutating:"transactional hero power: event only after accepted commit; shop versus board",
};
function classification(kind:string,name:string,code:string):string{
  if(kind==="call"&&/observe(?:Recruit|Combat)BonusKeywordGain\(/.test(code))return "explicit-observed-site";
  if(kind==="call"&&/setS15BonusKeywordPresent\(/.test(code))return "fresh-flag-primitive; inspect owner/observer";
  if(kind==="call"&&/reconcileConditionalMinion\(/.test(code))return "conditional; inspect actual zone, creation, and return flag";
  if(/makeCombatBonusKeywordsPermanent|retainCombat|applyRetainedCombat|writeback/i.test(name))return "retention/mirror; not automatically a fresh event";
  if(/createMinion|createCombatMinion|cloneMinion|normalize|restore|makeGolden|resolveTriples|create.*Copy/i.test(name))return "creation/copy/merge; inspect whether existing physical body really gains";
  if(/clearTemporary|removeKeyword|resolveRallyKeywordRemoval/i.test(name)||kind==="write"&&/=\s*(?:false|undefined)\b/.test(code))return "loss/expiry; not fresh grant";
  if((kind==="write"||kind==="computed-write")&&Object.hasOwn(directReview,name))return directReview[name];
  if(kind==="object-keyword"||kind==="object-assign")return "object materialization/copy/merge; inspect semantic origin";
  return "review semantic route; not asserted covered";
}
export function auditBonusKeywordSites(source:string){
  const sf=ts.createSourceFile("engine.ts",source,ts.ScriptTarget.Latest,true);
  const sites:Site[]=[];
  let spreads=0;
  const put=(node:ts.Node,kind:string)=>{
    const text=node.getText(sf).replace(/\s+/g," ").slice(0,260);
    const name=functionName(node);
    sites.push({line:sf.getLineAndCharacterOfPosition(node.getStart(sf)).line+1,enclosing:name,kind,code:text,classification:classification(kind,name,text)});
  };
  const textKey=(node:ts.Node)=>ts.isIdentifier(node)||ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)?node.text:null;
  const visit=(n:ts.Node)=>{
    if(ts.isBinaryExpression(n)&&[
      ts.SyntaxKind.EqualsToken,ts.SyntaxKind.BarBarEqualsToken,ts.SyntaxKind.AmpersandAmpersandEqualsToken,ts.SyntaxKind.QuestionQuestionEqualsToken
    ].includes(n.operatorToken.kind)){
      const l=n.left;
      if(ts.isPropertyAccessExpression(l)&&keySet.has(l.name.text))put(n,"write");
      else if(ts.isElementAccessExpression(l)&&l.argumentExpression){
        const arg=l.argumentExpression;
        if(keySet.has(textKey(arg)??"")||/\b(?:keyword|key|keywordProperty)\b/i.test(arg.getText(sf)))put(n,"computed-write");
      }
    }else if(ts.isPropertyAssignment(n)&&keySet.has(textKey(n.name)??""))put(n,"object-keyword");
    else if(ts.isCallExpression(n)){
      if(ts.isIdentifier(n.expression)&&names.has(n.expression.text))put(n,"call");
      if(ts.isPropertyAccessExpression(n.expression)&&n.expression.expression.getText(sf)==="Object"&&n.expression.name.text==="assign")put(n,"object-assign");
    }else if(ts.isSpreadAssignment(n))spreads++;
    ts.forEachChild(n,visit);
  };
  visit(sf);
  const byKind:Record<string,number>={};for(const s of sites)byKind[s.kind]=(byKind[s.kind]??0)+1;
  return {scope:"AST inventory only. Object properties may be printed fields, snapshots, copying, comparisons or real mutation; computed-write is intentionally conservative. Object spread and arbitrary helper aliases are not resolved. Do not count sites as complete event coverage.",sourceSha256:hash(source),byKind,allObjectSpreadAssignments:spreads,sites};
}
if(import.meta.url===pathToFileURL(process.argv[1]??"").href){
  const source=readFileSync(new URL("../lib/game/engine.ts",import.meta.url),"utf8");
  console.log(JSON.stringify(auditBonusKeywordSites(source),null,2));
}
