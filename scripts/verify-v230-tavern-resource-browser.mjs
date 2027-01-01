/** Real tavern resources choice, actual shop refill and fifteen-gold golden threshold, versioned three-width full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getMinionPurchaseQuote} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V230_ROSTER_VERSION as N,S15_GLOWING_GAUNTLET_ID as M,S15_SPLINTER_AURUM_ID as R,tavernResourcePrice} from "../lib/game/s15-rotation-v230.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V229_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v229.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

function fixture(v,cardId){
 let s=createGame(1,1000,F,v);assert.ok(s.activeTribes.includes("pirate")&&s.activeTribes.includes("demon"));
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=4;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const id=cardId===M?"s15-BG37_005":"s15-BG37_314",inventory={...s.pool};assert.ok(inventory[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const m=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
 s=gameReducer(s,{type:"REFRESH_SHOP"});const p=s.players[0],body=p.board[0];assert.ok(body);
 s.players[1].board=[{...structuredClone(body),instanceId:"r271-ui-wall",attack:1,health:1,taunt:true,poolCopies:0}];
 const tier="lesser",ID=tier+"-trinket-"+cardId.toLowerCase().replaceAll("_","-"),t=getTrinketDefinition(ID,v),cost=tavernResourcePrice(cardId,v),remaining=cardId===M?10:14;p.gold=cost+remaining;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r271-ui-choice",playerId:p.id,sourceInstanceId:"r271-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 return {v,cardId,ID,model,body:body.instanceId,cost,remaining,name:t.name,description:t.description};
}
const count=s=>{const p=s.players[0];return p.shop.length+(p.spellShop?1:0)+p.additionalSpellShop.length;};
const models=[N,O].flatMap(v=>[fixture(v,M),fixture(v,R)]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,f.remaining);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r271Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r271Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r271Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r271Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired));const body=page.locator('[data-unit-instance-id="'+f.body+'"][data-testid^="friendly-unit-"]');await body.waitFor({timeout:30000});const bodyShot=await body.screenshot({type:"jpeg",quality:72});
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){const close=panel.getByRole("button",{name:"关闭详情面板"});await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.info-panel[data-open="false"]');return p&&getComputedStyle(p).pointerEvents==="none"&&getComputedStyle(p).opacity==="0";},null,{timeout:15000});}}
  let receipt,actionShot;
  if(f.cardId===M){
   assert.equal(count(native),7);assert.equal(native.players[0].tavernMinionAttackBonus,3);assert.equal(native.players[0].tavernMinionHealthBonus,3);
   const p=native.players[0],m=p.shop[0],originalIds=new Set(p.shop.map(c=>c.instanceId)),market=page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="shop-card-"]');await market.waitFor({timeout:30000});actionShot=await market.screenshot({type:"jpeg",quality:72});
   await press(market);const buy=page.getByTestId("buy-selected");await buy.waitFor({timeout:15000});const quote=getMinionPurchaseQuote(native,p.id,0);assert.equal(quote.currency,"gold");assert.equal(quote.cost,2);assert.match(await buy.innerText(),new RegExp("购买 · "+quote.cost+" 金币"));
   const next=gameReducer(native,{type:"BUY_MINION",shopIndex:0});assert.equal(count(next),7);assert.equal(next.players[0].gold,p.gold-quote.cost);assert.ok(next.players[0].hand.some(c=>c.instanceId===m.instanceId));const refill=next.players[0].shop.filter(c=>!originalIds.has(c.instanceId));assert.equal(refill.length,1);assert.equal(refill[0].poolCopies,1);assert.equal(next.pool[refill[0].definitionId],native.pool[refill[0].definitionId]-1);
   await press(buy);await exact(next);await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:20000});await page.waitForFunction(()=>{const p=document.querySelector('[data-testid="buy-drop-zone"]'),r=document.querySelector('[data-testid="refresh-shop"]');return p&&!p.inert&&r&&!r.disabled&&!document.querySelector('[data-testid="recruit-feedback"]');},null,{timeout:30000});await closeDetails();receipt={kind:"shop",refilled:refill[0].definitionId,sharedDebit:1,shopCards:count(next),attackBonus:next.players[0].tavernMinionAttackBonus,healthBonus:next.players[0].tavernMinionHealthBonus};native=normalizePersistedGameState(clean(next));
  }else{
   assert.equal(native.players[0].gold,14);assert.equal(native.players[0].hand.length,0);await press(body);const sell=page.getByTestId("sell-selected");await sell.waitFor({timeout:15000});
   const next=gameReducer(native,{type:"SELL_MINION",boardIndex:0});assert.equal(next.players[0].gold,15);const cards=next.players[0].hand;assert.equal(cards.length,1);const c=cards[0];assert.ok(c.kind==="minion"&&c.tier===5&&c.golden&&!c.grantsTripleReward&&c.poolCopies===0);assert.equal(next.players[0].trinketCounters[ID],1);
   assert.equal(next.pool[c.definitionId],native.pool[c.definitionId]);await press(sell);await exact(next);await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:20000});await page.waitForFunction(()=>{const p=document.querySelector('[data-testid="buy-drop-zone"]'),r=document.querySelector('[data-testid="refresh-shop"]');return p&&!p.inert&&r&&!r.disabled&&!document.querySelector('[data-testid="recruit-feedback"]');},null,{timeout:30000});await closeDetails();
   const rebuilt=page.locator('[data-unit-instance-id="'+c.instanceId+'"][data-testid^="hand-card-"]');await rebuilt.waitFor({timeout:30000});await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:c.instanceId,cardId:c.cardId},{timeout:30000});actionShot=await rebuilt.screenshot({type:"jpeg",quality:72});receipt={kind:"golden",goldBefore:native.players[0].gold,goldAfter:next.players[0].gold,card:{id:c.instanceId,cardId:c.cardId,definitionId:c.definitionId,tier:c.tier,golden:c.golden,poolCopies:c.poolCopies},counter:next.players[0].trinketCounters[ID]};native=normalizePersistedGameState(clean(next));
  }
  await reload(native);
  const refreshed=gameReducer(native,{type:"REFRESH_SHOP"});await press(page.getByTestId("refresh-shop"));await exact(refreshed);await reload(refreshed);
  if(f.cardId===M){assert.equal(count(refreshed),7);assert.equal(refreshed.players[0].tavernMinionAttackBonus,3);assert.equal(refreshed.players[0].tavernMinionHealthBonus,3);}
  else{assert.equal(refreshed.players[0].hand.length,1);assert.equal(refreshed.players[0].hand[0].instanceId,receipt.card.id);assert.equal(refreshed.players[0].trinketCounters[ID],1);}
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R271_CARD "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualChoice:true,actualGold:f.cost,actualNativeAction:receipt,actualRefresh:true,exactWholeStateReloads:4,cardSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),actionSha:createHash("sha256").update(actionShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r271Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
