/** Real local launcher and independent same-origin saved fixtures. Set
 * HSTONE_BROWSER_TEST_MODULE_ROOT to disposable playwright-core/chromium npm prefix. */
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
const {S15_V175_ROSTER_VERSION:NEW,VAULT_SYSTEM_EVENT_ID}=await repo("lib/game/s15-rotation-v175.ts"),{S15_V174_ROSTER_VERSION:OLD}=await repo("lib/game/s15-rotation-v174.ts"),{FROSTLAMP_SEASON_ID,FROSTLAMP_V174_GUIDE_ID:GUIDE}=await repo("lib/game/frostlamp-season.ts");
const ids=[GUIDE,"BG_LOE_077","BG23_318"];
function entry(version){const state=createGame(0x17511,undefined,FROSTLAMP_SEASON_ID,version);state.round=4;state.phase="combat";state.lobbySystemsEnabled=true;state.systemEventId=VAULT_SYSTEM_EVENT_ID;state.pendingInteraction=null;
 for(const p of state.players){p.isHuman=p.id==="player-0";p.alive=p.id==="player-0"||p.id==="player-1";p.health=p.alive?40:0;p.armor=0;p.gold=0;p.tavernTier=4;p.heroPowerId=null;p.trinketIds=[];p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];}
 state.players[1].systemEventCounters.vaultRoundUsed=5;for(const k of Object.keys(state.pool))state.pool[k]=0;for(const id of ids)state.pool[id]=1;
 const result=gameReducer(state,{type:"CONTINUE"});assert.ok(normalizePersistedGameState(JSON.parse(JSON.stringify(result))));return result;}
const modern=entry(NEW),legacy=entry(OLD);assert.equal(modern.pendingInteraction.kind,"discover");assert.equal(modern.pendingInteraction.options.length,3);assert.equal(legacy.pendingInteraction,null);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an already running local game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d)});child.stderr.on("data",d=>{log+=String(d)});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
try{browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const [version,state,viewport,touch] of [[NEW,modern,{width:1368,height:900},false],[NEW,modern,{width:390,height:844},true],[OLD,legacy,{width:1024,height:768},false]]){
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,state})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(state));},{key,state});const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  if(version===NEW){const dialog=page.getByTestId("discover-dialog");await dialog.waitFor({timeout:30000});assert.match(await dialog.innerText(),/宝库.*发现一个等级5的金色随从/);assert.match(await dialog.innerText(),/其余候选回到共享随从池/);
   for(let i=0;i<3;i++){const card=dialog.getByTestId(`discover-option-${i}`);await card.waitFor({timeout:10000});assert.match(await card.locator(".keyword").innerText(),/金色/);const native=state.pendingInteraction.options[i],body=await card.innerText();assert.ok(body.includes(native.name)&&body.includes(`ATK ${native.attack}`)&&body.includes(`HP ${native.health}`));}const selectedIndex=state.pendingInteraction.options.findIndex(o=>o.definitionId===GUIDE),selected=state.pendingInteraction.options[selectedIndex];
   await page.reload({waitUntil:"domcontentloaded"});await dialog.waitFor({timeout:20000});const reloaded=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.equal(reloaded.pendingInteraction.interactionId,state.pendingInteraction.interactionId);assert.deepEqual(reloaded.pendingInteraction.options.map(o=>o.instanceId),state.pendingInteraction.options.map(o=>o.instanceId));
   const option=dialog.getByTestId(`discover-option-${selectedIndex}`);await option.scrollIntoViewIfNeeded();await option.click();await page.waitForFunction(({key,id})=>{const s=JSON.parse(localStorage.getItem(key));return s.pendingInteraction===null&&s.players[0].hand.some(c=>c.instanceId===id&&c.golden&&!c.grantsTripleReward)},{key,id:selected.instanceId},{timeout:20000});
   const settled=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.ok(normalizePersistedGameState(settled));assert.equal(settled.contentVersion,NEW);assert.equal(settled.pool[GUIDE],0);assert.equal(settled.pool[ids[1]],1);assert.equal(settled.pool[ids[2]],1);assert.equal(settled.players[0].hand.filter(c=>c.instanceId===selected.instanceId).length,1);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");
   results.push({version,viewport,touch,actualDialog:true,threeGoldenOptions:true,reloadBeforeSelection:true,selectedPhysicalId:selected.instanceId,poolConserved:true});console.error("verified v175",viewport.width,touch);
  }else{const compactRules=page.getByTestId("trinket-hud");await compactRules.waitFor({timeout:20000});await compactRules.click();const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:10000});assert.match(await overview.innerText(),/旧版规则：第3至7回合开始时.*随机获得/);const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.equal(saved.pendingInteraction,null);assert.equal(saved.contentVersion,OLD);assert.ok(saved.players[0].hand.some(c=>legacy.players[0].hand.some(x=>x.instanceId===c.instanceId)&&c.golden));assert.equal(await page.getByTestId("discover-dialog").count(),0);results.push({version,viewport,legacyDirectGrant:true,compactLobbyOverview:true});console.error("verified legacy",viewport.width);}
  assert.deepEqual(errors,[]);await context.close();
 }console.log(JSON.stringify({origin:GAME_URL,entry:"actual local launcher",results},null,2));
}finally{if(browser)await browser.close();child.kill("SIGINT");await exited;}
