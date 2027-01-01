/** Actual repeat trigger trinket purchase, hero activation, and end-of-turn effect at three widths. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V234_ROSTER_VERSION as N,S15_WISHBONE_ID as M,S15_GHASTLY_STICKER_ID as R,repeatTriggerPrice} from "../lib/game/s15-rotation-v234.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V233_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v233.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

function fixture(v,cardId){
 let s=createGame(10,1000,F,v);assert.ok(s.activeTribes.includes("quilboar")&&s.activeTribes.includes("naga"));
 s.round=cardId===M?6:9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const id=cardId===M?"BG25_013":"s15-BG32_821",inventory={...s.pool};assert.ok(inventory[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const m=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
 const p=s.players[0],body=p.board[0];p.hand=[];body.attack=50;body.health=40;body.taunt=false;body.divineShield=false;body.reborn=false;
 s.players[1].board=[{...structuredClone(body),instanceId:"r276-ui-wall",attack:1,health:1,taunt:true,poolCopies:0}];
 const tier=cardId===M?"lesser":"greater",ID=tier+"-trinket-"+cardId.toLowerCase().replaceAll("_","-"),t=getTrinketDefinition(ID,v),cost=repeatTriggerPrice(cardId,v),reserve=cardId===M?2:0;p.gold=cost+reserve;p.goldSpentThisTurn=0;
 if(cardId===M){p.heroId="hero-bg20-103";p.heroPowerId="hero-power-bg20_hero_103p";p.heroPowerCounters={};p.heroPowerActiveThisTurn=false;}
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r276-ui-choice",playerId:p.id,sourceInstanceId:"r276-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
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
  await page.addInitScript(({key,model})=>{window.__r276Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r276Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r276Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r276Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired));const body=page.locator('[data-unit-instance-id="'+f.body+'"][data-testid^="friendly-unit-"]');await body.waitFor({timeout:30000});const bodyShot=await body.screenshot({type:"jpeg",quality:72});
  let heroGems=0,heroUses=0,spellAttack=0,spellHealth=0,reloads=2;let effectShot;
  if(f.cardId===M){
   const hud=page.getByTestId("human-hero-power");assert.ok((await hud.getAttribute("aria-label")).includes("血脉连接"));
   const before=native.players[0],after=gameReducer(native,{type:"ACTIVATE_HERO_POWER"});assert.equal(after.players[0].gold,before.gold-1);assert.equal(after.players[0].hand.length,4);assert.ok(after.players[0].hand.every(c=>c.kind==="bloodGem"));assert.equal(after.players[0].heroPowerCounters.blackthornPlays,1);
   await press(hud);await exact(after);await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:20000});await reload(after);reloads++;native=normalizePersistedGameState(clean(after));
   const second=gameReducer(native,{type:"ACTIVATE_HERO_POWER"});assert.equal(second.players[0].gold,0);assert.equal(second.players[0].hand.length,8);assert.equal(second.players[0].heroPowerCounters.blackthornPlays,2);
   await press(hud);await exact(second);await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:20000});await reload(second);reloads++;
   heroGems=second.players[0].hand.length;heroUses=second.players[0].heroPowerCounters.blackthornPlays;effectShot=await hud.screenshot({type:"jpeg",quality:72});
  }else{
   const before=native.players[0],battle=gameReducer(native,{type:"END_TURN"});assert.equal(battle.phase,"combat");spellAttack=battle.players[0].tavernSpellAttackBonus-before.tavernSpellAttackBonus;spellHealth=battle.players[0].tavernSpellHealthBonus-before.tavernSpellHealthBonus;assert.equal(spellAttack,2);assert.equal(spellHealth,2);
   await press(page.getByTestId("end-turn"));await exact(battle);
   if(touch){const panel=page.locator(".info-panel");await page.locator('.info-panel[data-open="true"]').waitFor({timeout:30000});const close=panel.getByRole("button",{name:"关闭详情面板"});await close.waitFor();await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const s=getComputedStyle(document.querySelector(".info-panel"));return s.opacity==="0"&&s.pointerEvents==="none";},null,{timeout:15000});}
   const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});effectShot=await result.screenshot({type:"jpeg",quality:72});
   const actual=await saved();assert.deepEqual(actual.lastBattle,clean(battle.lastBattle));const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);assert.equal(next.phase,"recruit");assert.equal(next.players[0].tavernSpellAttackBonus,before.tavernSpellAttackBonus+2);await reload(next);reloads++;
  }
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R276_CARD "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualChoice:true,actualGold:f.cost,heroGems,heroUses,spellAttack,spellHealth,exactWholeStateReloads:reloads,cardSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),effectSha:createHash("sha256").update(effectShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r276Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
