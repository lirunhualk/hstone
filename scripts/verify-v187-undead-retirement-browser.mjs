/** Actual launcher + browser: historical golden/held shop identity survives; new start uses v187. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V186_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v186.ts";
import {S15_V187_ROSTER_VERSION as NEW,S15_V187_RETIRED_MINION_IDS as retired} from "../lib/game/s15-rotation-v187.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url));
const prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const survivor="BG28_308",frozenId="BG34_765",portrait="lesser-trinket-bg30-magicitem-301";
let state=createGame(360453,undefined,FROSTLAMP_SEASON_ID,OLD);assert.ok(state.activeTribes.includes("undead")&&state.pool[survivor]>=3&&state.pool[frozenId]>=1);state.round=9;state.lobbySystemsEnabled=false;state.systemEventId=null;state.pendingInteraction=null;
function shop(id,n){
 const p=state.players[0];Object.assign(p,{heroPowerId:null,heroPowerCounters:{},shop:[],spellShop:null,additionalSpellShop:[],gold:30,tavernTier:6,frozen:false});
 for(const k of Object.keys(state.pool))state.pool[k]=0;for(const k of Object.keys(state.spellPool))state.spellPool[k]=0;
 state.pool[id]=n;state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop.length,n);assert.ok(state.players[0].shop.every(c=>c.definitionId===id));
}
state.players[0].gold=30;state.pendingInteraction={kind:"trinketChoice",interactionId:"v187-browser-eternal",playerId:state.players[0].id,sourceInstanceId:"browser-eternal-source",trinketTier:"lesser",optionIds:[portrait]};
state=gameReducer(state,{type:"RESOLVE_INTERACTION",interactionId:"v187-browser-eternal",optionInstanceId:portrait});assert.ok(state.players[0].trinketIds.includes(portrait));assert.ok(state.players[0].hand.some(c=>c.definitionId==="BG25_008"));
shop(survivor,3);for(let i=0;i<3;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
const golden=state.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===survivor);assert.ok(golden?.golden);
state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:golden.instanceId});
shop(frozenId,1);state=gameReducer(state,{type:"TOGGLE_FREEZE"});state.players[0].gold=10;
const source=state.players[0].board.find(c=>c.definitionId===survivor),frozen=state.players[0].shop[0];assert.ok(source?.golden&&frozen?.definitionId===frozenId&&state.players[0].frozen);
const model=normalizePersistedGameState(structuredClone(state));assert.ok(model);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an existing game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d)});child.stderr.on("data",d=>{log+=String(d)});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const context=await browser.newContext({viewport,reducedMotion:"reduce",hasTouch:viewport.width<500,isMobile:viewport.width<500}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const card=page.locator('[data-unit-instance-id="'+source.instanceId+'"][data-testid^="friendly-unit-"]');await card.waitFor({timeout:30000});assert.match(await card.innerText(),/大巫妖克尔苏加德/);
  if(viewport.width<500)await card.tap();else await card.click();await page.getByText(/消灭相邻的亡灵/).first().waitFor({timeout:10000});
  const oldSave=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(oldSave.contentVersion,OLD);assert.ok(oldSave.players[0].board.some(c=>c.instanceId===source.instanceId&&c.golden));assert.ok(oldSave.players[0].shop.some(c=>c.instanceId===frozen.instanceId));assert.ok(oldSave.players[0].frozen);assert.ok(oldSave.players[0].trinketIds.includes(portrait));
  await page.reload({waitUntil:"domcontentloaded"});await card.waitFor({timeout:30000});assert.equal(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).contentVersion,key),OLD);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);await context.close();
  const fresh=await browser.newContext({viewport,reducedMotion:"reduce",hasTouch:viewport.width<500,isMobile:viewport.width<500}),p=await fresh.newPage(),newErrors=[];p.on("pageerror",e=>newErrors.push(String(e)));
  await p.goto(GAME_URL,{waitUntil:"domcontentloaded"});await p.getByText(/S15渐进卡池 v187/).first().waitFor({timeout:30000});await p.getByTestId("start-game").click();await p.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});
  const save=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(save.contentVersion,NEW);assert.ok(retired.every(id=>!Object.hasOwn(save.pool,id)));assert.ok(Object.hasOwn(save.pool,"BG25_008"));assert.ok(normalizePersistedGameState(save));assert.deepEqual(newErrors,[]);await fresh.close();
  results.push({viewport,oldVersion:OLD,oldGoldenAndFrozenRestored:true,oldActualPortraitGrantedAndRestored:true,oldReloadVersionPreserved:true,nativeStartVersion:NEW,retiredPoolAbsent:retired.length,errors:[...errors,...newErrors]});console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
