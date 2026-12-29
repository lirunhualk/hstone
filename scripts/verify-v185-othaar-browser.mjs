/** Original local launcher: real hero choice, R3 targetless cast, real discounted purchase and save. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer,getTavernSpellPurchaseQuote} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V184_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v184.ts";
import {S15_V185_ROSTER_VERSION as NEW,S15_OTHAAR_HERO_ID as HERO,S15_OTHAAR_POWER_ID as POWER} from "../lib/game/s15-rotation-v185.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
let seed,chosen;
for(let i=0;i<180;i++){
  const k=(0x185000+Math.imul(i,0x9e3779b1))>>>0,s=createLobbyGame(k,undefined,F,NEW);
  if(s.pendingInteraction?.kind!=="heroChoice"||!s.pendingInteraction.optionIds.includes(HERO))continue;
  const c=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});
  if(c.pendingInteraction||c.systemEventId!=="system-event-full-house")continue;
  seed=k;chosen=c;break;
}
assert.ok(seed&&chosen);const legacy=createLobbyGame(seed,undefined,F,OLD);
assert.ok(legacy.pendingInteraction?.kind==="heroChoice"&&!legacy.pendingInteraction.optionIds.includes(HERO));
assert.equal(chosen.players[0].armor,15);assert.equal(chosen.players[0].heroPowerId,POWER);
let round3=structuredClone(chosen);
for(let r=1;r<=2;r++){round3=gameReducer(gameReducer(round3,{type:"END_TURN"}),{type:"CONTINUE"});assert.equal(round3.pendingInteraction,null);}
round3=normalizePersistedGameState(round3);assert.ok(round3&&round3.round===3);
const p=round3.players[0];assert.equal(p.nextTavernSpellDiscount,0);
const activated=gameReducer(round3,{type:"ACTIVATE_HERO_POWER"});assert.equal(activated.players[0].nextTavernSpellDiscount,1);
const offers=[p.spellShop,...p.additionalSpellShop].filter(Boolean);
const spellIndex=offers.findIndex(c=>{const q=getTavernSpellPurchaseQuote(round3,p.id,c.instanceId);return q?.currency==="gold"&&q.affordable&&q.cost>0;});
assert.ok(spellIndex>=0);const spell=offers[spellIndex],beforeQuote=getTavernSpellPurchaseQuote(round3,p.id,spell.instanceId),afterQuote=getTavernSpellPurchaseQuote(activated,p.id,spell.instanceId);
assert.equal(beforeQuote.cost-afterQuote.cost,1);
const purchase=gameReducer(activated,{type:"BUY_TAVERN_SPELL",spellInstanceId:spell.instanceId});assert.ok(purchase.players[0].hand.some(c=>c.instanceId===spell.instanceId));assert.equal(purchase.players[0].nextTavernSpellDiscount,0);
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
  await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});await page.getByText(/S15渐进卡池 v185/).first().waitFor({timeout:30000});
  await page.evaluate(seed=>{const b=document.querySelector('[data-testid="start-game"]');b.addEventListener("click",()=>{const original=Date.now;Date.now=()=>seed;setTimeout(()=>{Date.now=original;},0);},{once:true,capture:true});},seed);
  await page.getByTestId("start-game").click();await page.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});assert.equal((await readSave(page)).seed,seed);
}
async function click(page,locator,touch){if(touch)await locator.tap();else await locator.click();}
async function assertBank(page,amount,used){
  try{await page.waitForFunction(({key,amount,used})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];const e=document.querySelector('[data-testid="human-hero-power"]');return p?.heroPowerId==="hero-power-bg31_hero_006p"&&p.nextTavernSpellDiscount===amount&&p.heroPowerActiveThisTurn===used&&e?.textContent.includes("折扣"+amount);},{key,amount,used},{timeout:30000});}
  catch(error){console.error("bank timeout",await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k)),p=s?.players?.[0],e=document.querySelector('[data-testid="human-hero-power"]');return {round:s?.round,version:s?.contentVersion,hero:p?.heroPowerId,discount:p?.nextTavernSpellDiscount,used:p?.heroPowerActiveThisTurn,text:e?.innerText,tag:e?.tagName,loaded:document.querySelector('[data-loaded]')?.getAttribute('data-loaded'),title:document.title};},key));throw error;}
  assert.match(await page.getByTestId("human-hero-power").innerText(),new RegExp("折扣"+amount));
}
let browser;
try{
  browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
  const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
  for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
    const touch=viewport.width===390,errors=[],options={viewport,reducedMotion:"reduce",hasTouch:touch,isMobile:touch};
    const c=await browser.newContext(options),page=await c.newPage();page.on("pageerror",e=>errors.push(String(e)));
    await start(page);await chooseHero(page,HERO);const locked=page.getByTestId("human-hero-power");
    await page.waitForFunction(()=>document.querySelector('button[data-testid="human-hero-power"]')?.textContent.includes("第3回合解锁"),null,{timeout:20000});
    assert.equal(await locked.isDisabled(),true);assert.match(await locked.innerText(),/第3回合解锁/);assert.equal((await readSave(page)).players[0].nextTavernSpellDiscount,0);await c.close();
    const b=await browser.newContext(options),q=await b.newPage();q.on("pageerror",e=>errors.push(String(e)));await seeded(q,round3);
    const power=q.getByTestId("human-hero-power");await assertBank(q,0,false);assert.match(await power.innerText(),/0 币/);
    await click(q,power,touch);await assertBank(q,1,true);assert.equal(await q.locator(".is-hero-power-target").count(),0);
    const stored=await readSave(q);assert.equal(stored.players[0].gold,p.gold);assert.equal(stored.players[0].goldSpentThisTurn,p.goldSpentThisTurn);
    console.error("pre-reload",viewport.width);await q.reload({waitUntil:"domcontentloaded"});await assertBank(q,1,true);console.error("restored bank",viewport.width);assert.equal(await power.evaluate(e=>e.tagName),"DIV");
    const offer=q.getByTestId("tavern-spell-offer-"+spellIndex);await offer.waitFor({timeout:20000});
    await click(q,offer,touch);const buy=q.getByTestId("buy-selected-tavern-spell");await buy.waitFor({timeout:20000});assert.match(await buy.innerText(),new RegExp("购买 · "+afterQuote.cost+" 金币"));
    await click(q,buy,touch);await q.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.hand.some(c=>c.instanceId===id),{key,id:spell.instanceId},{timeout:15000});
    await assertBank(q,0,true);const actual=(await readSave(q)).players[0],model=purchase.players[0];assert.equal(actual.gold,model.gold);assert.equal(actual.goldSpentThisTurn,model.goldSpentThisTurn);
    await q.reload({waitUntil:"domcontentloaded"});await assertBank(q,0,true);assert.equal((await readSave(q)).players[0].hand.some(x=>x.instanceId===spell.instanceId),true);
    assert.equal(await q.evaluate(()=>location.origin),"http://localhost:3000");await b.close();
    const old=await browser.newContext(options),o=await old.newPage();o.on("pageerror",e=>errors.push(String(e)));await seeded(o,legacy);
    await o.locator(".hero-choice-card").first().waitFor({timeout:30000});const oldIds=await o.locator(".hero-choice-card").evaluateAll(xs=>xs.map(x=>x.dataset.heroId));assert.deepEqual(oldIds,legacy.pendingInteraction.optionIds);
    await chooseHero(o,oldIds[0]);await o.reload({waitUntil:"domcontentloaded"});assert.equal((await readSave(o)).contentVersion,OLD);await old.close();assert.deepEqual(errors,[]);
    results.push({viewport,touch,newVersion:NEW,actualHeroChoice:true,r1Locked:true,r3Discount:1,actualSpell:spell.definitionId,quoteBefore:beforeQuote.cost,quoteAfter:afterQuote.cost,discountConsumed:true,restoredBeforeAndAfterPurchase:true,oldVersion:OLD,oldOfferPreserved:true,errors});console.error("verified",viewport.width);
  }
  console.log(JSON.stringify({origin:GAME_URL,controlledInitializationSeed:seed,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
