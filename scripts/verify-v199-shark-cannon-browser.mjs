/** Actual local launcher: free Shark Cannon, native paid refreshes and persisted 7/10 progress. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getRefreshCost} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V198_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v198.ts";
import {S15_V199_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v199.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="greater-trinket-bg32-magicitem-232",PIRATE="s15-BG37_238";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version){
 let s;
 for(let i=0;i<128;i++){const seed=(0x231900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103820001&&seed<=103822000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("pirate")){s=n;break;}}
 assert.ok(s);const p=s.players[0],inventory={...s.pool};p.gold=30;p.tavernTier=6;p.shop=[];assert.ok(inventory[PIRATE]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[PIRATE]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,PIRATE);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.definitionId===PIRATE);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});s.pool={...inventory,[PIRATE]:inventory[PIRATE]-1};
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";const threshold=version===NEW?7:10;s.players[0].gold=threshold;s.players[0].freeRefreshes=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r231-ui-cannon",playerId:s.players[0].id,sourceInstanceId:"r231-ui-source",trinketTier:"greater",optionIds:[ID,...trinketsForTier("greater",null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,threshold);assert.equal(acquired.players[0].trinketCounters[ID],0);assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 return {model,acquired,version,threshold,body:acquired.players[0].board[0]};
}
const models=[fixture(NEW),fixture(OLD)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
function progressText(t,encoded){const b=Math.floor(encoded/10)+1;return "再花掉"+(t-encoded%10)+"枚铸币后，使你的海盗获得+"+b+"/+"+b;}
// Parent save normalization removes only empty learnedDeathrattles here. Preserve all other raw fields.
function normalizedReload(before){
 const normalized=normalizePersistedGameState(structuredClone(before));assert.ok(normalized);
 function withoutEmptyLearned(value){
  if(Array.isArray(value))return value.map(withoutEmptyLearned);
  if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).filter(([k,v])=>!(value.kind==="minion"&&k==="learnedDeathrattles"&&Array.isArray(v)&&v.length===0)).map(([k,v])=>[k,withoutEmptyLearned(v)]));
  return value;
 }
 assert.deepEqual(normalized.players[0],withoutEmptyLearned(before.players[0]));
 return normalized;
}
async function assertProgress(page,f,encoded){
 if(f.version===NEW)await page.waitForFunction(({key,ID,encoded,text})=>{const label=document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label");return JSON.parse(localStorage.getItem(key))?.players[0]?.trinketCounters[ID]===encoded&&label?.includes(text)&&!label.includes("还剩7枚");},{key,ID,encoded,text:progressText(f.threshold,encoded)},{timeout:30000});
 else await page.waitForFunction(({key,ID,encoded})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketCounters[ID]===encoded&&document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label")?.includes("花掉10枚铸币"),{key,ID,encoded},{timeout:30000});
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
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,/鲨鱼火炮.*0 枚铸币/);assert.ok(label.includes("花掉"+f.threshold+"枚铸币"));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(id=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&/BG32_MagicItem_232/.test(img.src);},ID,{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await assertProgress(page,f,0);assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes("花掉"+f.threshold+"枚铸币"));if(f.version===NEW)assert.ok((await overview.innerText()).includes(progressText(f.threshold,0)));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;
   for(let i=1;i<=f.threshold;i++){
    assert.equal(getRefreshCost(model,model.players[0].id),1);await ctx.press(page.getByTestId("refresh-shop"));model=gameReducer(model,{type:"REFRESH_SHOP"});
    const encoded=i===f.threshold?10:i;await assertProgress(page,f,encoded);assert.deepEqual((await ctx.saved()).players[0],model.players[0]);
    if(i===f.threshold-1){const before=await ctx.saved();await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,encoded);const normalized=normalizedReload(before);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);}
   }
   const actual=await ctx.saved();assert.equal(actual.players[0].gold,0);assert.deepEqual([actual.players[0].board[0].attack,actual.players[0].board[0].health],[f.body.attack+1,f.body.health+1]);const normalized=normalizedReload(actual);assert.ok(await page.getByTestId("refresh-shop").isDisabled());
   await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,10);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:0,actualPaidRefreshes:f.threshold,actualArtwork:true,actualAttackGain:1,actualHealthGain:1,partialAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
