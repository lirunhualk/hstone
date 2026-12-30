/** Actual local launcher: Nazjatar Postcard actual fee, true hand plays and native generated Spellcraft. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getSpellcraftDefinition} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V201_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v201.ts";
import {S15_V202_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v202.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="greater-trinket-bg30-magicitem-919",SOUVENIR="lesser-trinket-bg30-magicitem-888",NAGA="BG23_009",PLAY=["BG34_920","BG25_039"];
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,copied){
 let s;
 for(let i=0;i<128;i++){const seed=(0x234900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103850001&&seed<=103852000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("naga")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const threshold=version===NEW?2:1,cost=version===NEW?2:6;
 for(const [id,play] of [[NAGA,true],...PLAY.map(id=>[id,false])]){
  const p=s.players[0],inventory={...s.pool};p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];assert.ok(inventory[id]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=1;
  s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,id);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});s.pool={...inventory,[id]:inventory[id]-1};
 }
 if(copied){s.players[0].gold=10;s.pendingInteraction={kind:"trinketChoice",interactionId:"r234-souvenir",playerId:s.players[0].id,sourceInstanceId:"r234-souvenir-source",trinketTier:"lesser",optionIds:[SOUVENIR]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r234-souvenir",optionInstanceId:SOUVENIR});assert.ok(s.players[0].trinketIds.includes(SOUVENIR));}
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=cost;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r234-ui-postcard",playerId:s.players[0].id,sourceInstanceId:"r234-ui-source",trinketTier:"greater",optionIds:[ID,...trinketsForTier("greater",null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].trinketCounters[ID],0);assert.equal(acquired.players[0].hand.length,2);assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 const alias=acquired.players[0].trinketIds.find(x=>x.startsWith("souvenir-copy:"));assert.equal(Boolean(alias),copied);return {model,acquired,version,threshold,cost,copied,alias,multiplier:copied&&version===NEW?2:1};
}
const models=[fixture(NEW,false),fixture(OLD,false),fixture(NEW,true),fixture(OLD,true)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
function progressText(t,encoded){return "再使用"+(t-encoded)+"张纳迦牌后，随机获取一张塑造法术的法术牌";}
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
async function assertProgress(page,f,encoded,played){
 await page.waitForFunction(({key,ID,encoded,played,text,modern,expected,alias,copied})=>{const label=document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label"),p=JSON.parse(localStorage.getItem(key))?.players[0];return p?.trinketCounters[ID]===encoded&&p.trinketIds.length===(copied?2:1)&&(!alias||p.trinketCounters[alias]===encoded)&&p.board.length===played+1&&p.hand.filter(c=>c.kind==="spellcraft").length===expected&&label?.includes(text)&&(!modern||!label.includes("还剩2张"));},{key,ID,encoded,played,text:f.version===NEW?progressText(f.threshold,encoded):"使用一张纳迦牌",modern:f.version===NEW,expected:Math.floor(played/f.threshold)*f.multiplier,alias:f.alias,copied:f.copied},{timeout:30000});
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
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("纳沙塔尔明信片.*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.version===NEW?"使用2张纳迦牌":"使用一张纳迦牌"));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(id=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&/BG30_MagicItem_919/.test(img.src);},ID,{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await assertProgress(page,f,0,0);assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.version===NEW?"使用2张纳迦牌":"使用一张纳迦牌"));if(f.version===NEW)assert.ok((await overview.innerText()).includes(progressText(f.threshold,0)));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;
   for(let i=1;i<=2;i++){
    const held=model.players[0].hand.find(m=>m.kind==="minion"&&m.definitionId===PLAY[i-1]);assert.ok(held);
    await ctx.press(page.locator('[data-unit-instance-id="'+held.instanceId+'"][data-testid^="hand-card-"]'));await ctx.press(page.getByTestId("play-selected"));model=gameReducer(model,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
    const encoded=i%f.threshold;await assertProgress(page,f,encoded,i);assert.deepEqual((await ctx.saved()).players[0],model.players[0]);
    if(i===1){const before=await ctx.saved();await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,encoded,i);const normalized=normalizedReload(before);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);}
   }
   const actual=await ctx.saved();assert.equal(actual.players[0].gold,0);assert.equal(actual.players[0].board.length,3);const rewards=actual.players[0].hand.filter(c=>c.kind==="spellcraft");assert.equal(rewards.length,2/f.threshold*f.multiplier);
   for(const reward of rewards){assert.ok(getSpellcraftDefinition(reward.definitionId).sourceTier<=actual.players[0].tavernTier);await page.locator('[data-card-instance-id="'+reward.instanceId+'"]').first().waitFor({timeout:15000});}
   const normalized=normalizedReload(actual);await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,0,2);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:f.cost,actualCopied:f.copied,actualHandPlays:2,actualSpellcraftRewards:rewards.length,actualArtwork:true,partialAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
