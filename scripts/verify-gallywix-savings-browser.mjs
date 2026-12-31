/** True current/legacy Gallywix buy/play/sale, separate investment and next-round payout, three widths. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer,getMinionPurchaseQuote,getTavernSpellDefinition} from "../lib/game/engine.ts";
import {getHeroPowerProgressText} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V219_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v219.ts";
import {S15_V218_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v218.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x)),normalized=x=>{const s=normalizePersistedGameState(clean(x));assert.ok(s);return clean(s);};
const POWER="hero-power-smart-savings",HERO="hero-trade-prince-gallywix",INVEST="r258-ui-investment",savings=s=>s.players[0].heroPowerCounters.smartSavingsGold;
function fixture(v){
 let s=createLobbyGame(153663,undefined,F,v);assert.equal(s.systemEventId,"system-event-mimiron-clockwork");assert.ok(s.pendingInteraction.optionIds.includes(HERO));
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});assert.equal(savings(s),0);s.players[0].gold=12;
 const d=getTavernSpellDefinition("tavern-spell-careful-investment");s.players[0].hand.push({kind:"tavernSpell",instanceId:INVEST,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});
 return normalized(s);
}
const models=[N,O].map(v=>({v,model:fixture(v)}));assert.equal(await occupiedLoopbackPort(),null,"Do not disturb another service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r258Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r258Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async native=>{
   const expected=clean(native);await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r258Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected},{timeout:30000});
   assert.deepEqual(await saved(),expected);return expected;
  };
  const reload=async native=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});return exact(normalized(native));};
  const hud=page.getByTestId("human-hero-power"),history=[],shots=[];
  async function progress(s,label,shot=false){
   const expected=getHeroPowerProgressText(POWER,s.players[0].heroPowerCounters,s.round,f.v),row=hud.locator(viewport.width<=1100?".hero-power-compact-progress":".hero-power-description");
   await row.waitFor({timeout:30000});await row.scrollIntoViewIfNeeded();await page.waitForFunction(({selector,value})=>document.querySelector('[data-testid="human-hero-power"] '+selector)?.textContent?.trim()===value,{selector:viewport.width<=1100?".hero-power-compact-progress":".hero-power-description",value:expected},{timeout:20000});
   assert.equal((await row.innerText()).trim(),expected);const aria=await hud.getAttribute("aria-label"),title=await hud.getAttribute("title");
   for(const full of [aria,title]){assert.ok(full.includes(expected));assert.ok(full.includes("在你出售一个随从后，下回合获得1枚铸币。"));assert.ok(!full.includes("已储存0枚"));}
   const geometry=await row.evaluate(e=>{const r=e.getBoundingClientRect(),style=getComputedStyle(e);return {width:r.width,height:r.height,scroll:e.scrollWidth,client:e.clientWidth,display:style.display,visibility:style.visibility};});
   assert.ok(geometry.width>0&&geometry.height>0&&geometry.display!=="none"&&geometry.visibility==="visible");assert.ok(geometry.scroll<=geometry.client+1,"Gallywix status is visibly clipped");
   history.push({label,round:s.round,phase:s.phase,savings:savings(s),pending:s.players[0].pendingNextTurnGold,text:expected,geometry});
   if(shot){const buffer=await hud.screenshot({type:"jpeg",quality:75});shots.push({label,sha:createHash("sha256").update(buffer).digest("hex"),bytes:buffer.length});}
  }
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){await press(panel.getByRole("button",{name:"关闭详情面板"}));await page.locator('.info-panel[data-open="false"]').waitFor();}}
  let native=f.model;await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(native);await progress(native,"initial",true);
  const purchases=[],sales=[];
  for(let i=0;i<2;i++){
   const p=native.players[0],offer=p.shop[0],quote=getMinionPurchaseQuote(native,p.id,0);assert.equal(quote.cost,3);
   const shop=page.locator('[data-unit-instance-id="'+offer.instanceId+'"][data-testid^="shop-card-"]');await press(shop);const buy=page.getByTestId("buy-selected");
   await buy.waitFor({timeout:15000});assert.match(await buy.innerText(),/购买 · 3 金币/);const picked=gameReducer(native,{type:"BUY_MINION",shopIndex:0});await press(buy);await exact(picked);
   const hand=page.locator('[data-unit-instance-id="'+offer.instanceId+'"][data-testid^="hand-card-"]');
   if(touch){
    // The previous hand-to-board presentation may begin between a trusted
    // touchend and click. Wait for the actual queue and input lock to settle.
    await hand.waitFor({timeout:30000});await hand.scrollIntoViewIfNeeded();await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:20000});
    await page.waitForFunction(id=>{const e=document.querySelector('[data-unit-instance-id="'+id+'"][data-testid^="hand-card-"]'),zone=document.querySelector('[data-testid="buy-drop-zone"]'),panel=document.querySelector('.info-panel');if(!e||!zone||!panel)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !document.querySelector('[data-testid="recruit-feedback"]')&&!zone.inert&&e.getAttribute('aria-disabled')==='false'&&panel.dataset.open==='false'&&getComputedStyle(panel).pointerEvents==='none'&&!!hit&&e.contains(hit);},offer.instanceId,{timeout:15000});
   }
   await press(hand);const played=gameReducer(picked,{type:"PLAY_HAND_CARD",cardInstanceId:offer.instanceId});
   await press(page.getByTestId("play-selected"));await exact(played);assert.ok(played.players[0].board.some(c=>c.instanceId===offer.instanceId));assert.equal(savings(played),0);purchases.push(offer.instanceId);native=played;await closeDetails();await progress(native,"bought-played-"+(i+1));
  }
  const held=page.locator('[data-card-instance-id="'+INVEST+'"][data-testid^="tavern-spell-card-"]');await press(held);
  const invested=gameReducer(native,{type:"CAST_TAVERN_SPELL",cardInstanceId:INVEST});await press(page.getByTestId("cast-selected-tavern-spell"));await exact(invested);await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:20000});native=invested;assert.equal(native.players[0].pendingNextTurnGold,2);assert.equal(savings(native),0);await closeDetails();await progress(native,"other-investment",true);
  for(let i=1;i<=2;i++){
   const p=native.players[0],card=p.board[0];assert.ok(card);const board=page.locator('[data-unit-instance-id="'+card.instanceId+'"][data-testid^="friendly-unit-"]');await press(board);
   const settled=gameReducer(native,{type:"SELL_MINION",boardIndex:0});await press(page.getByTestId("sell-selected"));await exact(settled);
   assert.equal(settled.players[0].gold,p.gold+1);assert.equal(savings(settled),i);assert.equal(settled.players[0].pendingNextTurnGold,2+i);assert.ok(!settled.players[0].board.some(c=>c.instanceId===card.instanceId));sales.push({id:card.instanceId,savings:i,pending:2+i});native=settled;await closeDetails();await progress(native,"sale-"+i,true);native=await reload(native);await progress(native,"sale-reload-"+i);
  }
  await press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});
  const overviewText=await overview.innerText();assert.ok(overviewText.includes("在你出售一个随从后，下回合获得1枚铸币。"));assert.ok(overviewText.includes("下轮储存2金"));assert.ok(!overviewText.includes("已储存0枚"));await press(page.getByTestId("close-lobby-overview"));
  const battle=gameReducer(native,{type:"END_TURN"});assert.equal(savings(battle),2);assert.ok(battle.lastBattle);
  await press(page.getByTestId("end-turn"));await exact(battle);await progress(battle,"combat-still-banked");
   if(touch){
    const panel=page.locator('.info-panel[data-open="true"]'),close=panel.getByRole("button",{name:"关闭详情面板"});
    await panel.waitFor({timeout:15000});await close.waitFor({timeout:15000});await close.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>{const e=document.querySelector('.info-panel[data-open="true"] .mobile-info-close');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),style=getComputedStyle(e.closest(".info-panel"));return style.opacity==="1"&&style.pointerEvents==="auto"&&!!hit&&e.contains(hit);},null,{timeout:10000});
    const open=await close.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),p=e.closest(".info-panel"),style=getComputedStyle(p);return {open:p.dataset.open,opacity:style.opacity,pointerEvents:style.pointerEvents,actualHit:!!hit&&e.contains(hit)};});
    assert.deepEqual(open,{open:"true",opacity:"1",pointerEvents:"auto",actualHit:true});
    await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.info-panel[data-open="false"]');return p&&getComputedStyle(p).pointerEvents==="none"&&getComputedStyle(p).opacity==="0";},null,{timeout:10000});
    console.log("R258_MOBILE_BATTLE_DRAWER "+JSON.stringify({version:f.v,round:battle.round,actualCloseTap:true,...open,closed:true}));
   }
   // Let the real playback finish; its optional skip button can unmount between visibility and pointer action.
   const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});
   const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);native=next;
   assert.equal(native.round,2);assert.equal(native.players[0].gold,8);assert.equal(native.players[0].pendingNextTurnGold,0);assert.equal(savings(native),0);await progress(native,"payout",true);native=await reload(native);await progress(native,"payout-reload");
   assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
   console.log("R258_GALLYWIX "+JSON.stringify({width:viewport.width,version:f.v,purchases,sales,history,shots,actualInvestment:2,actualPayout:8,baseGold:4,actualSavings:2,exactWholeStateReloads:3,lobbyFullRule:true}));
   await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
