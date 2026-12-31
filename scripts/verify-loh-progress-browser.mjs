/** Real local-origin Loh combat countdown, automatic triple reward, real Discover and no repeat; current/older saves, three widths. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer,getTrinketDefinition} from "../lib/game/engine.ts";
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
const POWER="hero-power-bg33_hero_001p_alt",HERO="hero-bg33-001",count=s=>s.players[0].heroPowerCounters.luoAttacks,granted=s=>s.players[0].heroPowerCounters.luoGranted,rewards=s=>s.players[0].hand.filter(c=>c.kind==="tripleReward");
function fixture(v){
 let s=createLobbyGame(153652,undefined,F,v);assert.equal(s.systemEventId,"system-event-mimiron-clockwork");assert.ok(s.pendingInteraction.optionIds.includes(HERO));
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});assert.equal(count(s),15);
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_MINION",handIndex:0});const template=structuredClone(s.players[0].board[0]);
 for(const [i,p] of s.players.entries()){
  p.board=Array.from({length:2},(_,j)=>({...structuredClone(template),instanceId:"r257-ui-"+i+"-"+j,attack:1,health:7,poolCopies:0,taunt:false,divineShield:false,reborn:false,stealth:false,poisonous:false,venomous:false,windfury:false,cleave:false}));
  p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];if(i){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};}
 }
 return normalized(s);
}
const models=[N,O].map(v=>({v,model:fixture(v)}));assert.equal(await occupiedLoopbackPort(),null,"Do not disturb another service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r257Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r257Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async native=>{
   const expected=clean(native);await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r257Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected},{timeout:30000});
   assert.deepEqual(await saved(),expected);return expected;
  };
  const reload=async native=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});return exact(normalized(native));};
  const hud=page.getByTestId("human-hero-power"),history=[],shots=[];
  async function progress(s,label,shot=false){
   const expected=getHeroPowerProgressText(POWER,s.players[0].heroPowerCounters,s.round,f.v),row=hud.locator(viewport.width<=1100?".hero-power-compact-progress":".hero-power-description");
   await row.waitFor({timeout:30000});await row.scrollIntoViewIfNeeded();await page.waitForFunction(({selector,value})=>document.querySelector('[data-testid="human-hero-power"] '+selector)?.textContent?.trim()===value,{selector:viewport.width<=1100?".hero-power-compact-progress":".hero-power-description",value:expected},{timeout:20000});
   assert.equal((await row.innerText()).trim(),expected);const aria=await hud.getAttribute("aria-label"),title=await hud.getAttribute("title");
   for(const full of [aria,title]){assert.ok(full.includes(expected));assert.ok(full.includes("在15个友方随从攻击后，获取一份三连奖励。"));assert.ok(!full.includes("还剩15个！"));}
   const geometry=await row.evaluate(e=>{const r=e.getBoundingClientRect(),style=getComputedStyle(e);return {width:r.width,height:r.height,scroll:e.scrollWidth,client:e.clientWidth,display:style.display,visibility:style.visibility};});
   assert.ok(geometry.width>0&&geometry.height>0&&geometry.display!=="none"&&geometry.visibility==="visible");assert.ok(geometry.scroll<=geometry.client+1,"Loh status is visibly clipped");
   history.push({label,round:s.round,phase:s.phase,counter:count(s),granted:granted(s),text:expected,geometry});
   if(shot){const buffer=await hud.screenshot({type:"jpeg",quality:75});shots.push({label,sha:createHash("sha256").update(buffer).digest("hex"),bytes:buffer.length});}
  }
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){await press(panel.getByRole("button",{name:"关闭详情面板"}));await page.locator('.info-panel[data-open="false"]').waitFor();}}
  async function actualCombat(native,postCount,tag){
   await closeDetails();const battle=gameReducer(native,{type:"END_TURN"});assert.equal(count(battle),postCount);assert.ok(battle.lastBattle);
   const own=battle.lastBattle.events.filter(e=>e.type==="attack"&&e.actorPlayerId==="player-0").length,opp=battle.lastBattle.events.filter(e=>e.type==="attack"&&e.actorPlayerId!=="player-0").length;
   assert.equal(count(battle),Math.max(0,count(native)-own));await press(page.getByTestId("end-turn"));await exact(battle);await progress(battle,tag+"-combat",false);
   if(touch){
    const panel=page.locator('.info-panel[data-open="true"]'),close=panel.getByRole("button",{name:"关闭详情面板"});
    await panel.waitFor({timeout:15000});await close.waitFor({timeout:15000});await close.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>{const e=document.querySelector('.info-panel[data-open="true"] .mobile-info-close');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),style=getComputedStyle(e.closest(".info-panel"));return style.opacity==="1"&&style.pointerEvents==="auto"&&!!hit&&e.contains(hit);},null,{timeout:10000});
    const open=await close.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2),p=e.closest(".info-panel"),style=getComputedStyle(p);return {open:p.dataset.open,opacity:style.opacity,pointerEvents:style.pointerEvents,actualHit:!!hit&&e.contains(hit)};});
    assert.deepEqual(open,{open:"true",opacity:"1",pointerEvents:"auto",actualHit:true});
    await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.info-panel[data-open="false"]');return p&&getComputedStyle(p).pointerEvents==="none"&&getComputedStyle(p).opacity==="0";},null,{timeout:10000});
    console.log("R257_MOBILE_BATTLE_DRAWER "+JSON.stringify({version:f.v,round:battle.round,actualCloseTap:true,...open,closed:true}));
   }
   // Let the real playback finish; its optional skip button can unmount between visibility and pointer action.
   const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});
   const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);
   return {next,own,opp};
  }
  let native=f.model;await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(native);await progress(native,"initial",true);
  const attacks=[];
  for(const remaining of [8,1,0]){
   const r=await actualCombat(native,remaining,"round-"+native.round);native=r.next;attacks.push({own:r.own,opponent:r.opp,remaining});assert.equal(count(native),remaining);assert.equal(granted(native),remaining===0?1:0);assert.equal(rewards(native).length,remaining===0?1:0);
   await progress(native,"recruit-"+native.round,remaining===8||remaining===0);
   if(remaining===8||remaining===0){native=await reload(native);await progress(native,"reload-"+native.round);}
  }
  assert.deepEqual(attacks,[{own:7,opponent:7,remaining:8},{own:7,opponent:7,remaining:1},{own:2,opponent:4,remaining:0}]);
  const reward=rewards(native)[0],index=native.players[0].hand.indexOf(reward);assert.equal(reward.tier,3);
  const rewardCard=page.getByTestId("triple-reward-card-"+index);await rewardCard.waitFor({timeout:20000});assert.match(await rewardCard.getAttribute("aria-label"),/三连奖励，发现一个 3 级随从/);
  const cast=gameReducer(native,{type:"PLAY_HAND_CARD",cardInstanceId:reward.instanceId});
  assert.equal(cast.pendingInteraction?.kind,"discover");assert.equal(cast.pendingInteraction.completionSource,"tripleRewardCast");assert.equal(cast.pendingInteraction.options.length,3);assert.ok(cast.pendingInteraction.options.every(c=>c.kind==="minion"&&c.tier===3));
  await press(rewardCard);await exact(cast);const dialog=page.getByTestId("discover-dialog");await dialog.waitFor({timeout:20000});
  for(let i=0;i<3;i++){const option=dialog.getByTestId("discover-option-"+i);await option.waitFor({timeout:10000});assert.ok((await option.innerText()).includes(cast.pendingInteraction.options[i].name));}
  const shot=await dialog.screenshot({type:"jpeg",quality:75});shots.push({label:"real-three-choice-discover",sha:createHash("sha256").update(shot).digest("hex"),bytes:shot.length});
  native=await reload(cast);await dialog.waitFor({timeout:20000});assert.equal(native.pendingInteraction.completionSource,"tripleRewardCast");assert.equal(native.pendingInteraction.options.length,3);
  const choice=native.pendingInteraction.options[0],resolution=gameReducer(native,{type:"RESOLVE_INTERACTION",interactionId:native.pendingInteraction.interactionId,optionInstanceId:choice.instanceId});
  await press(dialog.getByTestId("discover-option-0"));await exact(resolution);await dialog.waitFor({state:"hidden",timeout:20000});await page.getByTestId("skip-discover-choice-presentation").waitFor({state:"hidden",timeout:20000});
  const chosen=resolution.players[0].hand.find(c=>c.instanceId===choice.instanceId);assert.ok(chosen?.kind==="minion");assert.equal(chosen.tier,3);assert.equal(chosen.poolCopies,1);assert.equal(rewards(resolution).length,0);assert.equal(granted(resolution),1);
  native=await reload(resolution);await progress(native,"settled-reload",true);
  const after=[];
  for(let i=0;i<2;i++){const r=await actualCombat(native,0,"after-reward-"+native.round);native=r.next;assert.equal(granted(native),1);assert.equal(rewards(native).length,0);after.push({own:r.own,opponent:r.opp});if(!native.pendingInteraction)await progress(native,"no-repeat-"+native.round);}
  assert.ok(after.some(r=>r.own>0),"one genuine attack after completion must leave zero clamped");
  if(native.pendingInteraction?.kind==="trinketChoice"){
   const option=native.pendingInteraction.optionIds.find(id=>getTrinketDefinition(id,f.v).cost===0);assert.ok(option);
   const trinket=page.getByTestId("trinket-choice-dialog");await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:25000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
   const next=gameReducer(native,{type:"RESOLVE_INTERACTION",interactionId:native.pendingInteraction.interactionId,optionInstanceId:option});
   await press(trinket.locator('[data-trinket-option-id="'+option+'"]'));await press(page.getByTestId("confirm-trinket-choice"));await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await exact(next);native=next;
  }
  assert.equal(granted(native),1);assert.equal(rewards(native).length,0);await progress(native,"no-repeat",true);native=await reload(native);await progress(native,"final-reload");
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R257_LOH "+JSON.stringify({width:viewport.width,version:f.v,actualAttacks:attacks,after,history,shots,exactWholeStateReloads:5,actualReward:reward.instanceId,actualDiscoverChoices:3,selected:chosen.instanceId,poolCopies:chosen.poolCopies,noRepeatedReward:true}));
  await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
