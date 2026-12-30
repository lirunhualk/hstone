/** Actual local launcher: Booty Bay Brew actual fees, paid vs free refresh, true distinct Pirate growth and reloads. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V207_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v207.ts";
import {S15_V208_ROSTER_VERSION as NEW,bootyBayBrewRules} from "../lib/game/s15-rotation-v208.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const L="lesser-trinket-bg30-magicitem-924",G="greater-trinket-bg30-magicitem-924t",COPY="lesser-trinket-bg30-magicitem-888",P="s15-BG37_238",P2="BG26_817",N="frostlamp-snow-courier",N2="BGS_119";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,ID,copied){
 let s;
 for(let i=0;i<128;i++){const seed=(0x240900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103920001&&seed<=103922000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")&&n.activeTribes.includes("pirate")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const d=getTrinketDefinition(ID,version),rule=bootyBayBrewRules(d.cardId,version),cost=d.cost,multiplier=copied?2:1,description="+"+rule.attack+"/+"+rule.health;
 function refresh(ids){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const id of ids){assert.ok(inventory[id]>(s.pool[id]??0));s.pool[id]=(s.pool[id]??0)+1;}s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,ids.length);for(const id of ids)inventory[id]--;s.pool=inventory;}
 for(const id of [P,P2,N]){refresh([id]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});}
 refresh([N2]);
 if(copied){s.players[0].gold=10;s.pendingInteraction={kind:"trinketChoice",interactionId:"r240-ui-copy",playerId:s.players[0].id,sourceInstanceId:"r240-ui-source",trinketTier:"lesser",optionIds:[COPY]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:COPY});assert.ok(s.players[0].trinketIds.includes(COPY));}
 s.round=ID===L?6:9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=cost+6;s.players[0].freeRefreshes=1;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r240-ui-brew",playerId:s.players[0].id,sourceInstanceId:"r240-ui-source",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(acquired.players[0].gold,6);assert.equal(acquired.players[0].board.length,3);assert.ok(normalizePersistedGameState(structuredClone(acquired)));const alias=acquired.players[0].trinketIds.find(x=>x.startsWith("souvenir-copy:"));assert.equal(Boolean(alias),copied);
 return {model,acquired,version,ID,rule,multiplier,copied,cost,description,cardId:d.cardId,board:structuredClone(acquired.players[0].board),offer:acquired.players[0].shop[0]};
}
function assertGrowth(player,f,transactions){
 const board=player.board,old=f.board;
 const total=key=>board.reduce((n,m)=>n+m[key],0)-old.reduce((n,m)=>n+m[key],0);
 assert.equal(total("attack"),transactions*f.rule.targets*f.rule.attack*f.multiplier);assert.equal(total("health"),transactions*f.rule.targets*f.rule.health*f.multiplier);
 const neutral=board.find(x=>x.definitionId===N),before=old.find(x=>x.instanceId===neutral.instanceId);assert.deepEqual(neutral,before);
 if(f.version===NEW)for(const m of board.filter(x=>x.definitionId!==N)){const b=old.find(x=>x.instanceId===m.instanceId);assert.deepEqual([m.attack-b.attack,m.health-b.health],[transactions*f.rule.attack*f.multiplier,transactions*f.rule.health*f.multiplier]);}
}
const models=[NEW,OLD].flatMap(v=>[fixture(v,L,false),fixture(v,G,false),fixture(v,G,true)]);assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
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
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+f.ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("藏宝海湾美酒.*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.description));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:f.ID,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID:f.ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);assertGrowth((await ctx.saved()).players[0],f,0);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.description));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;const m=f.offer;
   await ctx.press(page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="shop-card-"]'));await ctx.press(page.getByTestId("buy-selected"));
   model=gameReducer(model,{type:"BUY_MINION",shopIndex:0});assert.equal(model.players[0].gold,3);
   await page.waitForFunction(({key,id})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.gold===3&&p.hand.some(m=>m.instanceId===id);},{key,id:m.instanceId},{timeout:30000});
   const afterBuy=await ctx.saved();assert.deepEqual(afterBuy.players[0],model.players[0]);assertGrowth(afterBuy.players[0],f,1);
   const normalized=normalizedReload(afterBuy);await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="hand-card-"]').waitFor({timeout:30000});assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);
   for(const [i,gold] of [[0,3],[1,2]]){
    const before=model.players[0].tavernRefreshesThisTurn;await ctx.press(page.getByTestId("refresh-shop"));model=gameReducer(model,{type:"REFRESH_SHOP"});assert.equal(model.players[0].gold,gold);
    await page.waitForFunction(({key,before,gold})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.gold===gold&&p.tavernRefreshesThisTurn===before+1;},{key,before,gold},{timeout:30000});
    const saved=await ctx.saved();assert.deepEqual(saved.players[0],model.players[0]);assertGrowth(saved.players[0],f,i+1);
   }
   const final=await ctx.saved(),finalNormalized=normalizedReload(final);await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="hand-card-"]').waitFor({timeout:30000});assert.deepEqual((await ctx.saved()).players[0],finalNormalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,id:f.ID,actualPrice:f.cost,actualShopPurchases:1,actualFreeRefresh:1,actualPaidRefresh:1,actualPositiveTransactions:2,actualGoldSpent:4,copied:f.copied,actualTargetCountPerInstance:f.rule.targets,actualAttackPerTarget:f.rule.attack,actualHealthPerTarget:f.rule.health,actualArtwork:true,partialAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
