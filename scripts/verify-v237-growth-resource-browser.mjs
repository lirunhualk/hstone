/** Actual growth resource trinkets, valid choices and whole-state reload at three widths. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getLegalSpellcraftTargetIds} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V237_ROSTER_VERSION as N,S15_OLD_GODS_TOKEN_ID as M,S15_LESSER_KALEIDOSCOPE_ID as R,growthResourcePrice} from "../lib/game/s15-rotation-v237.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V236_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v236.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

function fixture(v,cardId){
 let s=createGame(123,1000,F,v);assert.ok(s.activeTribes.includes("pirate")&&s.activeTribes.includes("naga"));
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const id="BG35_801",inventory={...s.pool};assert.ok(inventory[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const m=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
 const p=s.players[0],body=p.board[0];p.hand=[];body.attack=50;body.health=40;body.taunt=false;body.divineShield=false;body.reborn=false;
 s.players[1].board=[{...structuredClone(body),instanceId:"r281-ui-wall",attack:1,health:1,taunt:true,poolCopies:0}];
 const tier="lesser",ID=tier+"-trinket-"+cardId.toLowerCase().replaceAll("_","-"),t=getTrinketDefinition(ID,v),cost=growthResourcePrice(cardId,v),reserve=0;p.gold=cost+reserve;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r281-ui-choice",playerId:p.id,sourceInstanceId:"r281-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 return {v,cardId,ID,model,body:body.instanceId,cost,reserve,name:t.name,description:t.description};
}
const models=[N,O].flatMap(v=>[fixture(v,M),fixture(v,R)]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,f.reserve);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r281Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r281Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r281Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r281Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired)),effectShot,bodyShot,selected,optionIds=[],reloads=2,locks=[];
  const closeDetails=async()=>{if(!touch)return;const panel=page.locator(".info-panel");if(await panel.getAttribute("data-open")==="true"){const close=panel.getByRole("button",{name:"关闭详情面板"});await close.waitFor({timeout:20000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();}};
  const resolveDiscover=async state=>{
   const pending=state.pendingInteraction;assert.equal(pending.kind,"discover");assert.equal(pending.options.length,3);assert.equal(new Set(pending.options.map(c=>c.definitionId)).size,3);
   const dlg=page.getByTestId("discover-dialog");await dlg.waitFor({timeout:30000});
   for(let i=0;i<3;i++){const o=dlg.getByTestId("discover-option-"+i);await o.waitFor({timeout:10000});assert.ok((await o.innerText()).includes(pending.options[i].name));}
   selected=pending.options[1];optionIds=pending.options.map(x=>x.definitionId);const pick=dlg.getByTestId("discover-option-1");effectShot=await pick.screenshot({type:"jpeg",quality:72});
   const settled=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:pending.interactionId,optionInstanceId:selected.instanceId});assert.equal(settled.pendingInteraction,null);
   await press(pick);await page.getByTestId("skip-discover-choice-presentation").waitFor({state:"hidden",timeout:20000});await exact(settled);await reload(settled);reloads++;return settled;
  };
  if(f.cardId===M){
   const p=native.players[0],spell=p.hand.find(c=>c.kind==="spellcraft"&&c.cardId==="BG30_MagicItem_416t"),target=p.board.find(c=>c.instanceId===f.body);assert.ok(spell&&target);
   const legal=getLegalSpellcraftTargetIds(native,p.id,spell);assert.ok(legal.includes(target.instanceId));const hand=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="spellcraft-card-"]'),body=page.locator('[data-unit-instance-id="'+target.instanceId+'"][data-testid^="friendly-unit-"]');
   await hand.waitFor({timeout:30000});await press(hand);
   if(touch){const controls=page.getByTestId("compact-hand-card-target");await controls.first().waitFor({timeout:20000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),[...legal].sort());await press(controls.and(page.locator('[data-target-instance-id="'+target.instanceId+'"]')));}else await press(body);
   const cast=gameReducer(native,{type:"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId});assert.equal(cast.pendingInteraction.kind,"discover");assert.equal(cast.pendingInteraction.destination.kind,"transform");assert.ok(cast.pendingInteraction.options.every(c=>c.tier===target.tier+1&&c.poolCopies===1));await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:20000});await exact(cast);await reload(cast);reloads++;
   native=await resolveDiscover(normalizePersistedGameState(clean(cast)));const transformed=native.players[0].board.find(c=>c.instanceId===target.instanceId);assert.equal(transformed.definitionId,selected.definitionId);assert.equal(native.pool[target.definitionId],f.model.pool[target.definitionId]+1);assert.equal(native.pool[selected.definitionId],f.model.pool[selected.definitionId]-1);assert.ok(!native.players[0].hand.some(c=>c.instanceId===spell.instanceId));
   await body.waitFor({timeout:30000});await page.waitForFunction(({id,name})=>{const e=document.querySelector('[data-unit-instance-id="'+id+'"][data-testid^="friendly-unit-"]');return e?.innerText.includes(name);},{id:target.instanceId,name:transformed.name});bodyShot=await body.screenshot({type:"jpeg",quality:72});
  }else{
   const pending=native.pendingInteraction;assert.equal(pending.kind,"discover");assert.deepEqual(pending.filter,{exactTier:7});assert.equal(pending.destination.playableFromRound,8);assert.ok(pending.options.every(c=>c.tier===7&&!c.golden&&c.poolCopies===0));
   native=normalizePersistedGameState(clean(await resolveDiscover(native)));assert.deepEqual(native.pool,f.model.pool);
   const card=page.locator('[data-unit-instance-id="'+selected.instanceId+'"][data-testid^="hand-card-"]');
   const checkLocked=async (state,remaining)=>{
    assert.equal(state.players[0].hand.find(c=>c.instanceId===selected.instanceId).playableFromRound,8);assert.equal(gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:selected.instanceId}),state);
    await card.waitFor({timeout:30000});assert.equal(await card.getAttribute("data-turn-locked"),"true");assert.equal(await card.getAttribute("data-drag-enabled"),"false");await press(card);
    const lock=page.getByTestId("selected-minion-turn-lock");await lock.waitFor({timeout:15000});assert.ok((await lock.innerText()).replace(/\s+/g,"").includes("还会锁定"+remaining+"个回合"));const blocked=page.getByTestId("play-selected");await blocked.waitFor({timeout:15000});assert.ok(await blocked.isDisabled());await exact(state,true);const readiness=async()=>blocked.evaluate(e=>{const r=e.getBoundingClientRect(),p=e.closest(".info-panel"),d=e.closest(".details-content"),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {rect:r.toJSON(),panel:p?.dataset.open,transform:p&&getComputedStyle(p).transform,opacity:p&&getComputedStyle(p).opacity,pointer:p&&getComputedStyle(p).pointerEvents,scroll:d?.scrollTop,hit:hit?.getAttribute("data-testid")??hit?.tagName,hits:!!hit&&e.contains(hit),disabled:e.disabled};});
    const beforeReady=await readiness();await blocked.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="play-selected"]');if(!e||!e.disabled)return false;const p=e.closest(".info-panel"),r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return p?.dataset.open==="true"&&getComputedStyle(p).pointerEvents==="auto"&&r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});
    const storedBefore=await saved();const writesBefore=await page.evaluate(()=>window.__r281Writes.length);const ready=await readiness();assert.ok(ready.disabled&&ready.panel==="true"&&ready.pointer==="auto"&&ready.hits&&ready.rect.width>0&&ready.rect.height>0);const point={x:ready.rect.x+ready.rect.width/2,y:ready.rect.y+ready.rect.height/2};console.log("R281_DISABLED_HIT "+JSON.stringify({width:viewport.width,version:f.v,round:state.round,before:beforeReady,after:ready}));if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);assert.deepEqual(await saved(),storedBefore);assert.equal(await page.evaluate(()=>window.__r281Writes.length),writesBefore);
    locks.push({round:state.round,remaining,actualLocked:true});await closeDetails();
   };
   await checkLocked(native,2);
   const actualCombat=async state=>{
    await closeDetails();const battle=gameReducer(state,{type:"END_TURN"});assert.equal(battle.phase,"combat");await press(page.getByTestId("end-turn"));await exact(battle);
    if(touch){const panel=page.locator('.info-panel[data-open="true"]'),close=panel.getByRole("button",{name:"关闭详情面板"});await panel.waitFor({timeout:15000});await close.waitFor({timeout:15000});await close.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('.info-panel[data-open="true"] .mobile-info-close');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();}
    const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);await reload(next);reloads++;return normalizePersistedGameState(clean(next));
   };
   native=await actualCombat(native);assert.equal(native.round,7);await checkLocked(native,1);native=await actualCombat(native);assert.equal(native.round,8);
   await card.waitFor({timeout:30000});assert.equal(await card.getAttribute("data-turn-locked"),null);assert.equal(await card.getAttribute("data-drag-enabled"),"true");
   await press(card);const play=page.getByTestId("play-selected");await play.waitFor({timeout:15000});const played=gameReducer(native,{type:"PLAY_HAND_CARD",cardInstanceId:selected.instanceId});assert.notEqual(played,native);await press(play);await page.getByTestId("skip-recruit-feedback-presentation").waitFor({state:"hidden",timeout:20000});await exact(played);await reload(played);reloads++;
   const board=page.locator('[data-unit-instance-id="'+selected.instanceId+'"][data-testid^="friendly-unit-"]');await board.waitFor({timeout:30000});bodyShot=await board.screenshot({type:"jpeg",quality:72});locks.push({round:8,remaining:0,actualPlayed:true});native=played;
  }
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R281_CARD "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualChoice:true,actualGold:f.cost,selected:selected.definitionId,optionIds,locks,exactWholeStateReloads:reloads,cardSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),effectSha:createHash("sha256").update(effectShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r281Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
