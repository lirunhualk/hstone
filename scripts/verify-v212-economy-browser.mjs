/** Actual local launcher: Stuffed Coin Purse and Mysterious Orb actual choices, upgrade and reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getUpgradeCost} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V211_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v211.ts";
import {S15_V212_ROSTER_VERSION as NEW,economyTrinketGold} from "../lib/game/s15-rotation-v212.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const C="lesser-trinket-bg35-magicitem-814",S="lesser-trinket-bg35-magicitem-818";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function clean(x){return JSON.parse(JSON.stringify(x));}
function fixture(version,ID){
 const s=createGame(123,undefined,F,version);
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.armor=0;p.gold=0;p.freeRefreshes=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];p.board=[];p.trinketIds=[];p.trinketCounters={};}
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";const p=s.players[0];p.tavernTier=5;
 const d=getTrinketDefinition(ID,version),gold=economyTrinketGold(d.cardId,version);
 p.gold=getUpgradeCost(s,p.id);
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r244-ui-"+ID,playerId:p.id,sourceInstanceId:"r244-ui",trinketTier:"lesser",optionIds:[ID,...trinketsForTier("lesser",null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(version,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");
 const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,p.gold+(ID===S?gold:0));assert.equal(acquired.players[0].trinketCounters[ID],ID===S?1:0);
 const upgraded=gameReducer(acquired,{type:"UPGRADE_TAVERN"});
 assert.equal(upgraded.players[0].tavernTier,6);
 assert.equal(upgraded.players[0].gold,acquired.players[0].gold-getUpgradeCost(acquired,p.id)+(ID===C?gold:0));
 return {model,acquired,upgraded,version,ID,cardId:d.cardId,name:d.name,cost:0,gold,description:d.description};
}
const models=[NEW,OLD].flatMap(v=>[fixture(v,C),fixture(v,S)]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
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
async function drawerState(ctx){
 const page=ctx.page,panel=page.locator(".info-panel"),close=panel.getByRole("button",{name:"关闭详情面板"});
 const open=(await panel.getAttribute("data-open"))==="true";
 await page.waitForFunction(open=>{const e=document.querySelector(".info-panel"),s=getComputedStyle(e);return e.dataset.open===String(open)&&s.opacity===(open?"1":"0")&&s.pointerEvents===(open?"auto":"none");},open,{timeout:10000});
 const visible=await close.isVisible();
 const state=await close.evaluate(e=>{const panel=e.closest(".info-panel"),s=getComputedStyle(panel),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return {open:panel.dataset.open,aria:e.getAttribute("aria-label"),panelAria:panel.getAttribute("aria-label"),opacity:s.opacity,pointerEvents:s.pointerEvents,transform:s.transform,rect:{x:r.x,y:r.y,width:r.width,height:r.height},viewport:{width:innerWidth,height:innerHeight},hit:hit?.tagName??null,hitClass:typeof hit?.className==="string"?hit.className:null,hitClose:!!hit&&e.contains(hit),centerOutside:x<0||x>=innerWidth||y<0||y>=innerHeight};});
 assert.equal(state.aria,"关闭详情面板");assert.equal(state.panelAria,"随从详情、侦察与战报");assert.equal(state.open,String(open));assert.equal(state.opacity,open?"1":"0");assert.equal(state.pointerEvents,open?"auto":"none");
 assert.equal(state.hitClose,open);if(!open){assert.ok(visible,"closed drawer remains CSS-box visible");assert.ok(state.centerOutside,"closed drawer button is outside viewport");}
 console.log("R244_TOUCH_DRAWER "+JSON.stringify({visible,...state}));return {open,close};
}
async function closeActualDrawer(ctx){
 const state=await drawerState(ctx);
 if(state.open){await ctx.press(state.close);await ctx.page.locator('.info-panel[data-open="false"]').waitFor();const closed=await drawerState(ctx);assert.equal(closed.open,false);}
}
async function reloadExact(ctx,post,viewport,f,label){
 const page=ctx.page,normalized=normalizedReload(post),expected=clean(normalized);
 await page.reload({waitUntil:"domcontentloaded"});
 await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});
 await page.getByTestId("end-turn").waitFor({timeout:30000});
 await page.waitForFunction(({key,expected})=>{
  const canonical=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
  const actual=localStorage.getItem(key),wanted=canonical(expected);
  return !!actual&&canonical(JSON.parse(actual))===wanted&&window.__r244ActualGameSaveWrites.some(v=>canonical(JSON.parse(v))===wanted);
 },{key,expected},{timeout:20000});
 assert.deepEqual(await ctx.saved(),expected);
 const actualWrites=await page.evaluate(()=>window.__r244ActualGameSaveWrites.length);assert.ok(actualWrites>0);
 console.log("R244_RELOAD_WRITE "+JSON.stringify({viewport:viewport.width,id:f.ID,version:f.version,label,actualWrites,exactWholeState:true}));
 return normalized;
}
async function status(ctx,f){
 const page=ctx.page;await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});
 const text=await overview.innerText();assert.ok(text.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
 await ctx.press(page.getByTestId("close-lobby-overview"));
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width<500;
  async function open(model){
   const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,model})=>{
    window.__r244ActualGameSaveWrites=[];
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){const result=original.call(this,k,v);if(this===localStorage&&k===key)window.__r244ActualGameSaveWrites.push(String(v));return result;};
    if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));
   },{key,model});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   return {context,page,errors,press:async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();},saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)};
  }
  for(const f of models){
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+f.ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.includes(String(f.gold)));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:f.ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
   if(f.version===NEW){const shot=await option.screenshot({type:"jpeg",quality:72}),tag=`R244_CARD_SCREEN_${viewport.width}_${f.ID===C?"PURSE":"ORB"}`,bytes=shot.toString("base64");console.log(tag+"_BEGIN "+createHash("sha256").update(shot).digest("hex")+" "+shot.length);for(let k=0;k<bytes.length;k+=10000)console.log(bytes.slice(k,k+10000));console.log(tag+"_END");}
   await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID:f.ID},{timeout:15000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   assert.deepEqual((await ctx.saved()).players[0],clean(f.acquired.players[0]));await status(ctx,f);
   if(touch)await closeActualDrawer(ctx);const native=await reloadExact(ctx,await ctx.saved(),viewport,f,"actual-purchase");assert.deepEqual(ctx.errors,[]);
   const expected=gameReducer(native,{type:"UPGRADE_TAVERN"});
   await ctx.press(page.getByTestId("upgrade-tavern"));
   await page.waitForFunction(({key})=>JSON.parse(localStorage.getItem(key))?.players[0]?.tavernTier===6,{key},{timeout:20000});
   const actual=await ctx.saved();assert.deepEqual(actual.players[0],clean(expected.players[0]));assert.equal(actual.players[0].gold,f.upgraded.players[0].gold);
   await status(ctx,f);if(touch)await closeActualDrawer(ctx);await reloadExact(ctx,actual,viewport,f,"actual-upgrade");
   assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,id:f.ID,actualFee:0,actualGold:f.gold,actualUpgradeTier:6,actualFinalGold:actual.players[0].gold,actualArt:true,actualTwoReloads:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}

