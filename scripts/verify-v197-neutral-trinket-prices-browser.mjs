/** Actual local launcher: native base cost, both official artworks, saved acquisitions. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {getTrinketDefinition,trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V196_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v196.ts";
import {S15_V197_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v197.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ANVIL="greater-trinket-bg30-magicitem-403",EYE="lesser-trinket-bg30-magicitem-981",NEUTRAL="frostlamp-snow-courier";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,id){
 let s=createGame(0x228920,undefined,F,version);const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];assert.ok(s.pool[NEUTRAL]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[NEUTRAL]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,NEUTRAL);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.definitionId===NEUTRAL);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 const d=getTrinketDefinition(id,version),cost=version===OLD?4:id===ANVIL?1:2;
 s.round=d.tier==="greater"?9:6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=cost;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r228-ui-"+id,playerId:s.players[0].id,sourceInstanceId:"r228-ui-source",trinketTier:d.tier,optionIds:[id,...trinketsForTier(d.tier,null).filter(x=>x.id!==id&&x.associatedTribes.length===0&&isV170TrinketAvailable(version,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:id});
 assert.equal(acquired.players[0].gold,0);assert.ok(acquired.players[0].trinketIds.includes(id));assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 return {model,acquired,id,version,cost,cardId:d.cardId,name:d.name};
}
const models=[fixture(NEW,ANVIL),fixture(NEW,EYE),fixture(OLD,ANVIL),fixture(OLD,EYE)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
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
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+f.id+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp(f.name+".*"+f.cost+" 枚铸币"));assert.match(label,/没有类型/);
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
   await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:f.id,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(id),{key,id:f.id},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   const actual=await ctx.saved();assert.deepEqual(actual.players[0],f.acquired.players[0]);assert.equal(actual.players[0].gold,0);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.match(await overview.innerText(),new RegExp(f.name+"[\\s\\S]*没有类型"));await ctx.press(page.getByTestId("close-lobby-overview"));
   await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(({key,id,name})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(id)&&document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label")?.includes(name),{key,id:f.id,name:f.name},{timeout:30000});
   assert.deepEqual((await ctx.saved()).players[0],actual.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,card:f.name,actualPrice:f.cost,actualArtwork:true,actualReload:true});
  }
  if(viewport.width===1368)for(const f of models){const missing=structuredClone(f.model);missing.players[0].gold=f.cost-1;const c=await open(missing),option=c.page.locator('[data-trinket-option-id="'+f.id+'"]');await option.waitFor();assert.equal(await option.getAttribute("data-affordable"),"false");await c.page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor();await c.press(option);assert.ok(await c.page.getByTestId("confirm-trinket-choice").isDisabled());assert.equal((await c.saved()).players[0].gold,f.cost-1);await c.context.close();}
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
