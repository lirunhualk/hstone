/** Actual local launcher: Water Wheel and Greater Baller real fees, hand play, cap/cycle and saves. */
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
import {S15_V203_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v203.ts";
import {S15_V204_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v204.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const L="lesser-trinket-bg35-magicitem-851",G="greater-trinket-bg35-magicitem-861",SOUVENIR="lesser-trinket-bg30-magicitem-888",E="BGS_119",PLAY=["BGS_115","BGS_126","BGS_119"],N="BGS_131",TEMP="tavern-spell-temperature-shift";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,ID,copied){
 let s;
 for(let i=0;i<128;i++){const seed=(0x236900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103880001&&seed<=103882000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const d=getTrinketDefinition(ID,version),cost=d.cost,threshold=version===NEW?11:10,wheel=ID===L,multiplier=copied?2:1,description=wheel?"每回合两次":`使用${threshold}张元素牌`;
 function refresh(ids){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const id of ids){assert.ok(inventory[id]>(s.pool[id]??0));s.pool[id]=(s.pool[id]??0)+1;}s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,ids.length);for(const id of ids)inventory[id]--;s.pool=inventory;}
 for(const [id,play] of [[E,true],...PLAY.map(id=>[id,false])]){
  refresh([id]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 }
 refresh([E,N]);
 if(copied){s.players[0].gold=10;s.pendingInteraction={kind:"trinketChoice",interactionId:"r236-souvenir",playerId:s.players[0].id,sourceInstanceId:"r236-souvenir-source",trinketTier:"lesser",optionIds:[SOUVENIR]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r236-souvenir",optionInstanceId:SOUVENIR});assert.ok(s.players[0].trinketIds.includes(SOUVENIR));}
 s.round=ID===L?6:9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=cost;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r236-ui-nomi",playerId:s.players[0].id,sourceInstanceId:"r236-ui-source",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].hand.filter(c=>c.kind==="minion").length,3);assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 const alias=acquired.players[0].trinketIds.find(x=>x.startsWith("souvenir-copy:"));assert.equal(Boolean(alias),copied);
 let history=null;
 if(!wheel){
  s=structuredClone(acquired);
  assert.equal(s.players[0].hand.filter(c=>c.definitionId===TEMP).length,1);
  for(let i=0;i<threshold-1;i++){
   let held=s.players[0].hand.find(c=>c.kind==="minion");
   if(!held){refresh([E]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});held=s.players[0].hand.find(c=>c.kind==="minion");}
   assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});s=gameReducer(s,{type:"SELL_MINION",boardIndex:0});assert.equal(s.players[0].trinketCounters[ID],i+1);
   if(alias)assert.equal(s.players[0].trinketCounters[alias],i+1);
  }
  refresh([E]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s.players[0].gold=0;
  history=normalizePersistedGameState(structuredClone(s));assert.ok(history);assert.equal(history.players[0].trinketCounters[ID],threshold-1);
 }
 return {model,acquired,history,version,ID,threshold,wheel,cost,copied,alias,multiplier,description,cardId:d.cardId};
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
async function assertProgress(page,f,counter,rewards,boardLength){
 const text=f.wheel?f.description:f.version===NEW?("再使用"+(f.threshold-counter)+"张元素牌后，获取一张寒热骤变"):f.description;
 await page.waitForFunction(({key,ID,counter,rewards,boardLength,wheel,alias,text})=>{const label=document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label"),s=JSON.parse(localStorage.getItem(key)),p=s?.players[0];if(!p)return false;const raw=p.trinketCounters[ID]??0,actual=wheel&&Math.floor(raw/3)===s.round?raw%3:wheel?0:raw;return p.trinketIds.includes(ID)&&(!alias||p.trinketCounters[alias]===counter)&&actual===counter&&p.hand.filter(c=>c.kind==="tavernSpell").length===rewards&&p.board.length===boardLength&&label?.includes(text);},{key,ID:f.ID,counter,rewards,boardLength,wheel:f.wheel,alias:f.alias,text},{timeout:30000});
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
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp((f.wheel?"水车":"投球手肖像")+".*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.description));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await assertProgress(page,f,0,f.wheel?0:1,1);assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.description));await ctx.press(page.getByTestId("close-lobby-overview"));
   if(f.wheel){
    let model=f.acquired;
    for(let i=1;i<=3;i++){
     const held=model.players[0].hand.find(m=>m.kind==="minion"&&m.definitionId===PLAY[i-1]);assert.ok(held);
     await ctx.press(page.locator('[data-unit-instance-id="'+held.instanceId+'"][data-testid^="hand-card-"]'));await ctx.press(page.getByTestId("play-selected"));model=gameReducer(model,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
     await assertProgress(page,f,Math.min(i,2),Math.min(i,2),i+1);assert.deepEqual((await ctx.saved()).players[0],model.players[0]);
     if(i===1){const before=await ctx.saved();await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,1,1,2);const normalized=normalizedReload(before);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);}
    }
    const actual=await ctx.saved();assert.equal(actual.players[0].gold,0);assert.equal(actual.players[0].hand.filter(x=>x.kind==="tavernSpell").length,2);const normalized=normalizedReload(actual);await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,2,2,4);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);
    assert.deepEqual(ctx.errors,[]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");await ctx.context.close();
    results.push({viewport,version:f.version,actualTrinket:f.ID,actualPrice:f.cost,actualUiHandPlays:3,generated:2,capPreserved:true,actualArtwork:true,partialAndFinalReload:true});
   }else{
    assert.deepEqual((await ctx.saved()).players[0].hand.filter(c=>c.kind==="tavernSpell").map(c=>c.definitionId),[TEMP]);assert.deepEqual(ctx.errors,[]);await ctx.context.close();
    // The independent legitimate saved fixture contains threshold-1 real native plays from the exact acquired state; only the final step is a browser click.
    const next=await open(f.history),p=next.page;await assertProgress(p,f,f.threshold-1,1,1);const before=await next.saved();await p.reload({waitUntil:"domcontentloaded"});await assertProgress(p,f,f.threshold-1,1,1);assert.deepEqual((await next.saved()).players[0],normalizedReload(before).players[0]);
    const held=f.history.players[0].hand.find(c=>c.kind==="minion");assert.ok(held);await next.press(p.locator('[data-unit-instance-id="'+held.instanceId+'"][data-testid^="hand-card-"]'));await next.press(p.getByTestId("play-selected"));
    const expected=gameReducer(normalizedReload(f.history),{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});await assertProgress(p,f,0,1+f.multiplier,2);const actual=await next.saved();assert.deepEqual(actual.players[0],expected.players[0]);assert.ok(actual.players[0].hand.filter(c=>c.kind==="tavernSpell").every(c=>c.definitionId===TEMP));
    const normalized=normalizedReload(actual);await p.reload({waitUntil:"domcontentloaded"});await assertProgress(p,f,0,1+f.multiplier,2);assert.deepEqual((await next.saved()).players[0],normalized.players[0]);assert.equal(await p.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(next.errors,[]);await next.context.close();
    results.push({viewport,version:f.version,actualTrinket:f.ID,actualPrice:f.cost,copied:f.copied,initialActualGrant:1,priorNativeHandPlays:f.threshold-1,actualUiHandPlays:1,generated:f.multiplier,actualArtwork:true,partialAndFinalReload:true});
   }
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
