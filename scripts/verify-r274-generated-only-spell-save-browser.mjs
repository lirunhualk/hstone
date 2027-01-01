/** Actual browser saves for known generated-only spell references, and retained strict corrupt-save handling. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getLegalTavernSpellTargetIds} from "../lib/game/engine.ts";
import {LIVE_ROSTER_VERSION as N} from "../lib/game/content.ts";
import {S15_V149_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v149.ts";
import {S15_V150_ROSTER_VERSION as V,S15_BUTCHERING_ID,S15_BLOOD_GEM_BARRAGE_ID} from "../lib/game/s15-rotation-v150.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x)),sha=x=>createHash("sha256").update(x).digest("hex");
const restore=s=>{const n=normalizePersistedGameState(clean(s));assert.ok(n);return n;};
function base(v){const s=createGame(10,1000,F,v);assert.ok(s.activeTribes.includes("undead")&&s.activeTribes.includes("quilboar"));s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=5;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 return s;}
function shopOnly(s,id){const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;return s;}
function buyPlay(s,id){s=shopOnly(s,id);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const c=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(c);return gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});}
function sickle(v){let s=base(v);s=buyPlay(s,"BG25_013");s=buyPlay(s,"BG28_300");const p=s.players[0],body=p.board[0],doomed=p.board[1];p.hand=[];body.attack=50;body.health=40;body.taunt=false;body.divineShield=false;body.reborn=false;
 s.players[1].board=[{...structuredClone(body),instanceId:"r274-save-wall",attack:1,health:1,taunt:true,poolCopies:0}];
 const ID="greater-trinket-bg30-magicitem-406",t=getTrinketDefinition(ID,v);p.gold=t.cost;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r274-sickle-save",playerId:p.id,sourceInstanceId:"r274-save",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 return {model:restore(s),v,kind:"sickle",ID,doomed:doomed.instanceId,survivor:body.instanceId,cost:t.cost,spellId:v===O?"tavern-spell-slaughter":S15_BUTCHERING_ID};}
function barrage(v){let s=base(v);s=shopOnly(s,"BG34_683");s.players[0].gold=3;s.players[0].goldSpentThisTurn=0;assert.equal(s.players[0].hand.length,0);return {model:restore(s),v,kind:"barrage",offer:s.players[0].shop[0].instanceId,cost:3,spellId:v===O?"tavern-spell-blood-gem-barrage":S15_BLOOD_GEM_BARRAGE_ID};}
const models=[sickle(N),sickle(O),barrage(V),barrage(O)];
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an existing local service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
 const touch=viewport.width===390;
 async function open(model){const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r274SaveWrites=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r274SaveWrites.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  async function noRecovery(){assert.equal(await page.evaluate(k=>Object.keys(localStorage).filter(x=>x.startsWith(k+".recovery.")).length,key),0);}
  const exact=async (expected,normalizing=false)=>{const want=normalizing?restore(expected):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r274SaveWrites.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);await noRecovery();return want;};
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});const n=await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r274SaveWrites.length)>0);const label=page.locator(".brand small"),roundPattern=new RegExp("第\\s*"+n.round+"\\s*回合");assert.match(await label.textContent(),roundPattern);assert.equal(await page.getByTestId("game-shell").getAttribute("data-roster-version"),n.contentVersion);if(viewport.width===1368){assert.ok(await label.isVisible());assert.match(await label.innerText(),roundPattern);}return n;};
  async function ready(){await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:25000});}
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){const close=panel.getByRole("button",{name:"关闭详情面板"});await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.info-panel[data-open="false"]');return p&&getComputedStyle(p).pointerEvents==="none"&&getComputedStyle(p).opacity==="0";},null,{timeout:15000});}}
  return {context,page,errors,press,saved,noRecovery,exact,reload,ready,closeDetails};
 }
 for(const f of models){
  const ctx=await open(f.model),{context,page,press,exact,reload,ready,closeDetails,errors}=ctx;
  await exact(f.model);let native=await reload(f.model),cost=f.cost,initialShot=null;
  if(f.kind==="sickle"){
   const option=page.getByTestId("trinket-choice-dialog").locator('[data-trinket-option-id="'+f.ID+'"]');await option.waitFor({timeout:30000});assert.ok((await option.getAttribute("aria-label")).includes(cost+" 枚铸币"));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
   await page.waitForFunction(id=>{const e=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0;},f.ID,{timeout:30000});initialShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
   const acquired=gameReducer(native,{type:"RESOLVE_INTERACTION",interactionId:native.pendingInteraction.interactionId,optionInstanceId:f.ID});assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].goldSpentThisTurn,cost);
   await exact(acquired);await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:25000});native=await reload(acquired);
  }else{
   const market=page.locator('[data-unit-instance-id="'+f.offer+'"][data-testid^="shop-card-"]');await market.waitFor({timeout:30000});await page.waitForFunction(id=>{const e=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0;},f.offer,{timeout:30000});initialShot=await market.screenshot({type:"jpeg",quality:72});
   await press(market);await press(page.getByTestId("buy-selected"));const bought=gameReducer(native,{type:"BUY_MINION",shopIndex:0});assert.equal(bought.players[0].gold,0);assert.equal(bought.players[0].goldSpentThisTurn,cost);await exact(bought);await ready();await closeDetails();native=restore(bought);
   const minion=native.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId==="BG34_683");assert.ok(minion&&minion.poolCopies===1);const held=page.locator('[data-unit-instance-id="'+minion.instanceId+'"][data-testid^="hand-card-"]');await press(held);await press(page.getByTestId("play-selected"));const played=gameReducer(native,{type:"PLAY_HAND_CARD",cardInstanceId:minion.instanceId});await exact(played);await ready();await closeDetails();native=await reload(played);
  }
  const player=native.players[0],spell=player.hand.find(c=>c.kind==="tavernSpell"&&c.definitionId===f.spellId);assert.ok(spell);assert.equal(Object.hasOwn(native.spellPool,f.spellId),false);const held=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="tavern-spell-card-"]');await held.waitFor({timeout:30000});await page.waitForFunction(({id,cardId})=>{const e=document.querySelector('[data-card-instance-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0&&e.src.includes(cardId);},{id:spell.instanceId,cardId:spell.cardId},{timeout:30000});const spellShot=await held.screenshot({type:"jpeg",quality:72});
  await press(held);const action={type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,...(f.kind==="sickle"?{targetInstanceId:f.doomed}:{})};const cast=gameReducer(native,action),after=cast.players[0];assert.equal(after.lastTavernSpellDefinitionId,f.spellId);assert.equal(after.tavernSpellsCast,player.tavernSpellsCast+1);assert.ok(!after.hand.some(c=>c.instanceId===spell.instanceId));
  let delta=0;
  if(f.kind==="sickle"){const legal=getLegalTavernSpellTargetIds(native,player.id,spell);assert.ok(legal.includes(f.doomed));const target=page.locator('[data-unit-instance-id="'+f.doomed+'"][data-tavern-spell-target="true"]').first();await target.waitFor({timeout:15000});
   if(touch){const controls=page.getByTestId("compact-tavern-spell-target");await controls.first().waitFor({timeout:15000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),[...legal].sort());await press(controls.and(page.locator('[data-target-instance-id="'+f.doomed+'"]')));}else await press(target);
   delta=after.undeadArmyAttackBonus-player.undeadArmyAttackBonus;assert.equal(delta,f.v===O?5:8);assert.ok(!after.board.some(c=>c.instanceId===f.doomed));assert.equal(after.board.find(c=>c.instanceId===f.survivor).attack,player.board.find(c=>c.instanceId===f.survivor).attack+delta);
  }else{await press(page.getByTestId("cast-selected-tavern-spell"));delta=after.tavernBloodGemBarrageAttack-player.tavernBloodGemBarrageAttack;assert.equal(delta,f.v===O?0:1);assert.equal(after.tavernBloodGemBarrageCount,player.tavernBloodGemBarrageCount+1);}
  await exact(cast);await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:25000});await ready();await closeDetails();const raw=await ctx.saved();assert.deepEqual(raw,clean(cast));const restored=await reload(cast);assert.equal(restored.players[0].lastTavernSpellDefinitionId,f.spellId);assert.equal(restored.contentVersion,f.v);assert.equal(restored.round,9);
  // A subsequent real native action must use the restored state, not a default menu.
  const frozen=gameReducer(restored,{type:"TOGGLE_FREEZE"});await press(page.getByTestId("freeze-shop"));await exact(frozen);await reload(frozen);assert.equal((await ctx.saved()).players[0].lastTavernSpellDefinitionId,f.spellId);
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);console.log("R274_SAVE "+JSON.stringify({width:viewport.width,v:f.v,kind:f.kind,actualSpell:f.spellId,delta,cost,round:9,recoveryKeys:0,actualWrites:await page.evaluate(()=>window.__r274SaveWrites.length),exactReloads:4,initialSha:sha(initialShot),spellSha:sha(spellShot)}));await context.close();
 }
 // A corrupt ordinary pool entry is still rejected with exact original raw preserved.
 const bad=clean(models[0].model);bad.spellPool[S15_BUTCHERING_ID]=1;assert.equal(normalizePersistedGameState(clean(bad)),null);const c=await open(bad);await c.page.waitForFunction(({key,raw})=>localStorage.getItem(key+".recovery.0")===raw&&localStorage.getItem(key)===raw,{key,raw:JSON.stringify(bad)},{timeout:30000});assert.equal(await c.page.evaluate(k=>localStorage.getItem(k+".recovery.0")===localStorage.getItem(k),key),true);assert.equal(await c.page.evaluate(()=>window.__r274SaveWrites.length),1);assert.deepEqual(c.errors,[]);console.log("R274_CORRUPT "+JSON.stringify({width:viewport.width,rawPreserved:true,recoveryEqual:true}));await c.context.close();
 const unk=clean(models[0].model);unk.players[0].lastTavernSpellDefinitionId="unknown-corrupt-id";const n=restore(unk);assert.equal(n.players[0].lastTavernSpellDefinitionId,"unknown-corrupt-id");const u=await open(unk);await u.page.waitForFunction(({key,raw})=>localStorage.getItem(key+".recovery.0")===raw&&localStorage.getItem(key)===raw,{key,raw:JSON.stringify(unk)},{timeout:30000});assert.equal(await u.page.evaluate(k=>localStorage.getItem(k+".recovery.0")===localStorage.getItem(k),key),true);assert.equal(await u.page.evaluate(()=>window.__r274SaveWrites.length),1);assert.deepEqual(u.errors,[]);console.log("R274_UNKNOWN "+JSON.stringify({width:viewport.width,unknownRejected:true,rawPreserved:true,recoveryEqual:true}));await u.context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
