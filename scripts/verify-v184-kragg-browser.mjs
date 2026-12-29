/** Real local launcher at the original save origin: choose Kragg and spend bank. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V183_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v183.ts";
import {S15_V184_ROSTER_VERSION as NEW,S15_KRAGG_HERO_ID as HERO,S15_KRAGG_POWER_ID as POWER} from "../lib/game/s15-rotation-v184.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
let seed,fresh,chosen;
for(let i=0;i<180;i++){
  const k=(0x184b00+Math.imul(i,0x9e3779b1))>>>0,s=createLobbyGame(k,undefined,F,NEW);
  if(s.pendingInteraction?.kind!=="heroChoice"||!s.pendingInteraction.optionIds.includes(HERO))continue;
  const c=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});
  if(c.pendingInteraction)continue;
  seed=k;fresh=s;chosen=c;break;
}
assert.ok(seed&&fresh&&chosen);const legacy=createLobbyGame(seed,undefined,F,OLD);
assert.ok(legacy.pendingInteraction?.kind==="heroChoice"&&!legacy.pendingInteraction.optionIds.includes(HERO));
assert.equal(chosen.players[0].armor,14);assert.equal(chosen.players[0].heroPowerId,POWER);
const earlyExpected=gameReducer(chosen,{type:"ACTIVATE_HERO_POWER"});
let late=structuredClone(chosen);late.round=12;late.players[0].heroPowerCounters.kraggBonus=11;late.players[0].gold=8;late.players[0].maxGold=10;
late=normalizePersistedGameState(late);assert.ok(late);
const lateExpected=gameReducer(late,{type:"ACTIVATE_HERO_POWER"});assert.equal(lateExpected.players[0].gold,21);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
const readSave=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),results=[];
async function seeded(page,s){await page.addInitScript(({key,s})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(s));},{key,s});await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});}
async function chooseHero(page,id){
  const button=page.locator('.hero-choice-card[data-hero-id="'+id+'"]');await button.waitFor({timeout:30000});await button.click();
  await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.heroId===id,{key,id},{timeout:15000});
  await page.getByTestId("hero-choice-dialog").waitFor({state:"hidden",timeout:30000});
}
async function start(page){
  await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});await page.getByText(/S15渐进卡池 v184/).first().waitFor({timeout:30000});
  await page.evaluate(seed=>{const b=document.querySelector('[data-testid="start-game"]');b.addEventListener("click",()=>{const original=Date.now;Date.now=()=>seed;setTimeout(()=>{Date.now=original;},0);},{once:true,capture:true});},seed);
  await page.getByTestId("start-game").click();await page.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});
  assert.equal((await readSave(page)).seed,seed);
}
async function activate(page,expected,amount,touch=false){
  const power=page.getByTestId("human-hero-power"),gold=page.getByTestId("human-gold");
  await page.waitForFunction(({key,powerId,amount})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];const button=document.querySelector('button[data-testid="human-hero-power"]');return p?.heroPowerId===powerId&&p.heroPowerCounters?.kraggBonus===amount-2&&button&&!button.disabled&&button.textContent.includes("可获得"+amount+"枚铸币");},{key,powerId:POWER,amount},{timeout:30000});
  assert.match(await power.innerText(),new RegExp("可获得"+amount+"枚铸币"));assert.match(await power.innerText(),/0 币/);
  assert.match(await power.getAttribute("aria-label"),/费用 0 金币/);
  if(touch)await power.tap();else await power.click();
  const model=expected.players[0];await page.waitForFunction(({key,gold})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.heroPowerCounters?.kraggUsed===1&&p.gold===gold;},{key,gold:model.gold},{timeout:15000});
  await page.waitForFunction(value=>document.querySelector('[data-testid="human-gold"]')?.getAttribute("data-displayed-gold")===String(value),model.gold,{timeout:20000});
  const actual=(await readSave(page)).players[0];assert.equal(actual.gold,model.gold);assert.equal(actual.maxGold,model.maxGold);assert.equal(actual.goldSpentThisTurn,model.goldSpentThisTurn);
  assert.equal(actual.heroPowerCounters.kraggUsed,1);assert.equal(await page.locator(".is-hero-power-target").count(),0);
  await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(({key,gold})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];const e=document.querySelector('[data-testid="human-hero-power"]');return p?.heroPowerCounters?.kraggUsed===1&&p.gold===gold&&e?.tagName==="DIV"&&e.getAttribute("title")==="本局已使用英雄技能";},{key,gold:model.gold},{timeout:30000});
  assert.match(await power.innerText(),/本局已使用/);assert.equal(await power.evaluate(x=>x.tagName),"DIV");assert.equal(await power.getAttribute("title"),"本局已使用英雄技能");
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.equal((await readSave(page)).players[0].gold,model.gold);
  const uiGold=await gold.getAttribute("data-displayed-gold");assert.equal(uiGold,String(model.gold));
  return {gain:amount,gold:actual.gold,maxGold:actual.maxGold,goldSpent:actual.goldSpentThisTurn,used:actual.heroPowerCounters.kraggUsed,visible:true,targetless:true,restored:true,touch};
}
let browser;
try{
  browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
  const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
  for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
    const touch=viewport.width===390,errors=[],options={viewport,reducedMotion:"reduce",hasTouch:touch,isMobile:touch};
    const context=await browser.newContext(options),page=await context.newPage();page.on("pageerror",e=>errors.push(String(e)));
    await start(page);await chooseHero(page,HERO);assert.equal((await readSave(page)).players[0].armor,14);const early=await activate(page,earlyExpected,2,touch);await context.close();
    const c=await browser.newContext(options),p=await c.newPage();p.on("pageerror",e=>errors.push(String(e)));await seeded(p,late);const bank=await activate(p,lateExpected,13,touch);await c.close();
    const old=await browser.newContext(options),q=await old.newPage();q.on("pageerror",e=>errors.push(String(e)));await seeded(q,legacy);
    await q.locator(".hero-choice-card").first().waitFor({timeout:30000});const oldIds=await q.locator(".hero-choice-card").evaluateAll(xs=>xs.map(x=>x.dataset.heroId));
    assert.deepEqual(oldIds,legacy.pendingInteraction.optionIds);await chooseHero(q,oldIds[0]);await q.reload({waitUntil:"domcontentloaded"});
    assert.equal((await readSave(q)).contentVersion,OLD);await old.close();assert.deepEqual(errors,[]);
    results.push({viewport,newVersion:NEW,actualChoice:true,early,bank,oldVersion:OLD,oldOfferPreserved:true,errors});console.error("verified",viewport.width);
  }
  console.log(JSON.stringify({origin:GAME_URL,controlledInitializationSeed:seed,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
