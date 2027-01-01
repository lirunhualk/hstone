/** Real Greater Murloc growth Trinket choice and actual combat events, versioned three-width full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getTrinketProgressText} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V238_ROSTER_VERSION as N,S15_MURKY_STICKER_ID as M,S15_DRAMALOC_STICKER_ID as R,murlocGrowthPrice,murkyGrowthStats} from "../lib/game/s15-rotation-v238.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V237_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v237.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

function fixture(v,cardId){
 let s=createGame(2,1000,F,v);assert.ok(s.activeTribes.includes("murloc")&&s.activeTribes.includes("naga"));
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const buy=(id,play)=>{const inv={...s.pool};assert.ok(inv[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);inv[id]--;s.pool=inv;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const h=s.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId===id).at(-1);assert.ok(h);if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:h.instanceId});return h.instanceId;};
 buy("BG32_330",true);buy("BG23_002",true);assert.equal(s.players[0].battlecriesTriggered,1);
 let pendingBody;if(cardId===M){pendingBody=buy("BG23_002",false);}else{buy("s15-BG29_300",true);buy("BG26_159",false);buy("BG20_100",false);const hand=s.players[0].hand.filter(c=>c.kind==="minion");assert.equal(hand.length,2);hand[0].attack=7;hand[1].attack=19;}
 const p=s.players[0],body=p.board[0];body.attack=50;body.health=40;body.taunt=true;body.divineShield=false;
 s.players[1].board=[{...structuredClone(body),instanceId:"r283-ui-wall",attack:1,health:1,taunt:true,poolCopies:0}];
 const tier="greater",ID=tier+"-trinket-"+cardId.toLowerCase().replaceAll("_","-"),t=getTrinketDefinition(ID,v),cost=murlocGrowthPrice(cardId,v);p.gold=cost;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r283-ui-choice",playerId:p.id,sourceInstanceId:"r283-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 return {v,cardId,ID,model,body:body.instanceId,pendingBody,cost,name:t.name,description:t.description};
}
const models=[N,O].flatMap(v=>[fixture(v,M),fixture(v,R)]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,0);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r283Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r283Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r283Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r283Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired)),reloads=2,progress=[];
  const hud=page.getByTestId("trinket-hud");
  async function checkProgress(state){
   const expected=getTrinketProgressText(state.players[0],ID,f.v);assert.ok(expected);
   await hud.waitFor({timeout:30000});assert.ok((await hud.getAttribute("title")).includes(expected));assert.ok((await hud.getAttribute("aria-label")).includes(expected));
   await press(hud);const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:15000});assert.ok((await overview.innerText()).includes(expected));const close=overview.getByTestId("close-lobby-overview");await press(close);await overview.waitFor({state:"hidden",timeout:15000});progress.push(expected);
  }
  if(f.cardId===M){
   await checkProgress(native);const card=page.locator('[data-unit-instance-id="'+f.pendingBody+'"][data-testid^="hand-card-"]');await card.waitFor({timeout:30000});await press(card);
   const play=page.getByTestId("play-selected");await play.waitFor({timeout:15000});await play.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="play-selected"]');if(!e||e.disabled)return false;const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!h&&e.contains(h);},null,{timeout:15000});
   const played=gameReducer(native,{type:"PLAY_HAND_CARD",cardInstanceId:f.pendingBody});assert.equal(played.players[0].battlecriesTriggered,2);await press(play);await page.getByTestId("skip-recruit-feedback-presentation").waitFor({state:"hidden",timeout:20000});await exact(played);await reload(played);reloads++;native=normalizePersistedGameState(clean(played));await checkProgress(native);
  }
  const p=native.players[0],board=page.locator('[data-unit-instance-id="'+f.body+'"][data-testid^="friendly-unit-"]');await board.waitFor({timeout:30000});const bodyShot=await board.screenshot({type:"jpeg",quality:72});
  const pre=p.board.map(m=>({id:m.instanceId,attack:m.attack,health:m.health}));const battle=gameReducer(native,{type:"END_TURN"});assert.equal(battle.phase,"combat");
  const events=battle.lastBattle.events,trigger=events.filter(e=>e.actorInstanceId===ID&&e.actorPlayerId===p.id&&e.type==="buff");let grantedTargets=[];
  if(f.cardId===M){const stats=murkyGrowthStats(f.v,2);assert.deepEqual(battle.players[0].board.map(m=>({id:m.instanceId,attack:m.attack,health:m.health})),pre.map((m,i)=>({...m,attack:m.attack+(i<2?stats.attack:0),health:m.health+(i<2?stats.health:0)})));grantedTargets=pre.slice(0,2).map(m=>m.id);}
  else{const ids=[p.board[0].instanceId,p.board[2].instanceId];assert.deepEqual(trigger.map(e=>[e.targetInstanceId,e.attackDelta,e.retained]),ids.map(id=>[id,19,false]));assert.deepEqual(battle.players[0].board.map(m=>({id:m.instanceId,attack:m.attack,health:m.health})),pre);grantedTargets=ids;}
  await press(page.getByTestId("end-turn"));await exact(battle);
  if(touch){const panel=page.locator(".info-panel");await page.locator('.info-panel[data-open="true"]').waitFor({timeout:30000});const close=panel.getByRole("button",{name:"关闭详情面板"});await close.waitFor();
   await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});
   await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const s=getComputedStyle(document.querySelector(".info-panel"));return s.opacity==="0"&&s.pointerEvents==="none";},null,{timeout:15000});}
  const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});

  const actual=await saved();assert.deepEqual(actual.lastBattle,clean(battle.lastBattle));
  const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);assert.equal(next.phase,"recruit");await reload(next);
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R283_CARD "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualChoice:true,actualEndTurn:true,actualGold:f.cost,actualTriggers:grantedTargets.length,grantedTargets,progress,exactWholeStateReloads:reloads+1,cardSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r283Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
