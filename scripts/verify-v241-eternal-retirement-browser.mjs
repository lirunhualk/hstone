/** Real old/new Eternal Portrait and ordinary Knight choices, exactly restored. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {gameReducer,getTrinketDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V241_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v241.ts";
import {S15_V240_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v240.ts";
import {P,K,base,choice,shopOnly,clean,restore} from "./eternal-retirement-fixtures.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const sha=x=>createHash("sha256").update(x).digest("hex");
const models=[N,O].flatMap(v=>[{v,kind:"portrait",model:restore(choice(v,"ordinary",5)),ID:v===O?P:"lesser-trinket-bg30-magicitem-547"},{v,kind:"ordinary",model:restore(shopOnly(base(v),v===O?K:"BG25_011")),ID:v===O?K:"BG25_011"}]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb another local service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r288Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r288Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)original.call(localStorage,key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  async function noRecovery(){assert.equal(await page.evaluate(k=>Object.keys(localStorage).filter(x=>x.startsWith(k+".recovery.")).length,key),0);}
  const exact=async expected=>{const want=clean(expected);await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r288Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});assert.deepEqual(await saved(),want);await noRecovery();};
  let reloads=0;
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});const n=normalizePersistedGameState(clean(expected));assert.ok(n);await exact(n);assert.ok(await page.evaluate(()=>window.__r288Writes.length)>0);assert.equal(await page.getByTestId("game-shell").getAttribute("data-roster-version"),f.v);assert.match(await page.locator(".brand small").textContent(),new RegExp("第\\s*"+n.round+"\\s*回合"));reloads++;return n;};
  async function ready(){await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:25000});}
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){const close=panel.getByRole("button",{name:"关闭详情面板"});await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.info-panel[data-open="false"]');return p&&getComputedStyle(p).pointerEvents==="none"&&getComputedStyle(p).opacity==="0";},null,{timeout:15000});}}
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);let native=await reload(f.model),cardShot,offered,price;
  if(f.kind==="portrait"){
   const q=native.pendingInteraction;assert.ok(q?.kind==="trinketChoice");const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+f.ID+'"]'),t=getTrinketDefinition(f.ID,f.v);price=t.cost;
   await dialog.waitFor({timeout:30000});offered=await dialog.locator("[data-trinket-option-id]").evaluateAll(es=>es.map(e=>e.dataset.trinketOptionId));assert.deepEqual(offered,q.optionIds);assert.equal(offered.includes(P),f.v===O);
   const label=await option.getAttribute("aria-label");assert.ok(label.includes(t.name)&&label.includes(price+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(t.description.replace(/\s+/g,"")));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
   await page.waitForFunction(({id,cardId})=>{const e=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0&&e.src.includes(cardId);},{id:f.ID,cardId:t.cardId},{timeout:30000});cardShot=sha(await option.screenshot({type:"jpeg",quality:72}));await press(option);await press(page.getByTestId("confirm-trinket-choice"));const acquired=gameReducer(native,{type:"RESOLVE_INTERACTION",interactionId:q.interactionId,optionInstanceId:f.ID});assert.ok(acquired.players[0].trinketIds.includes(f.ID));assert.equal(acquired.players[0].gold,native.players[0].gold-price);assert.equal(acquired.players[0].goldSpentThisTurn,native.players[0].goldSpentThisTurn+price);assert.equal(acquired.players[0].hand.some(x=>x.definitionId===K),f.v===O);
   await exact(acquired);await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:25000});native=await reload(acquired);
  }else{
   const card=native.players[0].shop[0];assert.equal(card.definitionId,f.ID);offered=native.players[0].shop.map(c=>c.definitionId);assert.equal(offered.includes(K),f.v===O);price=3;const held=page.locator('[data-unit-instance-id="'+card.instanceId+'"][data-testid^="shop-card-"]');await held.waitFor({timeout:30000});await page.waitForFunction(({id,cardId})=>{const e=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0&&e.src.includes(cardId);},{id:card.instanceId,cardId:card.cardId},{timeout:30000});cardShot=sha(await held.screenshot({type:"jpeg",quality:72}));await press(held);await press(page.getByTestId("buy-selected"));const bought=gameReducer(native,{type:"BUY_MINION",shopIndex:0});assert.equal(bought.players[0].gold,0);assert.equal(bought.players[0].goldSpentThisTurn,3);await exact(bought);await ready();await closeDetails();native=await reload(bought);
  }
  const selected=native.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===(f.kind==="portrait"?K:f.ID));
  if(f.kind==="ordinary"||f.v===O){assert.ok(selected);assert.equal(selected.poolCopies,f.kind==="ordinary"?1:0);const card=page.locator('[data-unit-instance-id="'+selected.instanceId+'"][data-testid^="hand-card-"]');await card.waitFor({timeout:30000});await press(card);const played=gameReducer(native,{type:"PLAY_HAND_CARD",cardInstanceId:selected.instanceId});assert.ok(played.players[0].board.some(c=>c.instanceId===selected.instanceId));await press(page.getByTestId("play-selected"));await exact(played);await ready();await closeDetails();native=await reload(played);}
  else assert.equal(selected,undefined);
  assert.equal(Object.hasOwn(native.pool,K),f.v===O);await noRecovery();assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");console.log("R288_CARD "+JSON.stringify({width:viewport.width,v:f.v,kind:f.kind,selected:f.ID,actualChoice:true,offered,price,knightOnBoard:native.players[0].board.some(c=>c.definitionId===K),knightSharedPool:Object.hasOwn(native.pool,K),reloads,cardShot,bodyShot:sha(await page.screenshot({type:"jpeg",quality:72})),writes:await page.evaluate(()=>window.__r288Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
