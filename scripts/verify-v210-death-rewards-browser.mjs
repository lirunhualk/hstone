/** Actual local launcher: Lucky Tabby and Stormcoil actual fees, two battles, cumulative progress and reward. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getTrinketProgressText} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V209_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v209.ts";
import {S15_V210_ROSTER_VERSION as NEW,deathRewardTrinketRules} from "../lib/game/s15-rotation-v210.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const L="lesser-trinket-bg30-magicitem-931",M="lesser-trinket-bg35-magicitem-302";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function body(id,key,overrides={}){
 const d=getMinionDefinition(id);
 return {kind:"minion",instanceId:key,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,tribe:d.tribe,tribes:[...(d.tribes??(d.tribe==="neutral"?[]:[d.tribe]))],associatedTribes:[...(d.associatedTribes??[])],effectSupport:d.effectSupport??"complete",sellValue:d.sellValue??1,attack:d.attack,health:d.health,golden:false,taunt:d.taunt===true,divineShield:d.divineShield===true,reborn:d.reborn===true,stealth:d.stealth===true,poisonous:d.poisonous===true,venomous:d.venomous===true,windfury:d.windfury===true,cleave:d.cleave===true,alwaysAttacksLowestAttack:d.alwaysAttacksLowestAttack===true,description:d.description,whereverAttackBonus:0,whereverHealthBonus:0,astralAutomatonSummoned:false,ancientSoulFriendlyDeaths:0,effectCounters:{},bloodGemAttack:0,bloodGemHealth:0,temporaryAttack:0,temporaryHealth:0,temporaryTaunt:false,temporaryDivineShield:false,temporaryCrabDeathrattles:0,temporaryGoldenCrabDeathrattles:0,grantsTripleReward:false,poolCopies:0,attachments:[],...overrides};
}
function clean(x){return JSON.parse(JSON.stringify(x));}
function fixture(version,ID){
 let s;for(let i=0;i<128;i++){const q=createGame((0x242a00+Math.imul(i,0x9e3779b1))>>>0,1000,F,version);if(q.activeTribes.includes("beast")&&q.activeTribes.includes("mech")){s=q;break;}}assert.ok(s);
 for(let i=0;i<s.players.length;i++){const p=s.players[i];p.alive=i<2;p.health=i<2?1000:0;p.armor=0;p.eliminatedRound=i<2?undefined:1;p.heroId=null;p.heroPowerId=null;p.heroPowerCounters={};p.gold=0;p.freeRefreshes=0;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.hand=[];p.board=[];p.trinketIds=[];p.trinketCounters={};}
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";const p=s.players[0];
 p.tavernTier=3;p.board=Array.from({length:3},(_,i)=>body((ID===L?["BG26_802","s15-BG_CFM_315","s15-BG37_325"]:["s15-BG_BOT_911","BG26_146","BGS_071"])[i],"r242-ui-death-"+i,{attack:0,health:1,taunt:true,divineShield:false,reborn:false}));
 s.players[1].board=[body("BG29_611","r242-ui-wall",{attack:100,health:10000,taunt:true,divineShield:false})];
 const d=getTrinketDefinition(ID,version),rule=deathRewardTrinketRules(d.cardId,version);p.gold=rule.cost;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r242-ui-"+ID,playerId:p.id,sourceInstanceId:"r242-ui",trinketTier:"lesser",optionIds:[ID,...trinketsForTier("lesser",null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(version,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].trinketCounters[ID],0);
 let t=acquired;const expected=[];
 for(let i=1;i<=2;i++){
  const combat=gameReducer(t,{type:"END_TURN"});assert.equal(combat.phase,"combat");const battle=combat.lastBattle;assert.equal(battle.events.filter(x=>x.type==="death"&&x.actorPlayerId===p.id).length,3);
  const rewards=battle.events.filter(x=>x.type==="cardGain"&&x.actorInstanceId===ID);assert.equal(rewards.length,version===NEW&&i===2?1:0);
  if(rewards.length){assert.equal(rewards[0].cardGainResult,"added");assert.equal(rewards[0].minion.poolCopies,0);}
  t=gameReducer(combat,{type:"CONTINUE"});assert.equal(t.phase,"recruit");
  const progress=version===NEW?(i*3)%rule.threshold:0;assert.equal(t.players[0].trinketCounters[ID],progress);expected.push({combat,t,rewards,progress});const normalized=normalizePersistedGameState(clean(t));assert.ok(normalized);t=normalized;
 }
 return {model,acquired,version,ID,cardId:d.cardId,name:d.name,cost:rule.cost,rule,description:d.description,expected};
}
const models=[NEW,OLD].flatMap(v=>[fixture(v,L),fixture(v,M)]);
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
 console.log("R242_TOUCH_DRAWER "+JSON.stringify({visible,...state}));return {open,close};
}
async function closeActualDrawer(ctx){
 const state=await drawerState(ctx);
 if(state.open){await ctx.press(state.close);await ctx.page.locator('.info-panel[data-open="false"]').waitFor();const closed=await drawerState(ctx);assert.equal(closed.open,false);}
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width<500;
  async function open(model){
   const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,model})=>{
    window.__r242ActualGameSaveWrites=[];
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){const result=original.call(this,k,v);if(this===localStorage&&k===key)window.__r242ActualGameSaveWrites.push(String(v));return result;};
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
   if(f.version===NEW){const shot=await option.screenshot({type:"jpeg",quality:72}),tag=`R242_CARD_SCREEN_${viewport.width}_${f.ID===L?"TABBY":"STORMCOIL"}`,bytes=shot.toString("base64");console.log(tag+"_BEGIN "+createHash("sha256").update(shot).digest("hex")+" "+shot.length);for(let k=0;k<bytes.length;k+=10000)console.log(bytes.slice(k,k+10000));console.log(tag+"_END");}
   await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID:f.ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});assert.deepEqual((await ctx.saved()).players[0],clean(f.acquired.players[0]));
   let native=f.acquired;
   for(let i=0;i<2;i++){
    if(touch)await closeActualDrawer(ctx);await ctx.press(page.getByTestId("end-turn"));native=gameReducer(native,{type:"END_TURN"});assert.equal(native.phase,"combat");
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.phase==="combat",key,{timeout:30000});const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});assert.deepEqual((await ctx.saved()).players[0],clean(native.players[0]));
    const combatSaved=await ctx.saved(),events=combatSaved.lastBattle.events.filter(x=>x.type==="cardGain"&&x.actorInstanceId===f.ID);assert.deepEqual(events,clean(f.expected[i].rewards));
    if(touch)await closeActualDrawer(ctx);await ctx.press(result);native=gameReducer(native,{type:"CONTINUE"});await page.waitForFunction(({key,round})=>{const s=JSON.parse(localStorage.getItem(key));return s.phase==="recruit"&&s.round===round;},{key,round:native.round},{timeout:30000});
    const post=await ctx.saved();assert.deepEqual(post.players[0],clean(native.players[0]));assert.equal(post.players[0].trinketCounters[f.ID],f.expected[i].progress);
    await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});const status=await overview.innerText();assert.ok(status.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));const progress=getTrinketProgressText(native.players[0],f.ID,f.version);if(f.version===NEW){assert.ok(progress&&status.includes(progress));}else assert.equal(progress,null);
    await ctx.press(page.getByTestId("close-lobby-overview"));const normalized=normalizedReload(post),expected=clean(normalized);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});
    await page.getByTestId("end-turn").waitFor({timeout:30000});
    // Waiting for a visible button is not a proof that the restored active save was written.
    // Require an actual storage write from the app and complete structural equality to the native read-save result.
    await page.waitForFunction(({key,expected})=>{
     const canonical=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
     const actual=localStorage.getItem(key),wanted=canonical(expected);
     return !!actual&&canonical(JSON.parse(actual))===wanted&&window.__r242ActualGameSaveWrites.some(v=>canonical(JSON.parse(v))===wanted);
    },{key,expected},{timeout:20000});
    const reloaded=await ctx.saved();assert.deepEqual(reloaded,expected);
    const actualWrites=await page.evaluate(()=>window.__r242ActualGameSaveWrites.length);
    assert.ok(actualWrites>0);console.log("R242_RELOAD_WRITE "+JSON.stringify({viewport:viewport.width,id:f.ID,version:f.version,round:reloaded.round,actualWrites,exactWholeState:true}));native=normalized;
   }
   assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();results.push({viewport,version:f.version,id:f.ID,actualFee:f.cost,actualDeaths:[3,3],actualProgress:f.expected.map(x=>x.progress),actualRewards:f.expected.map(x=>x.rewards.length),actualBattleContinueAndReload:true,actualArtwork:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
