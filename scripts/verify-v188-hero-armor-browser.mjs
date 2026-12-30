/** Real local launcher and four affected Hero choices across desktop/compact/touch.
 * Old save initialization and actual new start use versioned armor and UI label. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer,getHeroDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V187_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v187.ts";
import {S15_V188_ROSTER_VERSION as NEW,S15_V188_HERO_ARMOR as ARMOR} from "../lib/game/s15-rotation-v188.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const heroes=Object.keys(ARMOR);
function fixture(id){
 for(let i=0;i<512;i++){
   const seed=(0x219900+Math.imul(i,0x9e3779b1))>>>0;
   if(seed>=103580001&&seed<=103592000)continue; // controlled only, no overlap with natural envelopes
   const n=createLobbyGame(seed,undefined,F,NEW);
   if(n.pendingInteraction?.kind!=="heroChoice"||!n.pendingInteraction.optionIds.includes(id))continue;
   const old=createLobbyGame(seed,undefined,F,OLD);
   assert.deepEqual(old.pendingInteraction?.optionIds,n.pendingInteraction.optionIds);
   const choose=s=>gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:id});
   const current=choose(n),legacy=choose(old);
   if(current.pendingInteraction||legacy.pendingInteraction)continue;
   assert.equal(current.players[0].armor-legacy.players[0].armor,ARMOR[id]-getHeroDefinition(id,OLD).armor);
   assert.ok(normalizePersistedGameState(old)&&normalizePersistedGameState(n)&&normalizePersistedGameState(current)&&normalizePersistedGameState(legacy));
   return {seed,old,n,legacy,current};
 }
 throw Error("No controlled hero fixture "+id);
}
const models=new Map(heroes.map(id=>[id,fixture(id)]));
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
const readSave=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),results=[];
async function press(locator,touch){await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();}
async function choose(page,id,model,touch,version){
  const button=page.locator('.hero-choice-card[data-hero-id="'+id+'"]');await button.waitFor({timeout:30000});
  const cards=page.locator(".hero-choice-card");assert.equal(await cards.count(),4);
  for(const card of await cards.all()){
    const heroId=await card.getAttribute("data-hero-id"),definition=getHeroDefinition(heroId,version);
    const label=card.getByTestId("hero-choice-armor");assert.equal(await label.innerText(),"英雄 · 护甲 "+definition.armor);
    const rect=await label.boundingBox(),bounds=await card.boundingBox();assert.ok(rect&&bounds);
    assert.ok(rect.x>=bounds.x-2&&rect.x+rect.width<=bounds.x+bounds.width+2,"armor preview overflow");
  }
  await press(button,touch);
  await page.waitForFunction(({key,id,armor})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.heroId===id&&p.armor===armor;},{key,id,armor:model.players[0].armor},{timeout:15000});
  await page.getByTestId("hero-choice-dialog").waitFor({state:"hidden",timeout:30000});
  const armor=page.getByTestId("human-armor");await armor.waitFor({timeout:30000});
  const waitDisplayed=()=>page.waitForFunction(value=>document.querySelector('[data-testid="human-armor"]')?.getAttribute("data-displayed-armor")===String(value),model.players[0].armor,{timeout:30000});
  // Hero selection has an asynchronous presentation; assert its
  // actual final visible value, not a transient first rendered frame.
  await waitDisplayed();assert.equal(await armor.getAttribute("data-displayed-armor"),String(model.players[0].armor));
  const stored=await readSave(page);assert.equal(stored.contentVersion,version);assert.equal(stored.players[0].heroPowerId,model.players[0].heroPowerId);
  assert.equal(stored.players[0].armor,model.players[0].armor);
  assert.deepEqual(stored.players.slice(1).map(p=>[p.heroId,p.armor]),model.players.slice(1).map(p=>[p.heroId,p.armor]));
  assert.ok(normalizePersistedGameState(stored));
  await page.reload({waitUntil:"domcontentloaded"});await armor.waitFor({timeout:30000});
  await waitDisplayed();assert.equal(await armor.getAttribute("data-displayed-armor"),String(model.players[0].armor));
  assert.equal((await readSave(page)).contentVersion,version);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");
}
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 const runs=[[heroes[0],{width:1368,height:900}],[heroes[1],{width:1024,height:768}],[heroes[2],{width:390,height:844}],[heroes[3],{width:1368,height:900}]];
 for(const [id,viewport] of runs){
   const f=models.get(id),touch=viewport.width===390,options={viewport,reducedMotion:"reduce",hasTouch:touch,isMobile:touch},errors=[];
   const fresh=await browser.newContext(options),p=await fresh.newPage();p.on("pageerror",e=>errors.push(String(e)));
   const response=await p.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   await p.getByText(/S15渐进卡池 v188/).first().waitFor({timeout:30000});
   await p.evaluate(seed=>{const b=document.querySelector('[data-testid="start-game"]');b.addEventListener("click",()=>{const original=Date.now;Date.now=()=>seed;setTimeout(()=>{Date.now=original;},0);},{once:true,capture:true});},f.seed);
   await press(p.getByTestId("start-game"),touch);await p.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});
   const startSave=await readSave(p);assert.equal(startSave.seed,f.seed);assert.equal(startSave.contentVersion,NEW);assert.deepEqual(startSave.pendingInteraction.optionIds,f.n.pendingInteraction.optionIds);
   await choose(p,id,f.current,touch,NEW);await fresh.close();
   const old=await browser.newContext(options),q=await old.newPage();q.on("pageerror",e=>errors.push(String(e)));
   await q.addInitScript(({key,s})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(s));},{key,s:f.old});
   await q.goto(GAME_URL,{waitUntil:"domcontentloaded"});await choose(q,id,f.legacy,touch,OLD);await old.close();
   assert.deepEqual(errors,[]);results.push({id,viewport,touch,seed:f.seed,newVersion:NEW,oldVersion:OLD,actualNewArmor:f.current.players[0].armor,actualOldArmor:f.legacy.players[0].armor,allFourOfferLabels:true,actualSevenAiArmor:true,reloadSameOrigin:true,errors});console.error("verified",viewport.width,id);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
