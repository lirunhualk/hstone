/** Real browser measurements of the compact hero HUD and exact native interactions.
 * Baseline mode uses frozen parent launcher and records evidence without playing a game.
 * All fixture seeds are controlled UI setup only, not AI benchmark samples. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {mkdirSync} from "node:fs";
import {createGame,createLobbyGame,gameReducer,getHeroPowerActivationQuote} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {HERO_DEFINITIONS,getHeroDefinition} from "../lib/game/hero-powers.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V182_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v182.ts";
import {S15_V183_ROSTER_VERSION as CURRENT,S15_RENO_HERO_ID as RENO} from "../lib/game/s15-rotation-v183.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const baseline=process.argv.includes("--baseline"),railOnly=process.argv.includes("--rail-only"),finalMatrix=process.argv.includes("--final-matrix"),serverRoot=process.env.HSTONE_TEST_SERVER_ROOT??root;
const screenshots=process.env.HSTONE_TEST_SCREENSHOTS;if(screenshots)mkdirSync(screenshots,{recursive:true});
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function selectHero(s,id){assert.ok(s.pendingInteraction?.kind==="heroChoice"&&s.pendingInteraction.optionIds.includes(id));return gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});}
function normal(s){const value=normalizePersistedGameState(structuredClone(s));assert.ok(value);return value;}
function buyPlay(s,filter=()=>true){
 const p=s.players[0];p.gold=10;const n=p.shop.findIndex(c=>!getMinionDefinition(c.definitionId).battlecry?.length&&filter(c));assert.ok(n>=0);
 const id=p.shop[n].instanceId;s=gameReducer(s,{type:"BUY_MINION",shopIndex:n});assert.ok(s.players[0].hand.some(c=>c.instanceId===id));
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:id});assert.ok(s.players[0].board.some(c=>c.instanceId===id));assert.equal(s.pendingInteraction,null);return {state:normal(s),id};
}
let reno=selectHero(createLobbyGame(103481202,undefined,F,CURRENT),RENO);const unavailable=normal(reno);const bought=buyPlay(reno);reno=bought.state;
let used=gameReducer(reno,{type:"ACTIVATE_HERO_POWER",targetInstanceId:bought.id});used.round++;used.players[0].heroPowerActiveThisTurn=false;used=normal(used);assert.equal(used.players[0].heroPowerCounters.renoUsed,1);
function findLobby(hero,version,filter=()=>true){for(let n=0;n<240;n++){
 const s=createLobbyGame(0x21000+n*7919,undefined,F,version);
 if(s.pendingInteraction?.kind!=="heroChoice"||!s.pendingInteraction.optionIds.includes(hero))continue;
 const chosen=selectHero(s,hero);if(!chosen.pendingInteraction&&filter(chosen))return chosen;
}throw Error("no controlled fixture Hero "+hero);}
const georgeLobby=findLobby("hero-tb-15",OLD,s=>s.players[0].shop.some(c=>!getMinionDefinition(c.definitionId).battlecry?.length&&!c.divineShield));const george=buyPlay(georgeLobby,c=>!c.divineShield);
const poor=structuredClone(george.state);poor.players[0].gold=0;
const passiveHero=HERO_DEFINITIONS.find(h=>h.heroPowerId==="hero-power-verdant-spheres");assert.ok(passiveHero);
let passive=findLobby(passiveHero.id,OLD);passive.players[0].gold=10;
for(let i=0;i<2;i++)passive=gameReducer(passive,{type:"BUY_MINION",shopIndex:0});
assert.equal(passive.players[0].heroPowerCounters.kaelthasMinions,2);passive=normal(passive);
const oldNeutral=normal(createGame(0x210AA,undefined,F,OLD));
const fixtures=[
 {name:"reno-ready",state:reno,target:bought.id},
 {name:"reno-used",state:used,target:null},
 {name:"reno-no-target",state:unavailable,target:null},
 {name:"george-ready",state:george.state,target:george.id},
 {name:"george-poor",state:normal(poor),target:null},
 {name:"passive-progress",state:passive,target:null},
 {name:"old-neutral",state:oldNeutral,target:null},
];
const widths=[{width:1368,height:900},{width:1101,height:768},{width:1100,height:768},{width:1024,height:768},{width:901,height:768},{width:900,height:768},{width:390,height:844,touch:true},{width:360,height:740,touch:true}];
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb any existing local game.");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:serverRoot,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
async function readSave(page){return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);}
async function geometry(page){
 return page.evaluate(()=>{
  const hud=document.querySelector(".top-hud"),power=document.querySelector('[data-testid="human-hero-power"]');
  function box(e){if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:Math.round(r.x*10)/10,y:Math.round(r.y*10)/10,w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10,visible:r.width>0&&r.height>0&&s.display!=="none"&&s.visibility!=="hidden",text:e.textContent?.trim()??"",display:s.display,position:s.position,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};}
  function hit(e){if(!e)return false;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return x>=0&&x<innerWidth&&y>=0&&y<innerHeight&&e.contains(document.elementFromPoint(x,y));}
  const end=document.querySelector('[data-testid="end-turn"]'),side=document.querySelector(".info-panel"),board=document.querySelector(".board-panel"),shop=document.querySelector(".shop-panel");
  return {viewport:{width:innerWidth,height:innerHeight},hud:box(hud),hudScrollWidth:hud.scrollWidth,hudClientWidth:hud.clientWidth,hudScrollLeft:hud.scrollLeft,
   power:box(power),powerTag:power.tagName,disabled:power.disabled??null,ariaLabel:power.getAttribute("aria-label"),title:power.getAttribute("title"),powerHit:hit(power),
   fee:box(power.querySelector(".hero-power-cost-badge")),used:box(power.querySelector(".hero-power-used-label")),progress:box(power.querySelector(".hero-power-compact-progress")),
   description:box(power.querySelector(".hero-power-description")??power.querySelector("span:not(.hero-hud-portrait):not(.hero-power-cost-badge):not(.hero-power-used-label)")),
   heroName:box(power.querySelector("small")),skill:box(power.querySelector("strong")),portrait:box(power.querySelector(".hero-hud-portrait")),portraitArt:box(power.querySelector(".hero-hud-portrait .card-art")),end:box(end),endHit:hit(end),
   hudChildren:[...hud.children].map(e=>({className:e.className,box:box(e)})),board:box(board),shop:box(shop),side:box(side),docWidth:document.documentElement.scrollWidth};
 });
}
function within(child,container,tolerance=1.5){
 return child.x>=container.x-tolerance&&child.y>=container.y-tolerance&&
  child.x+child.w<=container.x+container.w+tolerance&&child.y+child.h<=container.y+container.h+tolerance;
}
function overlap(a,b){return Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1;}
function assertCandidate(fixture,viewport,initial,g){
 const compact=viewport.width<=1100;
 assert.ok(g.power.visible&&g.powerHit,"Hero HUD not actually reachable "+fixture.name+"/"+viewport.width);
 assert.ok(initial.endHit&&g.endHit,"end turn must stay directly clickable "+fixture.name+"/"+viewport.width);
 assert.ok(g.power.x>=-1&&g.power.x+g.power.w<=viewport.width+1,"Hero HUD must fit after scrolling");
 assert.ok(g.power.y>=-.5&&g.power.y+g.power.h<=g.hud.y+g.hud.h+1.5,"Hero HUD must stay within top row: "+JSON.stringify({fixture:fixture.name,viewport,power:g.power,hud:g.hud}));
 assert.ok(!overlap(g.power,g.end),"Hero HUD overlaps end turn");
 assert.ok(g.docWidth<=viewport.width+1,"outer document horizontal overflow");
 assert.ok(g.board.y>=g.hud.y+g.hud.h-1&&g.shop.y>=g.hud.y+g.hud.h-1,"HUD overlaps play area");
 const visible=[g.heroName,g.skill,g.fee,g.used,g.progress,g.description,g.portrait].filter(x=>x?.visible);
 for(const box of visible)assert.ok(within(box,g.power),"Hero label/portrait outside card: "+JSON.stringify({fixture:fixture.name,viewport,box,power:g.power}));
 for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++)assert.ok(!overlap(visible[i],visible[j]),"Hero labels overlap: "+JSON.stringify({fixture:fixture.name,viewport,a:visible[i],b:visible[j]}));
 const expected={
  "reno-ready":{fee:"0 币",progress:"本局尚可使用1次",tag:"BUTTON",disabled:false},
  "reno-used":{used:"已使用",progress:"本局已使用",tag:"DIV"},
  "reno-no-target":{fee:"0 币",progress:"本局尚可使用1次",tag:"BUTTON",disabled:true},
  "george-ready":{fee:"1 币",progress:"可使用",tag:"BUTTON",disabled:false},
  "george-poor":{fee:"1 币",progress:"金币不足",tag:"BUTTON",disabled:true},
  "passive-progress":{progress:"已购买2/3个随从",tag:"DIV"},
  "old-neutral":{progress:"旧存档",tag:"DIV"},
 }[fixture.name];
 assert.equal(g.powerTag,expected.tag);if(expected.disabled!==undefined)assert.equal(g.disabled,expected.disabled);
 if(expected.fee){assert.ok(g.fee?.visible);assert.equal(g.fee.text,expected.fee);}
 else assert.ok(!g.fee?.visible);
 if(expected.used){assert.ok(g.used?.visible);assert.equal(g.used.text,expected.used);}
 else assert.ok(!g.used?.visible);
 if(compact){
  assert.equal(g.description.visible,false);assert.ok(!g.portrait?.visible);assert.ok(g.progress?.visible);
  assert.equal(g.progress.text,expected.progress);
  assert.ok(g.progress.scrollWidth<=g.progress.clientWidth+1,"controlled important progress truncated "+fixture.name+"/"+viewport.width);
 }else{
  assert.ok(g.description.visible);assert.ok(!g.progress?.visible);
  if(fixture.state.players[0].heroId){assert.ok(g.portrait?.visible);assert.ok(g.portraitArt?.visible&&within(g.portraitArt,g.portrait),"portrait artwork must stay in its own visual column");}
 }
}
async function bringPowerIntoVisibleRegion(page){
 await page.evaluate(()=>{
  const hud=document.querySelector(".top-hud"),power=document.querySelector('[data-testid="human-hero-power"]'),actions=document.querySelector(".hud-actions");
  if(hud.scrollWidth>hud.clientWidth&&getComputedStyle(hud).overflowX==="auto"){
   const h=hud.getBoundingClientRect(),a=actions.getBoundingClientRect(),p=power.getBoundingClientRect();
   const sticky=getComputedStyle(actions).position==="sticky"?Math.max(0,a.right-h.left):0;
   const desired=h.left+sticky+(h.width-sticky-p.width)/2;
   hud.scrollLeft+=p.left-desired;
  }
 });
}
async function checkState(page,fixture){
 const expectedHero=fixture.state.players[0].heroId?getHeroDefinition(fixture.state.players[0].heroId,fixture.state.contentVersion).name:null;
 await page.waitForFunction(({expectedHero,version})=>{
  const shell=document.querySelector('[data-testid="game-shell"]'),power=document.querySelector('[data-testid="human-hero-power"]');
  return shell?.dataset.loaded==="true"&&shell.dataset.rosterVersion===version&&power&&
   (expectedHero?power.getAttribute("aria-label")?.includes(expectedHero):power.getAttribute("aria-label")==="英雄与英雄技能：无");
 },{expectedHero,version:fixture.state.contentVersion},{timeout:30000});
 const save=await readSave(page);assert.equal(save.contentVersion,fixture.state.contentVersion);
 assert.equal(save.players[0].heroId,fixture.state.players[0].heroId);
 assert.deepEqual(save.players[0].heroPowerCounters,fixture.state.players[0].heroPowerCounters);
}
async function testActivation(page,fixture,viewport){
 const power=page.getByTestId("human-hero-power");
 const before=await readSave(page),p=before.players[0],quote=getHeroPowerActivationQuote(before,p.id);assert.ok(quote?.usable);
 await bringPowerIntoVisibleRegion(page);
 const pre=await geometry(page);assert.ok(pre.powerHit,"hero HUD must be hit-testable even when horizontal scroll is needed");
 if(viewport.touch)await power.tap();else if(viewport.width===1100){await power.focus();await page.keyboard.press("Enter");}else await power.click();
 const expectedIds=[...p.board,...p.shop].filter(c=>getHeroPowerActivationQuote(before,p.id,c.instanceId)?.usable).map(c=>c.instanceId).sort();
 await page.waitForFunction(()=>document.querySelectorAll(".is-hero-power-target").length>0,null,{timeout:15000});
 const actualIds=await page.locator(".is-hero-power-target").evaluateAll(xs=>xs.map(e=>e.dataset.unitInstanceId).sort());assert.deepEqual(actualIds,expectedIds,"only native legal targets highlighted");
 if(!viewport.touch){await page.keyboard.press("Escape");await page.waitForFunction(()=>document.querySelectorAll(".is-hero-power-target").length===0);await power.focus();await page.keyboard.press("Enter");await page.waitForFunction(()=>document.querySelectorAll(".is-hero-power-target").length>0);}
 const target=page.locator('[data-unit-instance-id="'+fixture.target+'"][data-testid^="friendly-unit-"]');await target.waitFor({timeout:15000});
 if(viewport.touch)await target.tap();else await target.click();
 await page.waitForFunction(({key,hero})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return hero==="reno-ready"?p?.heroPowerCounters?.renoUsed===1:p?.heroPowerActiveThisTurn===true;},{key,hero:fixture.name},{timeout:15000});
 const actual=await readSave(page),expected=gameReducer(before,{type:"ACTIVATE_HERO_POWER",targetInstanceId:fixture.target});
 const a=actual.players[0],e=expected.players[0];assert.deepEqual(a.board,e.board);assert.equal(a.gold,e.gold);assert.deepEqual(a.heroPowerCounters,e.heroPowerCounters);
 assert.deepEqual(actual.pool,expected.pool);assert.deepEqual(a.hand,e.hand);assert.equal(a.heroPowerActiveThisTurn,e.heroPowerActiveThisTurn);
 await page.reload({waitUntil:"domcontentloaded"});await target.waitFor({timeout:30000});await bringPowerIntoVisibleRegion(page);
 assert.equal((await readSave(page)).players[0].heroPowerActiveThisTurn,true);
 const usedGeometry=await geometry(page);assert.ok(usedGeometry.used?.visible&&within(usedGeometry.used,usedGeometry.power),"used label must stay visible inside hero card");
 assert.ok(usedGeometry.powerTag==="DIV"&&usedGeometry.endHit);
 if(viewport.width<=1100){assert.ok(usedGeometry.progress?.visible);assert.match(usedGeometry.progress.text,/本局已使用|本轮已使用/);}
 return {mode:viewport.touch?"touch":viewport.width===1100?"keyboard":"mouse",targetIds:actualIds,settled:true,reloaded:true,usedGeometry};
}
async function testOtherControls(page,fixture,viewport){
 const before=await readSave(page),p=before.players[0],opponent=before.players.find(x=>!x.isHuman);
 const press=async locator=>{if(viewport.touch)await locator.tap();else await locator.click();};
 const visibleHit=async locator=>{await locator.scrollIntoViewIfNeeded();return locator.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});};
 const standing=page.getByTestId("standing-"+opponent.id);assert.ok(await visibleHit(standing),"standing row intercepted");await press(standing);
 await page.locator('.tabs [role="tab"][aria-selected="true"]').filter({hasText:"侦察"}).waitFor({timeout:15000});
 async function closeDetails(){const close=page.locator('.info-panel[data-open="true"]').getByRole("button",{name:"关闭详情面板"});if(await close.isVisible())await press(close);}
 await closeDetails();
 const shop=page.locator('[data-unit-instance-id="'+p.shop[0].instanceId+'"][data-testid^="shop-card-"]');assert.ok(await visibleHit(shop),"shop card intercepted");await press(shop);await page.getByTestId("buy-selected").waitFor({timeout:15000});await closeDetails();
 const unit=page.locator('[data-unit-instance-id="'+fixture.target+'"][data-testid^="friendly-unit-"]');assert.ok(await visibleHit(unit),"board unit intercepted");await press(unit);
 await page.getByTestId("sell-selected").waitFor({timeout:15000});await closeDetails();
 const end=page.getByTestId("end-turn");assert.ok(await visibleHit(end),"end turn hit test failed");
 const beforeEnd=await readSave(page);assert.deepEqual(beforeEnd.players[0].board,before.players[0].board);assert.equal(beforeEnd.players[0].heroPowerCounters.renoUsed,0);
 // Exercise the former misplaced top-right badge area, now inside the actual End button.
 if(viewport.touch)await end.tap();else{
  const bounds=await end.boundingBox();assert.ok(bounds);
  const x=bounds.x+bounds.width-12,y=bounds.y+12;
  assert.ok(await end.evaluate((e,{x,y})=>e.contains(document.elementFromPoint(x,y)),{x,y}),"end-turn top-right area intercepted");
  await page.mouse.click(x,y);
 }
 await page.waitForFunction(({key,round})=>{const x=JSON.parse(localStorage.getItem(key));return x&&(x.phase!=="recruit"||x.round>round);},{key,round:before.round},{timeout:20000});
 return {standing:true,scouting:true,shop:true,board:true,endTurnActual:true,mode:viewport.touch?"touch":"mouse",phase:(await readSave(page)).phase};
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 const rows=[];
 for(const fixture of fixtures){
  // Each fixture/viewport gets isolated storage. Touch viewports use genuine touch contexts.
  for(const viewport of widths){
   if(railOnly&&(fixture.name!=="reno-ready"||![1368,1024,390,360].includes(viewport.width)))continue;
   if(finalMatrix){
    const required={
      "reno-ready":[1368,1101,1100,1024,901,900,390,360],
      "reno-used":[1368,1101,1024,390],
      "reno-no-target":[1024,390],
      "george-ready":[1368,1100,1024,390,360],
      "george-poor":[1024,390],
      "passive-progress":[1368,1101,1024,901,390],
      "old-neutral":[1024,390],
    }[fixture.name];
    if(!required.includes(viewport.width))continue;
   }
   if(baseline&&!(fixture.name==="reno-ready"||fixture.name==="reno-used"||fixture.name==="passive-progress"||fixture.name==="george-ready"))continue;
   if(baseline&&fixture.name!=="reno-ready"&&![1368,1024,390].includes(viewport.width))continue;
   if(!baseline&&!["reno-ready","reno-used","george-ready","passive-progress"].includes(fixture.name)&&![1024,390].includes(viewport.width))continue;
   const {width,height,touch}=viewport,context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce",hasTouch:!!touch,isMobile:!!touch,deviceScaleFactor:1}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,state})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(state));},{key,state:fixture.state});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   await page.getByTestId("human-hero-power").waitFor({timeout:30000});await checkState(page,fixture);
   const initial=await geometry(page);await bringPowerIntoVisibleRegion(page);const scrolled=await geometry(page);if(!baseline)assertCandidate(fixture,viewport,initial,scrolled);
   if(screenshots&&["reno-ready","reno-used"].includes(fixture.name)&&[1368,1024,390].includes(width))await page.screenshot({path:path.join(screenshots,fixture.name+"-"+width+".png")});
   let activation=null,otherControls=null;
   if(railOnly)otherControls=await testOtherControls(page,fixture,viewport);
   else if(!baseline&&fixture.target&&[1368,1100,1024,390,360].includes(width))activation=await testActivation(page,fixture,viewport);
   assert.deepEqual(errors,[]);rows.push({fixture:fixture.name,viewport,initial,scrolled,activation,otherControls,errors});
   console.error(fixture.name,width);
   await context.close();
  }
 }
 console.log(JSON.stringify({origin:GAME_URL,baseline,railOnly,finalMatrix,rows},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
