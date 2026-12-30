/** Actual local launcher: versioned paid trinket, art, hand-cast growth, reload. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTavernSpellDefinition} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V195_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v195.ts";
import {S15_V196_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v196.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="greater-trinket-bg32-magicitem-801t",COIN="tavern-spell-tavern-coin";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version){
 let s;
 for(let i=0;i<128;i++){
  const seed=(0x227900+Math.imul(i,0x9e3779b1))>>>0;
  if(seed>=103780001&&seed<=103782000)continue;
  const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("pirate")){s=n;break;}
 }
 assert.ok(s);const target=Object.keys(s.pool).find(id=>s.pool[id]>0&&(getMinionDefinition(id).tribes??[getMinionDefinition(id).tribe]).includes("pirate"));assert.ok(target);
 let p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[target]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,target);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.definitionId===target);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";p=s.players[0];
 const cost=version===NEW?3:4,threshold=version===NEW?5:6;p.gold=cost;p.hand=[];
 const d=getTavernSpellDefinition(COIN),cards=Array.from({length:threshold},(_,i)=>({kind:"tavernSpell",instanceId:"r227-ui-coin-"+i,definitionId:COIN,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}));
 p.hand.push(...cards);
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r227-ui-heart",playerId:p.id,sourceInstanceId:"r227-ui-source",trinketTier:"greater",optionIds:[ID,...trinketsForTier("greater",null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].tavernSpellAttackBonus,1);assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 return {model,acquired,cards,version,cost,threshold};
}
const models=[fixture(NEW),fixture(OLD)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
async function assertProgress(page,threshold,progress){
 const text=`再从手牌施放${threshold-progress}个酒馆法术后提升`;
 await page.waitForFunction(({key,ID,progress,text})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketCounters[ID]===progress&&document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label")?.includes(text),{key,ID,progress,text},{timeout:30000});
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width<500;
  async function open(model){
   const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   return {context,page,errors,press:async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();},saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)};
  }
  for(const f of models){
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
   await dialog.waitFor({timeout:30000});assert.match(await option.getAttribute("aria-label"),new RegExp("森林之心.*"+f.cost+" 枚铸币.*"+f.threshold+"个"));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
   await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(id=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&/BG32_MagicItem_801t/.test(img.src);},ID,{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   await assertProgress(page,f.threshold,0);assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.match(await overview.innerText(),new RegExp("森林之心[\\s\\S]*再从手牌施放"+f.threshold+"个"));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;
   for(let i=0;i<f.cards.length;i++){
    const c=f.cards[i],held=page.locator('[data-card-instance-id="'+c.instanceId+'"][data-testid^="tavern-spell-card-"]');
    await ctx.press(held);await ctx.press(page.getByTestId("cast-selected-tavern-spell"));
    await page.waitForFunction(({key,id})=>!JSON.parse(localStorage.getItem(key))?.players[0]?.hand.some(c=>c.instanceId===id),{key,id:c.instanceId},{timeout:15000});
    model=gameReducer(model,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});await assertProgress(page,f.threshold,(i+1)%f.threshold);
   }
   const actual=await ctx.saved();assert.deepEqual(actual.players[0],model.players[0]);assert.equal(actual.players[0].tavernSpellAttackBonus,2);assert.equal(actual.players[0].tavernSpellHealthBonus,2);assert.ok(normalizePersistedGameState(actual));
   await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f.threshold,0);assert.deepEqual((await ctx.saved()).players[0],actual.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:f.cost,handCasts:f.threshold,actualArtwork:true,actualBonus:2,actualReload:true});
  }
  if(viewport.width===1368){const old=structuredClone(models[1].model);old.players[0].gold=3;const c=await open(old),option=c.page.locator('[data-trinket-option-id="'+ID+'"]');await option.waitFor();assert.equal(await option.getAttribute("data-affordable"),"false");await c.page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor();await c.press(option);assert.ok(await c.page.getByTestId("confirm-trinket-choice").isDisabled());assert.equal((await c.saved()).players[0].gold,3);await c.context.close();}
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
