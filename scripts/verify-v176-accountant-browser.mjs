/** Actual local launcher, independent saved game fixtures and paid UI refresh. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
const root=fileURLToPath(new URL("../",import.meta.url));
const moduleRoot=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(moduleRoot);
const require=createRequire(path.join(path.resolve(moduleRoot),"package.json"));
const {chromium:playwright}=require("playwright-core");const {default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const repo=p=>import(pathToFileURL(path.join(root,p)).href);
const {createGame,gameReducer}=await repo("lib/game/engine.ts"),{normalizePersistedGameState}=await repo("lib/game/save.ts"),{ACTIVE_GAME_SAVE_KEY:key}=await repo("lib/game/client-save-storage.ts"),{GAME_URL,occupiedLoopbackPort}=await repo("scripts/start-game.mjs");
const {S15_V176_ROSTER_VERSION:NEW}=await repo("lib/game/s15-rotation-v176.ts"),{S15_V175_ROSTER_VERSION:OLD}=await repo("lib/game/s15-rotation-v175.ts"),{FROSTLAMP_SEASON_ID,FROSTLAMP_V176_ACCOUNTANT_ID:NEW_ID,FROSTLAMP_ACCOUNTANT_LEGACY_ID:OLD_ID}=await repo("lib/game/frostlamp-season.ts");
function fixture(version,golden){
 let state=createGame(0x17601,undefined,FROSTLAMP_SEASON_ID,version);state.round=8;state.lobbySystemsEnabled=false;state.systemEventId=null;state.pendingInteraction=null;
 for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];}
 const id=version===NEW?NEW_ID:OLD_ID;
 for(const [definitionId,count] of [["frostlamp-lodge-warden",1],["BG32_111",1],[id,golden?3:1]]){
   const p=state.players[0];p.shop=[];p.gold=30;p.tavernTier=6;
   for(const k of Object.keys(state.pool))state.pool[k]=0;state.pool[definitionId]=count;
   state=gameReducer(state,{type:"REFRESH_SHOP"});assert.equal(state.players[0].shop.length,count);
   for(let i=0;i<count;i++)state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
   const c=state.players[0].hand.find(c=>c.definitionId===definitionId);assert.ok(c);
   state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});
 }
 state.players[0].gold=20;
 for(let i=0;i<4;i++)state=gameReducer(state,{type:"REFRESH_SHOP"});
 assert.ok(normalizePersistedGameState(structuredClone(state)));
 const source=state.players[0].board.find(c=>c.definitionId===id);assert.ok(source);assert.equal(source.golden,golden);assert.match(source.description,/还剩1枚/);
 return {state,source,version,golden};
}
const cases=[{...fixture(NEW,false),viewport:{width:1368,height:900},touch:false},{...fixture(NEW,true),viewport:{width:390,height:844},touch:true},{...fixture(OLD,false),viewport:{width:1024,height:768},touch:false}];
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an already running local game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d)});child.stderr.on("data",d=>{log+=String(d)});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const {state,source,version,golden,viewport,touch} of cases){
   const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,state})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(state));},{key,state});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   const card=page.locator('[data-unit-instance-id="'+source.instanceId+'"]').first();
   await card.waitFor({timeout:30000});assert.match(await card.innerText(),/炉火记账员/);
   if(golden)assert.match(await card.innerText(),/金色/);
   await card.click();
   const description=version===OLD?/本随从获得\+2\/\+3/:golden?/你的中立随从获得\+4\/\+4/:/你的中立随从获得\+2\/\+2/;
   await page.getByText(description).first().waitFor({timeout:10000});
   await page.waitForFunction(()=>[...document.images].some(i=>i.src.includes("frostlamp-hearth-accountant.webp")&&i.complete&&i.naturalWidth>0));
   const close=page.getByRole("button",{name:"关闭详情面板"});if(await close.isVisible())await close.click();
   // Actual one-gold UI action from 4/5 saved progress.
   await page.getByTestId("refresh-shop").click();
   await page.waitForFunction(({key,id})=>{const s=JSON.parse(localStorage.getItem(key));return s.players[0].board.find(c=>c.instanceId===id)?.effectCounters?.goldSpendProgress===0},{key,id:source.instanceId},{timeout:20000});
   const result=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.equal(result.contentVersion,version);assert.equal(result.players[0].gold,state.players[0].gold-1);
   assert.ok(normalizePersistedGameState(result));const before=state.players[0].board,after=result.players[0].board,points=golden?4:2;
   assert.deepEqual(after.map(c=>c.instanceId),before.map(c=>c.instanceId));
   for(let i=0;i<before.length;i++){const c=before[i],a=after[i],eligible=c.tribe==="neutral"&&c.tribes.length===0;assert.deepEqual([a.attack-c.attack,a.health-c.health],version===OLD?(c===source?[2,3]:[0,0]):(eligible?[points,points]:[0,0]));}
   assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");
   results.push({version,viewport,touch,golden,realCardArt:true,actualPaidRefresh:true,exactPhysicalStats:true,saveRoundTrip:true,errors});
   console.error("verified",version,viewport.width,golden);await context.close();
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
