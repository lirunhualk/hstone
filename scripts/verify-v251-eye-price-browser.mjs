/** Actual old/current Eye fee and actual fourth-card health purchases and full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {gameReducer,getTrinketDefinition,getMinionPurchaseQuote,getTavernSpellPurchaseQuote} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V251_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v251.ts";
import {S15_V250_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v250.ts";
import {eyeFixture,E} from "./eye-price-fixtures.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

function fixture(v){
 const ID=E,s=eyeFixture(v),p=s.players[0],q=s.pendingInteraction,t=getTrinketDefinition(ID,v);p.gold=40;
 assert.ok(q?.kind==="trinketChoice");assert.equal(q.optionIds.length,4);assert.ok(q.optionIds.includes(ID));const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 return {v,cardId:t.cardId,ID,model,body:p.board[0].instanceId,cost:t.cost,name:t.name,description:t.description};
}
const models=[N,O].map(fixture);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,f.model.players[0].gold-f.cost);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.model.players[0].goldSpentThisTurn+f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r302Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r302Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r302Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r302Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const actualIds=await dialog.locator("[data-trinket-option-id]").evaluateAll(es=>es.map(e=>e.getAttribute("data-trinket-option-id")));assert.deepEqual(actualIds,f.model.pendingInteraction.optionIds);assert.ok(actualIds.includes(ID));const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired)),reloads=2;const receipts=[],hud=page.getByTestId("trinket-hud");
  const ready=()=>page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:25000});
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){const close=panel.getByRole("button",{name:"关闭详情面板"});await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const s=getComputedStyle(document.querySelector(".info-panel"));return s.opacity==="0"&&s.pointerEvents==="none";},null,{timeout:15000});}}
  async function purchase(kind,currency,progress){
   const before=native.players[0],offer=kind==="minion"?before.shop[0]:before.spellShop;assert.ok(offer);const q=kind==="minion"?getMinionPurchaseQuote(native,before.id,0):getTavernSpellPurchaseQuote(native,before.id,offer.instanceId);assert.ok(q.affordable&&q.currency===currency&&q.cost>0);
   await ready();await closeDetails();const market=page.getByTestId(kind==="minion"?"shop-card-0":"tavern-spell-offer-0");await press(market);
   const buy=page.getByTestId(kind==="minion"?"buy-selected":"buy-selected-tavern-spell");await buy.waitFor();assert.ok(await buy.isEnabled());assert.match(await buy.innerText(),new RegExp("购买 · "+q.cost+" "+(currency==="gold"?"金币":"生命")));
   const next=gameReducer(native,kind==="minion"?{type:"BUY_MINION",shopIndex:0}:{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});assert.equal(next.players[0].gold,before.gold-(currency==="gold"?q.cost:0));assert.equal(next.players[0].health,before.health-(currency==="health"?q.cost:0));assert.equal(next.players[0].trinketCounters[E],progress);
   await press(buy);await exact(next);await ready();await closeDetails();await reload(next);reloads++;native=normalizePersistedGameState(clean(next));const status=progress===3?"下一张购买的牌改为消耗生命":"再购买"+(3-progress)+"张牌后，下一张改为消耗生命";assert.ok((await hud.getAttribute("title")).includes(status));assert.ok((await hud.getAttribute("aria-label")).includes(status));receipts.push({kind,currency,cost:q.cost,goldBefore:before.gold,goldAfter:next.players[0].gold,healthBefore:before.health,healthAfter:next.players[0].health,progress,offerId:offer.instanceId});
  }
  for(let i=1;i<=3;i++)await purchase("minion","gold",i);await purchase("spell","health",0);
  for(let i=1;i<=3;i++)await purchase("minion","gold",i);assert.equal(native.players[0].shop.length,0);
  const refreshed=gameReducer(native,{type:"REFRESH_SHOP"});assert.equal(refreshed.players[0].trinketCounters[E],3);await ready();await closeDetails();await press(page.getByTestId("refresh-shop"));await exact(refreshed);await ready();await reload(refreshed);reloads++;native=normalizePersistedGameState(clean(refreshed));await purchase("minion","health",0);
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);const effectShot=await page.getByTestId("trinket-hud").screenshot({type:"jpeg",quality:72});
  console.log("R302_EYE "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualOfferIds:actualIds,actualChoice:true,actualGold:f.cost,receipts,exactWholeStateReloads:reloads,cardSha:createHash("sha256").update(cardShot).digest("hex"),effectSha:createHash("sha256").update(effectShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r302Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
