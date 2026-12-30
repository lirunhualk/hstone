/** Actual local launcher: Nomi Stickers actual fee, hand plays, shop growth and refreshing. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getRefreshCost,getTrinketDefinition} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V202_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v202.ts";
import {S15_V203_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v203.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const L="lesser-trinket-bg30-magicitem-544",G="greater-trinket-bg30-magicitem-544t",SOUVENIR="lesser-trinket-bg30-magicitem-888",E="BGS_119",PLAY=["BGS_115","BGS_126"],N="BGS_131";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,ID,copied){
 let s;
 for(let i=0;i<128;i++){const seed=(0x235900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103860001&&seed<=103862000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const d=getTrinketDefinition(ID,version),cost=d.cost,amount=ID===L?(version===NEW?[3,2]:[2,2]):[5,5],multiplier=copied?2:1,description="+"+amount[0]+"/+"+amount[1];
 function refresh(ids){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const id of ids){assert.ok(inventory[id]>(s.pool[id]??0));s.pool[id]=(s.pool[id]??0)+1;}s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,ids.length);for(const id of ids)inventory[id]--;s.pool=inventory;}
 for(const [id,play] of [[E,true],...PLAY.map(id=>[id,false])]){
  refresh([id]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 }
 refresh([E,N]);
 if(copied){s.players[0].gold=10;s.pendingInteraction={kind:"trinketChoice",interactionId:"r235-souvenir",playerId:s.players[0].id,sourceInstanceId:"r235-souvenir-source",trinketTier:"lesser",optionIds:[SOUVENIR]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r235-souvenir",optionInstanceId:SOUVENIR});assert.ok(s.players[0].trinketIds.includes(SOUVENIR));}
 s.round=ID===L?6:9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=cost+1;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r235-ui-nomi",playerId:s.players[0].id,sourceInstanceId:"r235-ui-source",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,1);assert.equal(acquired.players[0].hand.length,2);assert.ok(normalizePersistedGameState(structuredClone(acquired)));assert.equal(acquired.players[0].tavernTypeBuffs.length,0);
 const alias=acquired.players[0].trinketIds.find(x=>x.startsWith("souvenir-copy:"));assert.equal(Boolean(alias),copied);return {model,acquired,version,ID,amount,cost,copied,alias,multiplier,description,cardId:d.cardId};
}
const models=[...([NEW,OLD].flatMap(v=>[fixture(v,L,false),fixture(v,G,false),fixture(v,G,true)]))];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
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
async function assertProgress(page,f,played){
 await page.waitForFunction(({key,ID,played,amount,description,alias,copied,multiplier})=>{const label=document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label"),p=JSON.parse(localStorage.getItem(key))?.players[0],ledger=p?.tavernTypeBuffs.find(b=>b.tribes.length===1&&b.tribes[0]==="elemental");return p?.trinketIds.includes(ID)&&(!alias||p.trinketIds.includes(alias))&&p.trinketIds.length===(copied?2:1)&&p.board.length===played+1&&(ledger?.attack??0)===played*amount[0]*multiplier&&(ledger?.health??0)===played*amount[1]*multiplier&&label?.includes(description);},{key,ID:f.ID,played,amount:f.amount,description:f.description,alias:f.alias,copied:f.copied,multiplier:f.multiplier},{timeout:30000});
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
   const ID=f.ID,ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("诺米标签.*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.description));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await assertProgress(page,f,0);assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.description));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;
   for(let i=1;i<=2;i++){
    const held=model.players[0].hand.find(m=>m.kind==="minion"&&m.definitionId===PLAY[i-1]);assert.ok(held);
    await ctx.press(page.locator('[data-unit-instance-id="'+held.instanceId+'"][data-testid^="hand-card-"]'));await ctx.press(page.getByTestId("play-selected"));model=gameReducer(model,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
    await assertProgress(page,f,i);assert.deepEqual((await ctx.saved()).players[0],model.players[0]);
    if(i===1){const before=await ctx.saved();await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,i);const normalized=normalizedReload(before);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);}
   }
   const actual=await ctx.saved();assert.equal(actual.players[0].gold,1);assert.equal(actual.players[0].board.length,3);
   const prior=f.acquired.players[0].shop,shop=actual.players[0].shop;
   for(const m of shop){const b=prior.find(x=>x.instanceId===m.instanceId),eligible=m.tribes.includes("elemental")||m.tribes.includes("all");assert.equal(m.attack-b.attack,eligible?2*f.amount[0]*f.multiplier:0);assert.equal(m.health-b.health,eligible?2*f.amount[1]*f.multiplier:0);}
   assert.equal(getRefreshCost(model,model.players[0].id),1);await ctx.press(page.getByTestId("refresh-shop"));model=gameReducer(model,{type:"REFRESH_SHOP"});
   await page.waitForFunction(({key,ids})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.gold===0&&JSON.stringify(p.shop.map(m=>m.instanceId))===JSON.stringify(ids);},{key,ids:model.players[0].shop.map(m=>m.instanceId)},{timeout:15000});assert.deepEqual((await ctx.saved()).players[0],model.players[0]);
   const normalized=normalizedReload(await ctx.saved());await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,2);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualTrinket:f.ID,actualPrice:f.cost,actualCopied:f.copied,actualHandPlays:2,actualAttackGrowth:2*f.amount[0]*f.multiplier,actualHealthGrowth:2*f.amount[1]*f.multiplier,actualRefresh:true,actualArtwork:true,partialAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
