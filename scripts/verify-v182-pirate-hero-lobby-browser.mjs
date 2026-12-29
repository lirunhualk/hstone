/** Real native launcher: v181 pending Hero save remains playable, v182 new Pirate lobby excludes both Heroes. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V181_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v181.ts";
import {S15_V182_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v182.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const forbidden=["hero-sindragosa","hero-millhouse-manastorm"],pirateSeed=103473774,otherSeed=103474406;
const old=createLobbyGame(pirateSeed,undefined,F,OLD),current=createLobbyGame(pirateSeed,undefined,F,NEW),other=createLobbyGame(otherSeed,undefined,F,NEW);
assert.ok(old.activeTribes.includes("pirate")&&current.activeTribes.includes("pirate")&&!other.activeTribes.includes("pirate"));
assert.ok(old.pendingInteraction?.kind==="heroChoice"&&old.pendingInteraction.optionIds.includes(forbidden[0]));
assert.ok(current.pendingInteraction?.kind==="heroChoice"&&!current.pendingInteraction.optionIds.some(id=>forbidden.includes(id)));
assert.ok(other.pendingInteraction?.kind==="heroChoice"&&other.pendingInteraction.optionIds.includes(forbidden[1]));
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an existing game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
async function readSave(page){return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);}
async function verifyOffer(page,expected){
 const options=page.locator('[data-testid^="hero-choice-"][data-hero-id].hero-choice-card');
 await options.first().waitFor({timeout:30000});
 const ids=await options.evaluateAll(xs=>xs.map(x=>x.dataset.heroId));assert.deepEqual(ids,expected.pendingInteraction.optionIds);
 const save=await readSave(page);assert.equal(save.seed,expected.seed);assert.equal(save.contentVersion,expected.contentVersion);assert.deepEqual(save.activeTribes,expected.activeTribes);
 assert.deepEqual(save.pendingInteraction.optionIds,ids);assert.deepEqual(save.players.slice(1).map(p=>p.heroId),expected.players.slice(1).map(p=>p.heroId));
 assert.ok(normalizePersistedGameState(structuredClone(save)));return ids;
}
async function choose(page,id,expected){
 const button=page.locator('.hero-choice-card[data-hero-id="'+id+'"]');assert.equal(await button.count(),1);await button.click();
 await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.heroId===id,{key,id},{timeout:15000});
 const save=await readSave(page),model=gameReducer(expected,{type:"RESOLVE_INTERACTION",interactionId:expected.pendingInteraction.interactionId,optionInstanceId:id});
 assert.equal(save.players[0].heroId,id);assert.equal(save.players[0].heroPowerId,model.players[0].heroPowerId);assert.equal(save.contentVersion,expected.contentVersion);assert.ok(normalizePersistedGameState(structuredClone(save)));
 await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.heroId===id,{key,id});
 assert.equal((await readSave(page)).contentVersion,expected.contentVersion);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");
}
async function freshStart(page,seed){
 await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});await page.getByText(/S15渐进卡池 v182/).first().waitFor({timeout:30000});
 // Only fix the clock during the actual start button click, so the production newSeed path is exercised.
 await page.evaluate(seed=>{const button=document.querySelector('[data-testid="start-game"]');button.addEventListener("click",()=>{const original=Date.now;Date.now=()=>seed;setTimeout(()=>{Date.now=original;},0);},{capture:true,once:true});},seed);
 await page.getByTestId("start-game").click();
 await page.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768}]){
  const runErrors=[];
  const legacy=await browser.newContext({viewport,reducedMotion:"reduce"}),a=await legacy.newPage();a.on("pageerror",e=>runErrors.push(String(e)));
  await a.addInitScript(({key,old})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(old));},{key,old});
  const response=await a.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const legacyIds=await verifyOffer(a,old);await choose(a,forbidden[0],old);await legacy.close();
  const fresh=await browser.newContext({viewport,reducedMotion:"reduce"}),b=await fresh.newPage();b.on("pageerror",e=>runErrors.push(String(e)));
  await freshStart(b,pirateSeed);const pirateIds=await verifyOffer(b,current);assert.ok(!pirateIds.some(id=>forbidden.includes(id)));assert.ok(!(await readSave(b)).players.slice(1).some(p=>forbidden.includes(p.heroId)));await choose(b,pirateIds[0],current);await fresh.close();
  const legal=await browser.newContext({viewport,reducedMotion:"reduce"}),c=await legal.newPage();c.on("pageerror",e=>runErrors.push(String(e)));
  await freshStart(c,otherSeed);const otherIds=await verifyOffer(c,other);assert.ok(otherIds.includes(forbidden[1]));await choose(c,forbidden[1],other);await legal.close();
  assert.deepEqual(runErrors,[]);results.push({viewport,oldVersion:OLD,oldPirateOffer:legacyIds,oldPirateSindragosaSelectedAndReloaded:true,newVersion:NEW,newPirateOffer:pirateIds,newPirateAi:current.players.slice(1).map(p=>p.heroId),newPirateSelectedAndReloaded:true,newNonPirateOffer:otherIds,newNonPirateMillhouseSelectedAndReloaded:true,errors:runErrors});console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,pirateSeed,otherSeed,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
