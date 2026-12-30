/** Actual local launcher: Bubble Crown and Archaic Scroll actual fees, spell threshold crosses, pool rewards and reloads. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getTrinketProgressText,getTavernSpellDefinition} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V210_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v210.ts";
import {S15_V211_ROSTER_VERSION as NEW,spellThresholdTrinketRules} from "../lib/game/s15-rotation-v211.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const C="lesser-trinket-bg35-magicitem-920",S="lesser-trinket-bg32-magicitem-930";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function body(id,key,overrides={}){
 const d=getMinionDefinition(id);
 return {kind:"minion",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,tribe:d.tribe,tribes:[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe]))],associatedTribes:[...(d.associatedTribes??[])],effectSupport:d.effectSupport??"complete",sellValue:d.sellValue??1,attack:d.attack,health:d.health,golden:false,taunt:d.taunt===true,divineShield:d.divineShield===true,reborn:d.reborn===true,stealth:d.stealth===true,poisonous:d.poisonous===true,venomous:d.venomous===true,windfury:d.windfury===true,cleave:d.cleave===true,alwaysAttacksLowestAttack:d.alwaysAttacksLowestAttack===true,description:d.description,whereverAttackBonus:0,whereverHealthBonus:0,astralAutomatonSummoned:false,ancientSoulFriendlyDeaths:0,effectCounters:{},bloodGemAttack:0,bloodGemHealth:0,temporaryAttack:0,temporaryHealth:0,temporaryTaunt:false,temporaryDivineShield:false,temporaryCrabDeathrattles:0,temporaryGoldenCrabDeathrattles:0,grantsTripleReward:false,poolCopies:0,attachments:[],...overrides};
}
function clean(x){return JSON.parse(JSON.stringify(x));}
function tavern(id,key){const d=getTavernSpellDefinition(id);return {kind:"tavernSpell",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};}
function nativeCoin(s,key){const c=tavern("tavern-spell-tavern-coin",key);s.players[0].hand.push(c);return gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});}
function fixture(version,ID){
 let s=createGame(123,undefined,F,version);assert.ok(s.activeTribes.includes("naga"));
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.armor=0;p.gold=0;p.freeRefreshes=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];p.board=[];p.trinketIds=[];p.trinketCounters={};}
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";const p=s.players[0];
 p.tavernTier=6;p.board=["BG23_002","BG23_009","BG26_505"].map((id,i)=>body(id,"r243-ui-naga-"+i));
 assert.ok(Object.hasOwn(s.pool,"BG30_117"));for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool.BG30_117=1;
 const d=getTrinketDefinition(ID,version),rule=spellThresholdTrinketRules(d.cardId,version);p.gold=rule.cost;
 const first=tavern("tavern-spell-tavern-coin","r243-ui-first");p.hand=[first];
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r243-ui-"+ID,playerId:p.id,sourceInstanceId:"r243-ui",trinketTier:"lesser",optionIds:[ID,...trinketsForTier("lesser",null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(version,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");
 const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].trinketCounters[ID],0);
 const firstCast=gameReducer(acquired,{type:"CAST_TAVERN_SPELL",cardInstanceId:first.instanceId});assert.equal(firstCast.players[0].trinketCounters[ID],1);
 // Separate saved native partial fixture: real reducer applies all prior ordinary hand casts, never set the counter.
 let partial=structuredClone(firstCast);for(let i=1;i<rule.threshold-2;i++)partial=nativeCoin(partial,"r243-precharge-"+i);
 assert.equal(partial.players[0].trinketCounters[ID],rule.threshold-2);assert.equal(partial.players[0].tavernSpellAttackBonus,0);
 const boundary=[tavern("tavern-spell-tavern-coin","r243-ui-penultimate"),tavern("tavern-spell-tavern-coin","r243-ui-cross"),tavern("tavern-spell-shiny-ring","r243-ui-ring")];partial.players[0].hand=boundary;
 partial=normalizePersistedGameState(clean(partial));assert.ok(partial);
 let t=partial;const expected=[];
 for(let i=0;i<boundary.length;i++){
  const before=structuredClone(t);t=gameReducer(t,{type:"CAST_TAVERN_SPELL",cardInstanceId:boundary[i].instanceId});
  assert.equal(t.players[0].trinketCounters[ID],rule.once?Math.min(rule.threshold,rule.threshold-1+i):(rule.threshold-1+i)%rule.threshold);
  const rewards=t.players[0].hand.filter(x=>x.kind==="minion"&&x.definitionId==="BG30_117");
  if(i===0){assert.equal(rewards.length,0);assert.equal(t.players[0].tavernSpellAttackBonus,0);}else if(rule.once){assert.equal(t.players[0].tavernSpellAttackBonus,4);assert.equal(t.players[0].tavernSpellHealthBonus,4);}else{assert.equal(rewards.length,1);assert.equal(rewards[0].poolCopies,1);assert.equal(t.pool.BG30_117,0);}
  if(i===2){const delta=rule.once?5:1;assert.deepEqual(t.players[0].board.map(x=>[x.attack,x.health]),before.players[0].board.map(x=>[x.attack+delta,x.health+delta]));}
  expected.push(t);
 }
 return {model,acquired,first,firstCast,partial,boundary,expected,version,ID,cardId:d.cardId,name:d.name,cost:rule.cost,rule,description:d.description};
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
 console.log("R243_TOUCH_DRAWER "+JSON.stringify({visible,...state}));return {open,close};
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
  return !!actual&&canonical(JSON.parse(actual))===wanted&&window.__r243ActualGameSaveWrites.some(v=>canonical(JSON.parse(v))===wanted);
 },{key,expected},{timeout:20000});
 assert.deepEqual(await ctx.saved(),expected);
 const actualWrites=await page.evaluate(()=>window.__r243ActualGameSaveWrites.length);assert.ok(actualWrites>0);
 console.log("R243_RELOAD_WRITE "+JSON.stringify({viewport:viewport.width,id:f.ID,version:f.version,label,actualWrites,exactWholeState:true}));
 return normalized;
}
async function status(ctx,f,native){
 const page=ctx.page,progress=getTrinketProgressText(native.players[0],f.ID,f.version);
 if(f.version===NEW){assert.ok(progress);await page.waitForFunction(text=>document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label")?.includes(text),progress,{timeout:20000});}else assert.equal(progress,null);
 await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});
 const text=await overview.innerText();assert.ok(text.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));if(progress)assert.ok(text.includes(progress));
 await ctx.press(page.getByTestId("close-lobby-overview"));
}
async function cast(ctx,card,native){
 const page=ctx.page,held=page.locator('[data-card-instance-id="'+card.instanceId+'"][data-testid^="tavern-spell-card-"]');
 await ctx.press(held);await ctx.press(page.getByTestId("cast-selected-tavern-spell"));
 await page.waitForFunction(({key,id})=>!JSON.parse(localStorage.getItem(key))?.players[0]?.hand.some(c=>c.instanceId===id),{key,id:card.instanceId},{timeout:20000});
 const n=gameReducer(native,{type:"CAST_TAVERN_SPELL",cardInstanceId:card.instanceId});assert.deepEqual((await ctx.saved()).players[0],clean(n.players[0]));return n;
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width<500;
  async function open(model){
   const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,model})=>{
    window.__r243ActualGameSaveWrites=[];
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){const result=original.call(this,k,v);if(this===localStorage&&k===key)window.__r243ActualGameSaveWrites.push(String(v));return result;};
    if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));
   },{key,model});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   return {context,page,errors,press:async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();},saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)};
  }
  for(const f of models){
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+f.ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.includes(String(f.rule.threshold)));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:f.ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
   if(f.version===NEW){const shot=await option.screenshot({type:"jpeg",quality:72}),tag=`R243_CARD_SCREEN_${viewport.width}_${f.ID===C?"CROWN":"SCROLL"}`,bytes=shot.toString("base64");console.log(tag+"_BEGIN "+createHash("sha256").update(shot).digest("hex")+" "+shot.length);for(let k=0;k<bytes.length;k+=10000)console.log(bytes.slice(k,k+10000));console.log(tag+"_END");}
   await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID:f.ID},{timeout:15000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   assert.deepEqual((await ctx.saved()).players[0],clean(f.acquired.players[0]));await status(ctx,f,f.acquired);const first=await cast(ctx,f.first,f.acquired);assert.equal(first.players[0].trinketCounters[f.ID],1);await status(ctx,f,first);
   if(touch)await closeActualDrawer(ctx);await reloadExact(ctx,await ctx.saved(),viewport,f,"actual-purchase-first-cast");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   // A separate real native saved partial control made by actual pre-casts, not an edited counter.
   const mid=await open(f.partial),p=mid.page;await p.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await p.getByTestId("end-turn").waitFor({timeout:30000});
   let native=f.partial;await status(mid,f,native);
   for(let i=0;i<f.boundary.length;i++){native=await cast(mid,f.boundary[i],native);assert.deepEqual(native.players[0],f.expected[i].players[0]);await status(mid,f,native);}
   const actual=await mid.saved();assert.equal(actual.players[0].trinketCounters[f.ID],f.rule.once?f.rule.threshold:1);
   assert.equal(actual.players[0].tavernSpellAttackBonus,f.rule.once?4:0);assert.equal(actual.players[0].tavernSpellHealthBonus,f.rule.once?4:0);
   if(!f.rule.once){const reward=actual.players[0].hand.find(x=>x.kind==="minion"&&x.definitionId==="BG30_117");assert.ok(reward&&!reward.golden&&reward.poolCopies===1);assert.equal(actual.pool.BG30_117,0);}
   if(touch)await closeActualDrawer(mid);await reloadExact(mid,actual,viewport,f,"actual-threshold-and-ring");assert.equal(await p.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(mid.errors,[]);await mid.context.close();
   results.push({viewport,version:f.version,id:f.ID,actualFee:f.cost,actualFirstCast:true,actualThresholdBoundaryCasts:3,threshold:f.rule.threshold,actualBonus:f.rule.once?4:0,actualPoolClaim:f.rule.once?0:1,actualArt:true,actualTwoReloads:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
