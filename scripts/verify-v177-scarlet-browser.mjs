/** Actual local-origin render of real postcombat v177 and historical v176 saves. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
const root=fileURLToPath(new URL("../",import.meta.url));
const prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const repo=p=>import(pathToFileURL(path.join(root,p)).href);
const {getMinionDefinition}=await repo("lib/game/content.ts");
const {createGame,gameReducer}=await repo("lib/game/engine.ts"),{normalizePersistedGameState}=await repo("lib/game/save.ts"),{ACTIVE_GAME_SAVE_KEY:key}=await repo("lib/game/client-save-storage.ts"),{GAME_URL,occupiedLoopbackPort}=await repo("scripts/start-game.mjs");
const {S15_V177_ROSTER_VERSION:NEW,S15_SCARLET_SURVIVOR_ID:ID,S15_SCARLET_SURVIVOR_OLD_ID:OLD_ID}=await repo("lib/game/s15-rotation-v177.ts"),{S15_V176_ROSTER_VERSION:OLD}=await repo("lib/game/s15-rotation-v176.ts"),{FROSTLAMP_SEASON_ID}=await repo("lib/game/frostlamp-season.ts");
function fixture(version){
 let s=createGame(0x17701,undefined,FROSTLAMP_SEASON_ID,version);s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;s.round=8;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}
 const p=s.players[0],id=version===NEW?ID:OLD_ID;p.gold=40;p.tavernTier=6;p.shop=[];
 for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);
 s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const card=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(card);
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:card.instanceId});const source=s.players[0].board.find(c=>c.instanceId===card.instanceId);source.attack=5;source.health=1;source.divineShield=false;
 const foe=createGame(0x17799).players[0].shop[0],d=getMinionDefinition("BG24_500");assert.ok(foe);
 for(const [i,p] of s.players.entries()){p.alive=i<2;p.health=i<2?40:0;p.armor=0;p.gold=0;p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];if(i>0)p.board=[];}
 s.players[1].board=[{...structuredClone(foe),definitionId:d.id,cardId:d.cardId??d.id,name:d.name,tribe:d.tribe,tribes:d.tribes??[],instanceId:"scarlet-browser-foe",attack:100,health:100,taunt:false,divineShield:false,reborn:false,windfury:false,attachments:[],effectCounters:{}}];
 s.players[0].nextCombatAttackBonus=1;
 s=gameReducer(s,{type:"END_TURN"});assert.equal(s.phase,"combat");assert.ok(s.lastBattle.events.some(e=>e.type==="death"&&e.actorInstanceId===source.instanceId));
 s=gameReducer(s,{type:"CONTINUE"});assert.equal(s.phase,"recruit");
 const restored=s.players[0].board.find(c=>c.instanceId===source.instanceId);assert.ok(restored);assert.equal(restored.attack,5);assert.equal(restored.divineShield,version===NEW);assert.ok(normalizePersistedGameState(structuredClone(s)));
 return {state:s,source:restored,version};
}
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an already running local game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d)});child.stderr.on("data",d=>{log+=String(d)});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const [version,viewport,touch] of [[NEW,{width:1368,height:900},false],[NEW,{width:390,height:844},true],[OLD,{width:1024,height:768},false]]){
   const {state,source}=fixture(version),context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,state})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(state));},{key,state});
   const res=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(res.status(),200);assert.ok(res.headers()["x-hstone-local-launch"]);
   const card=page.locator('[data-unit-instance-id="'+source.instanceId+'"]').first();await card.waitFor({timeout:30000});assert.match(await card.innerText(),/血色幸存飞龙/);assert.match(await card.innerText(),/ATK 5/);
   const visuals=(await card.getAttribute("data-keyword-visuals")??"").split(" ");assert.equal(visuals.includes("divine-shield"),version===NEW);
   await card.click();
   const desc=version===NEW?/使命.*永久获得圣盾.*使命已完成/:/一旦本随从的攻击力达到6点，获得圣盾/;
   await page.getByText(desc).first().waitFor({timeout:10000});
   const save=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   assert.equal(save.contentVersion,version);const live=save.players[0].board.find(c=>c.instanceId===source.instanceId);assert.equal(live.attack,5);assert.equal(live.divineShield,version===NEW);assert.equal(live.effectCounters?.missionCompleted??0,version===NEW?1:0);
   assert.ok(normalizePersistedGameState(save));assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
   results.push({version,viewport,touch,actualPostcombat:true,permanentShield:live.divineShield,sameAttack:live.attack,missionComplete:live.effectCounters?.missionCompleted===1,description:true,saveRoundTrip:true,errors});
   console.error("verified",version,viewport.width);await context.close();
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
