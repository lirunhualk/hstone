/** Real localhost launcher UI: actual hand cast + refresh of the two official spell prints. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer} from "../lib/game/engine.ts";
import {getMinionDefinition} from "../lib/game/content.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V178_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v178.ts";
import {S15_V179_ROSTER_VERSION as NEW,S15_V179_EASTERLY_WINDS_ID as WIND,S15_V179_EASTERLY_WINDS_OLD_ID as OLD_WIND,S15_V179_WAVE_OF_GOLD_ID as WAVE,S15_V179_WAVE_OF_GOLD_OLD_ID as OLD_WAVE} from "../lib/game/s15-rotation-v179.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url));
const prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const id="BG24_500";
function fixture(version){
 let s=createGame(1407253,undefined,FROSTLAMP_SEASON_ID,version);s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}
 function shop(n){const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.pool[id]=n;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,n);}
 for(const n of [3,1]){shop(n);for(let i=0;i<n;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const c=s.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===id);assert.ok(c);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});s.players[0].hand=s.players[0].hand.filter(c=>c.kind!=="tripleReward");}
 function spell(id){const p=s.players[0];p.gold=30;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool[id]=3;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].spellShop.definitionId,id);s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop.instanceId});return s.players[0].hand.find(c=>c.definitionId===id);}
 const wave=spell(version===NEW?WAVE:OLD_WAVE),wind=spell(version===NEW?WIND:OLD_WIND);assert.ok(wave&&wind);
 const p=s.players[0];p.gold=10;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.pool[id]=1;
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model);return {model,wave,wind};
}
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a running local game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d)});child.stderr.on("data",d=>{log+=String(d)});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const [version,viewport,touch] of [[NEW,{width:1368,height:900},false],[NEW,{width:390,height:844},true],[OLD,{width:1024,height:768},false]]){
  const {model,wave,wind}=fixture(version),context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  const press=async locator=>{await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();};
  await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  async function cast(c,expectedText){
    const card=page.locator('[data-card-instance-id="'+c.instanceId+'"][data-testid^="tavern-spell-card-"]');
    await card.waitFor({timeout:30000});assert.match(await card.getAttribute("aria-label"),expectedText);
    await press(card);const button=page.getByTestId("cast-selected-tavern-spell");await button.waitFor({timeout:10000});assert.ok(await button.isEnabled());await press(button);
    await page.waitForFunction(({key,id})=>!JSON.parse(localStorage.getItem(key)).players[0].hand.some(x=>x.instanceId===id),{key,id:c.instanceId},{timeout:15000});
    await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:15000});
    const close=page.locator('.info-panel[data-open="true"]').getByRole("button",{name:"关闭详情面板"});if(await close.isVisible())await press(close);
  }
  await cast(wave,version===NEW?/\+3\/\+3/:/\+3\/\+2/);
  let save=await read();for(const c of model.players[0].board){const a=save.players[0].board.find(x=>x.instanceId===c.instanceId),n=c.golden?2:1;assert.equal(a.attack-c.attack,3*n);assert.equal(a.health-c.health,(version===NEW?3:2)*n);}
  await cast(wind,version===NEW?/\+10\/\+10/:/\+6\/\+6/);save=await read();const amount=version===NEW?10:6;assert.deepEqual(save.players[0].rideTheWindBuffs,[{attack:amount,health:amount}]);
  await press(page.getByTestId("refresh-shop"));await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).players[0].shop.length===1,key,{timeout:15000});
  save=await read();const d=getMinionDefinition(id);assert.deepEqual([save.players[0].shop[0].attack,save.players[0].shop[0].health],[d.attack+amount,d.health+amount]);assert.ok(normalizePersistedGameState(save));assert.equal(save.contentVersion,version);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+save.players[0].shop[0].instanceId+'"]').first().waitFor({timeout:30000});const restored=await read();assert.deepEqual(restored.players[0].rideTheWindBuffs,save.players[0].rideTheWindBuffs);assert.equal(restored.contentVersion,version);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  results.push({version,viewport,touch,waveNormal:[3,version===NEW?3:2],waveGolden:[6,version===NEW?6:4],windRefresh:[amount,amount],castBoth:true,nativeRefresh:true,reload:true,errors});console.error("verified",version,viewport.width);await context.close();
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
