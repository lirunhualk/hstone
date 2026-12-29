/** Real browser and local launcher: actual start, Hero choice, acquire/play, activate once and restore. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer,getHeroPowerActivationQuote} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V182_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v182.ts";
import {S15_V183_ROSTER_VERSION as NEW,S15_RENO_HERO_ID as HERO,S15_RENO_POWER_ID as POWER} from "../lib/game/s15-rotation-v183.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const seed=103481202,legacy=createLobbyGame(seed,undefined,F,OLD),fresh=createLobbyGame(seed,undefined,F,NEW);
assert.ok(fresh.pendingInteraction?.kind==="heroChoice"&&fresh.pendingInteraction.optionIds.includes(HERO));assert.ok(legacy.pendingInteraction?.kind==="heroChoice"&&!legacy.pendingInteraction.optionIds.includes(HERO));
const chosen=gameReducer(fresh,{type:"RESOLVE_INTERACTION",interactionId:fresh.pendingInteraction.interactionId,optionInstanceId:HERO});
assert.equal(chosen.players[0].armor,10);assert.equal(chosen.players[0].heroPowerId,POWER);
const shopIndex=chosen.players[0].shop.findIndex(c=>!getMinionDefinition(c.definitionId).battlecry?.length);assert.ok(shopIndex>=0);
const id=chosen.players[0].shop[shopIndex].instanceId;
const purchased=gameReducer(chosen,{type:"BUY_MINION",shopIndex});const played=gameReducer(purchased,{type:"PLAY_HAND_CARD",cardInstanceId:id});assert.ok(played.players[0].board.some(c=>c.instanceId===id));
const expected=gameReducer(played,{type:"ACTIVATE_HERO_POWER",targetInstanceId:id});
const d=getMinionDefinition("BG34_Giant_067"),twId="reno-browser-timewarp";
let timewarp=structuredClone(chosen);const player=timewarp.players[0];player.gold=0;player.hand=[{...structuredClone(player.shop[0]),kind:"minion",definitionId:d.id,instanceId:twId,cardId:d.cardId,name:d.name,tier:d.tier,tribe:d.tribe,tribes:[...(d.tribes??[])],associatedTribes:[...(d.associatedTribes??[])],description:d.description,attack:d.attack,health:d.health,golden:false,effectSupport:d.effectSupport??"complete",taunt:!!d.taunt,divineShield:!!d.divineShield,reborn:!!d.reborn,stealth:!!d.stealth,poisonous:!!d.poisonous,venomous:!!d.venomous,windfury:!!d.windfury,cleave:!!d.cleave,effectCounters:{},poolCopies:0,poolCopiesByDefinitionId:{},attachments:[],grantsTripleReward:false}];
timewarp=gameReducer(timewarp,{type:"PLAY_HAND_CARD",cardInstanceId:twId});
// Mirror the native load boundary before predicting settlement; normalization removes empty inherited Deathrattles.
timewarp=normalizePersistedGameState(structuredClone(timewarp));assert.ok(timewarp);
const twExpected=gameReducer(timewarp,{type:"ACTIVATE_HERO_POWER",targetInstanceId:twId});assert.ok(twExpected.players[0].board[0].golden);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an existing game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
async function readSave(page){return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);}
async function savedWhere(page,kind,id){await page.waitForFunction(({key,kind,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.[kind]?.some(c=>c.instanceId===id),{key,kind,id},{timeout:20000});}
async function closeDetails(page){const close=page.locator('.info-panel[data-open="true"]').getByRole("button",{name:"关闭详情面板"});if(await close.isVisible())await close.click();}
async function chooseHero(page,id){
 const button=page.locator('.hero-choice-card[data-hero-id="'+id+'"]');await button.waitFor({timeout:30000});await button.click();
 await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.heroId===id,{key,id},{timeout:15000});
 await page.getByTestId("hero-choice-dialog").waitFor({state:"hidden",timeout:30000});
}
async function activate(page,targetId,before,after){
 await closeDetails(page);const power=page.getByTestId("human-hero-power"),target=page.locator('[data-unit-instance-id="'+targetId+'"][data-testid^="friendly-unit-"]');
 await target.waitFor({timeout:30000});
 await page.waitForFunction(()=>{const button=document.querySelector('button[data-testid="human-hero-power"]');return button&&!button.disabled;},null,{timeout:20000});
 // Existing <=1100px HUD intentionally hides detail spans. Their exact text is still
 // present and the accessible name/title exposes it while the button remains clickable.
 assert.match(await power.textContent(),/0 币/);assert.match(await power.textContent(),/本局尚可使用1次/);
 assert.match(await power.getAttribute("aria-label"),/费用 0 金币.*本局尚可使用1次/);
 assert.match(await power.getAttribute("title"),/0 金币/);
 if(page.viewportSize().width>1100){assert.match(await power.innerText(),/0 币/);assert.match(await power.innerText(),/本局尚可使用1次/);}
 const expectedIds=before.players[0].board.filter(c=>getHeroPowerActivationQuote(before,before.players[0].id,c.instanceId)?.usable).map(c=>c.instanceId);
 await power.click();await target.waitFor({timeout:10000});
 await page.waitForFunction(()=>document.querySelectorAll(".is-hero-power-target").length>0,null,{timeout:10000});
 const ids=await page.locator(".is-hero-power-target").evaluateAll(xs=>xs.map(x=>x.dataset.unitInstanceId));assert.deepEqual(ids.sort(),expectedIds.sort());
 await target.click();await page.waitForFunction(({key,targetId})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.heroPowerCounters?.renoUsed===1&&p.board.some(c=>c.instanceId===targetId&&c.golden);},{key,targetId},{timeout:15000});
 const settled=await readSave(page);const model=after.players[0],actual=settled.players[0];const a=actual.board.find(c=>c.instanceId===targetId),b=model.board.find(c=>c.instanceId===targetId);
 assert.deepEqual(a,b);assert.equal(actual.gold,model.gold);assert.equal(actual.goldSpentThisTurn,model.goldSpentThisTurn);assert.deepEqual(actual.hand,model.hand);assert.deepEqual(settled.pool,after.pool);
 await page.reload({waitUntil:"domcontentloaded"});await target.waitFor({timeout:30000});assert.match(await target.innerText(),/金色/);
 await page.getByTestId("human-hero-power").waitFor({timeout:10000});assert.match(await power.textContent(),/本局已使用/);assert.match(await power.getAttribute("aria-label"),/本局已使用/);assert.equal(await power.getAttribute("title"),"本局已使用英雄技能");
 if(page.viewportSize().width>1100)assert.match(await power.innerText(),/本局已使用/);
 assert.equal(await power.evaluate(x=>x.tagName),"DIV");
 assert.equal((await readSave(page)).players[0].heroPowerCounters.renoUsed,1);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");
 return {id:targetId,stats:[a.attack,a.health],gold:actual.gold,used:actual.heroPowerCounters.renoUsed,targetIds:ids};
}
async function start(page){
 await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});await page.getByText(/S15渐进卡池 v183/).first().waitFor({timeout:30000});
 await page.evaluate(seed=>{const b=document.querySelector('[data-testid="start-game"]');b.addEventListener("click",()=>{const original=Date.now;Date.now=()=>seed;setTimeout(()=>{Date.now=original;},0);},{once:true,capture:true});},seed);
 await page.getByTestId("start-game").click();await page.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});
 assert.equal((await readSave(page)).seed,seed);
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768}]){
  const errors=[];
  const context=await browser.newContext({viewport,reducedMotion:"reduce"}),page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
  await start(page);await chooseHero(page,HERO);assert.equal((await readSave(page)).players[0].armor,10);
  const card=page.locator('[data-unit-instance-id="'+id+'"][data-testid^="shop-card-"]');await card.waitFor({timeout:30000});await card.click();await page.getByTestId("buy-selected").click();await savedWhere(page,"hand",id);
  const held=page.locator('[data-unit-instance-id="'+id+'"][data-testid^="hand-card-"]');await held.waitFor({timeout:10000});await held.click();await page.getByTestId("play-selected").click();await savedWhere(page,"board",id);
  const ordinary=await activate(page,id,played,expected);await context.close();
  const tw=await browser.newContext({viewport,reducedMotion:"reduce"}),p=await tw.newPage();p.on("pageerror",e=>errors.push(String(e)));await p.addInitScript(({key,timewarp})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(timewarp));},{key,timewarp});
  await p.goto(GAME_URL,{waitUntil:"domcontentloaded"});const warped=await activate(p,twId,timewarp,twExpected);await tw.close();
  const old=await browser.newContext({viewport,reducedMotion:"reduce"}),q=await old.newPage();q.on("pageerror",e=>errors.push(String(e)));await q.addInitScript(({key,legacy})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(legacy));},{key,legacy});await q.goto(GAME_URL,{waitUntil:"domcontentloaded"});
  await q.locator(".hero-choice-card").first().waitFor({timeout:30000});const oldIds=await q.locator(".hero-choice-card").evaluateAll(xs=>xs.map(x=>x.dataset.heroId));assert.deepEqual(oldIds,legacy.pendingInteraction.optionIds);await chooseHero(q,oldIds[0]);await q.reload({waitUntil:"domcontentloaded"});assert.equal((await readSave(q)).contentVersion,OLD);await old.close();
  assert.deepEqual(errors,[]);results.push({viewport,newVersion:NEW,actualNewHeroChoice:true,nativeOrdinaryPurchaseAndPlay:true,ordinary,timewarp:warped,oldVersion:OLD,oldOfferPreserved:true,errors});console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,seed,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
