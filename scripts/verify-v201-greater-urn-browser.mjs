/** Actual local launcher: Greater Artisanal Urn true copied aura, future native buy and reload. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getMinionPurchaseQuote} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V200_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v200.ts";
import {S15_V201_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v201.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="greater-trinket-bg30-magicitem-989t",SOUVENIR="lesser-trinket-bg30-magicitem-888",UNDEAD="BG25_001",BONE="BG28_300",NEUTRAL="BGS_131",FUTURE="BG25_013";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version){
 let s;
 for(let i=0;i<128;i++){const seed=(0x233900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103840001&&seed<=103842000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("undead")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const amount=version===NEW?20:15,army=version===NEW?40:15;
 for(const [id,play] of [[UNDEAD,true],[NEUTRAL,true],[BONE,false]]){
  const p=s.players[0],inventory={...s.pool};p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];assert.ok(inventory[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
  s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
  const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});s.pool={...inventory,[id]:inventory[id]-1};
 }
 const inventory={...s.pool};for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[FUTURE]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});s.pool={...inventory,[FUTURE]:inventory[FUTURE]-1};assert.equal(s.players[0].shop[0].definitionId,FUTURE);
 s.players[0].gold=3;s.pendingInteraction={kind:"trinketChoice",interactionId:"r233-souvenir",playerId:s.players[0].id,sourceInstanceId:"r233-souvenir-source",trinketTier:"lesser",optionIds:[SOUVENIR]};
 s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r233-souvenir",optionInstanceId:SOUVENIR});assert.ok(s.players[0].trinketIds.includes(SOUVENIR));assert.equal(s.players[0].gold,3);
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r233-ui-urn",playerId:s.players[0].id,sourceInstanceId:"r233-ui-source",trinketTier:"greater",optionIds:[ID,...trinketsForTier("greater",null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,3);assert.equal(acquired.players[0].undeadArmyAttackBonus,army);assert.equal(acquired.players[0].trinketIds.length,2);assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 return {model,acquired,version,amount,army};
}
const models=[fixture(NEW),fixture(OLD)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
// Parent save normalization removes only empty learnedDeathrattles here. Preserve all other raw fields.
function normalizedReload(before){
 const normalized=normalizePersistedGameState(structuredClone(before));assert.ok(normalized);
 function withoutEmptyLearned(value){
  if(Array.isArray(value))return value.map(withoutEmptyLearned);
  if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).filter(([k,v])=>!(value.kind==="minion"&&k==="learnedDeathrattles"&&Array.isArray(v)&&v.length===0)).map(([k,v])=>[k,withoutEmptyLearned(v)]));
  return value;
 }
 assert.deepEqual(normalized.players[0],withoutEmptyLearned(before.players[0]));
 return normalized;
}
async function assertAura(page,f,handSize){
 await page.waitForFunction(({key,ID,army,amount,handSize})=>{const label=document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label"),state=JSON.parse(localStorage.getItem(key)),p=state?.players[0];return p?.trinketIds.includes(ID)&&p.trinketIds.length===2&&p.undeadArmyAttackBonus===army&&p.hand.length===handSize&&label?.includes("+"+amount+"攻击力");},{key,ID,army:f.army,amount:f.amount,handSize},{timeout:30000});
}
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width<500;
  async function open(model){
   const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
   await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
   return {context,page,errors,press:async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();},saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)};
  }
  for(const f of models){
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,/艺匠之瓮.*0 枚铸币/);assert.ok(label.includes("+"+f.amount+"攻击力"));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(id=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&/BG30_MagicItem_989t/.test(img.src);},ID,{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await assertAura(page,f,1);const bought=await ctx.saved();assert.deepEqual(bought.players[0],f.acquired.players[0]);
   assert.equal(bought.players[0].board[0].attack-f.model.players[0].board[0].attack,f.army);assert.equal(bought.players[0].board[1].attack,f.model.players[0].board[1].attack);assert.equal(bought.players[0].hand[0].attack-f.model.players[0].hand[0].attack,f.army);assert.deepEqual(bought.players[0].shop,f.model.players[0].shop);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes("+"+f.amount+"攻击力"));await ctx.press(page.getByTestId("close-lobby-overview"));
   await page.reload({waitUntil:"domcontentloaded"});await assertAura(page,f,1);const normalized=normalizedReload(bought);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);
   const m=normalized.players[0].shop[0],quote=getMinionPurchaseQuote(normalized,normalized.players[0].id,0);assert.ok(quote?.affordable&&quote.currency==="gold"&&quote.cost===3);
   await ctx.press(page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="shop-card-"]'));await ctx.press(page.getByTestId("buy-selected"));const expected=gameReducer(normalized,{type:"BUY_MINION",shopIndex:0});
   await assertAura(page,f,2);const actual=await ctx.saved();assert.deepEqual(actual.players[0],expected.players[0]);const reward=actual.players[0].hand.find(c=>c.instanceId===m.instanceId);assert.ok(reward?.kind==="minion");assert.equal(reward.attack-m.attack,f.army);assert.equal(reward.health,m.health);assert.equal(actual.players[0].gold,0);
   const final=normalizedReload(actual);await page.reload({waitUntil:"domcontentloaded"});await assertAura(page,f,2);assert.deepEqual((await ctx.saved()).players[0],final.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:0,actualCopies:2,actualArmyAttack:f.army,actualArtwork:true,actualFutureBuyAttackGain:reward.attack-m.attack,partialAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
