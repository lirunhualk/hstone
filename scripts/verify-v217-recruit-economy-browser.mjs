/** Actual local launcher: Bob-blehead, Rockin Music Box, Reflective Pendant actual paid/free acquisitions, physical/shared and generated rewards, reloads. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getRefreshCost} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V216_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v216.ts";
import {S15_V217_ROSTER_VERSION as NEW,recruitEconomyPrice,bobBleheadGold} from "../lib/game/s15-rotation-v217.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const C="lesser-trinket-bg30-magicitem-998",S="lesser-trinket-bg30-magicitem-430",W="lesser-trinket-bg30-magicitem-706";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function body(id,key,overrides={}){
 const d=getMinionDefinition(id);
 return {kind:"minion",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,tribe:d.tribe,tribes:[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe]))],associatedTribes:[...(d.associatedTribes??[])],effectSupport:d.effectSupport??"complete",sellValue:d.sellValue??1,attack:d.attack,health:d.health,golden:false,taunt:d.taunt===true,divineShield:d.divineShield===true,reborn:d.reborn===true,stealth:d.stealth===true,poisonous:d.poisonous===true,venomous:d.venomous===true,windfury:d.windfury===true,cleave:d.cleave===true,alwaysAttacksLowestAttack:d.alwaysAttacksLowestAttack===true,description:d.description,whereverAttackBonus:0,whereverHealthBonus:0,astralAutomatonSummoned:false,ancientSoulFriendlyDeaths:0,effectCounters:{},bloodGemAttack:0,bloodGemHealth:0,temporaryAttack:0,temporaryHealth:0,temporaryTaunt:false,temporaryDivineShield:false,temporaryCrabDeathrattles:0,temporaryGoldenCrabDeathrattles:0,grantsTripleReward:false,poolCopies:0,attachments:[],...overrides};
}
function clean(x){return JSON.parse(JSON.stringify(x));}
function handMinions(p){return p.hand.filter(m=>m.kind==="minion");}
function checkReward(s,ID,count){
 const p=s.players[0],ms=handMinions(p);if(ID===C){assert.equal(ms.length,0);assert.ok(p.shop.every(m=>m.tier>=3));return;}
 assert.equal(ms.length,count);
 if(ID===S)assert.ok(ms.every(m=>{const d=getMinionDefinition(m.definitionId);return m.poolCopies===1&&(d.battlecry||d.interactiveBattlecry||d.printedMechanics?.includes("BATTLECRY"));}));
 else{const d=getMinionDefinition("BG20_100");assert.ok(ms.every(m=>m.definitionId===d.id&&m.poolCopies===0&&!m.golden&&m.attack===d.attack&&m.health===d.health&&m.attachments.length===0&&m.bloodGemAttack===0));}
}
function fixture(version,ID){
 const s=createGame(2027817896,1000,F,version);assert.ok(s.activeTribes.includes("quilboar"));
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.armor=0;p.gold=0;p.freeRefreshes=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];p.board=[];p.trinketIds=[];p.trinketCounters={};}
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";const p=s.players[0];p.tavernTier=4;
 p.board=[body("BG20_100","r249-ui-source",{golden:true,attack:99,health:88,bloodGemAttack:20,bloodGemHealth:30})];
 const d=getTrinketDefinition(ID,version),cost=recruitEconomyPrice(d.cardId,version),count=1,bonus=ID===C?bobBleheadGold(version):0;p.gold=cost+count;assert.equal(getRefreshCost(s,p.id),1);
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r249-ui-"+ID,playerId:p.id,sourceInstanceId:"r249-ui",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(version,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");
 const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(acquired.players[0].gold,count+bonus);assert.equal(acquired.players[0].goldSpentThisTurn,cost);assert.equal(acquired.players[0].trinketCounters[ID],0);checkReward(acquired,ID,1);
 if(ID===S){const m=handMinions(acquired.players[0])[0];assert.equal(m.poolCopies,1);
  // Resolving the human choice also resolves legitimate AI Trinket offers. Count every physical claim of this exact identity, not only the human card.
  const physical=x=>x.players.flatMap(p=>[...p.board,...p.hand,...p.shop]).filter(c=>c.kind==="minion"&&c.definitionId===m.definitionId).reduce((n,c)=>n+c.poolCopies,0);
  assert.equal(model.pool[m.definitionId]-acquired.pool[m.definitionId],physical(acquired)-physical(model));assert.ok(physical(acquired)-physical(model)>=1);
 }
 if(ID===W)assert.deepEqual(acquired.pool,model.pool);
 const refreshed=gameReducer(acquired,{type:"REFRESH_SHOP"});assert.equal(refreshed.players[0].gold,bonus);if(ID===C)assert.ok(refreshed.players[0].shop.length>0&&refreshed.players[0].shop.every(m=>m.tier>=3&&m.tier<=4&&m.poolCopies===1));
 const combat=gameReducer(refreshed,{type:"END_TURN"});assert.equal(combat.phase,"combat");const post=gameReducer(combat,{type:"CONTINUE"});assert.equal(post.phase,"recruit");checkReward(post,ID,2);
 return {model,acquired,version,ID,cardId:d.cardId,name:d.name,cost,count,bonus,description:d.description};
}
const models=[NEW,OLD].flatMap(v=>[fixture(v,C),fixture(v,S),fixture(v,W)]);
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
 console.log("R249_TOUCH_DRAWER "+JSON.stringify({visible,...state}));return {open,close};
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
  return !!actual&&canonical(JSON.parse(actual))===wanted&&window.__r249ActualGameSaveWrites.some(v=>canonical(JSON.parse(v))===wanted);
 },{key,expected},{timeout:20000});
 assert.deepEqual(await ctx.saved(),expected);
 const actualWrites=await page.evaluate(()=>window.__r249ActualGameSaveWrites.length);assert.ok(actualWrites>0);
 console.log("R249_RELOAD_WRITE "+JSON.stringify({viewport:viewport.width,id:f.ID,version:f.version,label,actualWrites,exactWholeState:true}));
 return normalized;
}
// Real UI interaction lock, including both transient post-payment handoff stages.
async function beginLockObservation(ctx,f){
 const page=ctx.page,initial=await ctx.saved();
 assert.deepEqual(initial.players[0],clean(f.model.players[0]));
 await page.evaluate(()=>{
  const capture=()=>{
   const stage=document.querySelector('[data-testid="trinket-choice-presentation"]')?.getAttribute("data-stage")??document.querySelector('[data-testid="trinket-choice-dialog"]')?.getAttribute("data-stage")??null;
   const row={stage,end:document.querySelector('[data-testid="end-turn"]')?.disabled,refresh:document.querySelector('[data-testid="refresh-shop"]')?.disabled,tavern:document.querySelector('[data-testid="sell-drop-zone"]')?.inert,hand:document.querySelector('[aria-label="手牌"]')?.inert,board:document.querySelector('[data-unit-instance-id="r249-ui-source"]')?.disabled};
   if(!window.__r251LockObservations.some(x=>JSON.stringify(x)===JSON.stringify(row)))window.__r251LockObservations.push(row);
  };
  window.__r251LockObservations=[];capture();
  window.__r251LockObserver=new MutationObserver(capture);
  window.__r251LockObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["data-stage","disabled","inert"]});
 });
 const locked=await page.evaluate(()=>window.__r251LockObservations[0]);
 assert.deepEqual(locked,{stage:"choosing",end:true,refresh:true,tavern:true,hand:true,board:true});
 assert.deepEqual(await ctx.saved(),initial,"blocked choice presentation altered native state before selection");
}
async function verifyLockRelease(ctx,viewport,f){
 const page=ctx.page;
 await page.waitForFunction(()=>{
  const end=document.querySelector('[data-testid="end-turn"]'),refresh=document.querySelector('[data-testid="refresh-shop"]'),tavern=document.querySelector('[data-testid="sell-drop-zone"]'),hand=document.querySelector('[aria-label="手牌"]'),board=document.querySelector('[data-unit-instance-id="r249-ui-source"]');
  return end?.disabled===false&&refresh?.disabled===false&&tavern?.inert===false&&hand?.inert===false&&board?.disabled===false;
 },undefined,{timeout:15000});
 const observed=await page.evaluate(()=>{window.__r251LockObserver.disconnect();return window.__r251LockObservations;});
 for(const stage of ["confirmFocus","effectHandoff"]){
  const rows=observed.filter(x=>x.stage===stage);assert.ok(rows.length>0,"actual transient stage not observed: "+stage);
  for(const row of rows)assert.deepEqual(row,{stage,end:true,refresh:true,tavern:true,hand:true,board:true});
 }
 console.log("R251_REAL_LOCK "+JSON.stringify({viewport:viewport.width,id:f.ID,version:f.version,pending:true,handoffs:observed.filter(x=>x.stage==="confirmFocus"||x.stage==="effectHandoff"),unlocked:true}));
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
    window.__r249ActualGameSaveWrites=[];
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){const result=original.call(this,k,v);if(this===localStorage&&k===key)window.__r249ActualGameSaveWrites.push(String(v));return result;};
    if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));
   },{key,model});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   return {context,page,errors,press:async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();},saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)};
  }
  for(const f of models){
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+f.ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:f.ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
   if(f.version===NEW){const shot=await option.screenshot({type:"jpeg",quality:72}),tag=`R249_CARD_SCREEN_${viewport.width}_${f.ID===C?"BOB":f.ID===S?"MUSIC":"PENDANT"}`,bytes=shot.toString("base64");console.log(tag+"_BEGIN "+createHash("sha256").update(shot).digest("hex")+" "+shot.length);for(let k=0;k<bytes.length;k+=10000)console.log(bytes.slice(k,k+10000));console.log(tag+"_END");}
   await beginLockObservation(ctx,f);
   await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID:f.ID},{timeout:15000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   await verifyLockRelease(ctx,viewport,f);
   assert.deepEqual((await ctx.saved()).players[0],clean(f.acquired.players[0]));await status(ctx,f);
   if(touch)await closeActualDrawer(ctx);let native=await reloadExact(ctx,await ctx.saved(),viewport,f,"actual-purchase");
   for(let i=0;i<f.count;i++){
    const expected=gameReducer(native,{type:"REFRESH_SHOP"}),wanted=expected.players[0].gold;
    await ctx.press(page.getByTestId("refresh-shop"));
    await page.waitForFunction(({key,wanted})=>JSON.parse(localStorage.getItem(key))?.players[0]?.gold===wanted,{key,wanted},{timeout:20000});
    assert.deepEqual((await ctx.saved()).players[0],clean(expected.players[0]));native=expected;
   }
   const actual=await ctx.saved();assert.equal(actual.players[0].gold,f.bonus);checkReward(actual,f.ID,1);
   if(f.ID===C)assert.ok(actual.players[0].shop.length>0&&actual.players[0].shop.every(m=>m.tier>=3&&m.poolCopies===1));
   const combat=gameReducer(native,{type:"END_TURN"});assert.equal(combat.phase,"combat");
   if(touch)await closeActualDrawer(ctx);await ctx.press(page.getByTestId("end-turn"));await page.waitForFunction(({key})=>JSON.parse(localStorage.getItem(key))?.phase==="combat",{key},{timeout:30000});
   const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});assert.deepEqual((await ctx.saved()).players[0],clean(combat.players[0]));
   if(touch)await closeActualDrawer(ctx);await ctx.press(result);native=gameReducer(combat,{type:"CONTINUE"});await page.waitForFunction(({key,round})=>{const s=JSON.parse(localStorage.getItem(key));return s.phase==="recruit"&&s.round===round;},{key,round:native.round},{timeout:30000});
   const post=await ctx.saved();assert.deepEqual(post.players[0],clean(native.players[0]));checkReward(post,f.ID,2);await status(ctx,f);if(touch)await closeActualDrawer(ctx);await reloadExact(ctx,post,viewport,f,"actual-next-turn");
   assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,id:f.ID,actualFee:f.cost,actualPaidRefreshes:f.count,actualEffectVerified:true,actualArt:true,actualTwoReloads:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
