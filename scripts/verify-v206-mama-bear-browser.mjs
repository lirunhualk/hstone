/** Actual local launcher: Mama Bear Sticker actual payment, Recruit summons, combat deathrattle and reloads. */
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
import {S15_V205_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v205.ts";
import {S15_V206_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v206.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="lesser-trinket-bg35-magicitem-871",TIGER="s15-BG_CFM_315",PANTHER="s15-BG26_800",E="BGS_119",N="BGS_131";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version){
 let s;
 for(let i=0;i<128;i++){const seed=(0x238900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103900001&&seed<=103902000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")&&n.activeTribes.includes("beast")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const d=getTrinketDefinition(ID,version),cost=d.cost,amount=version===NEW?7:5,description="+"+amount+"/+"+amount;
 function refresh(ids){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const id of ids){assert.ok(inventory[id]>(s.pool[id]??0));s.pool[id]=(s.pool[id]??0)+1;}s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,ids.length);for(const id of ids)inventory[id]--;s.pool=inventory;}
 for(const [id,play] of [[PANTHER,true],[N,true],[TIGER,false],[E,false]]){
  refresh([id]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);if(play)s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 }
 const enemy=s.players[0].board.find(m=>m.definitionId===N);assert.ok(enemy);
 s.players[0].board=s.players[0].board.filter(m=>m.instanceId!==enemy.instanceId);
 const panther=s.players[0].board[0];assert.equal(panther.definitionId,PANTHER);panther.health=1;panther.taunt=true;
 for(let i=0;i<s.players.length;i++){const p=s.players[i];p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=i<2?undefined:0;p.gold=0;p.armor=0;p.heroPowerId=null;p.heroPowerCounters={};if(i>0){p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.trinketIds=[];p.trinketCounters={};p.freeRefreshes=0;}}
 s.players[1].board=[{...structuredClone(enemy),attack:100,health:1000,taunt:true,divineShield:false}];
 s.round=6;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r238-ui-mama",playerId:s.players[0].id,sourceInstanceId:"r238-ui-source",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].hand.length,2);assert.ok(normalizePersistedGameState(structuredClone(acquired)));const target=acquired.players[0].hand.find(c=>c.kind==="minion"&&c.definitionId===TIGER);assert.ok(target);return {model,acquired,version,amount,cost,description,cardId:d.cardId,target,panther};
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
async function assertProgress(page,f,stage){
 await page.waitForFunction(({key,ID,id,atk,hp,stage,description})=>{const label=document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label"),p=JSON.parse(localStorage.getItem(key))?.players[0];if(!p||!p.trinketIds.includes(ID)||!label?.includes(description))return false;if(stage===0)return p.board.length===1&&p.hand.length===2;const body=p.board.find(c=>c.instanceId===id);return p.board.length===stage+2&&p.hand.length===2-stage&&body?.attack===atk&&body?.health===hp;},{key,ID,id:f.target.instanceId,atk:f.target.attack+f.amount,hp:f.target.health+f.amount,stage,description:f.description},{timeout:30000});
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
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("熊妈妈标签.*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.description));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});await assertProgress(page,f,0);assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.description));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;
   for(const [i,definitionId] of [[1,TIGER],[2,E]]){
    const held=model.players[0].hand.find(m=>m.kind==="minion"&&m.definitionId===definitionId);assert.ok(held);
    await ctx.press(page.locator('[data-unit-instance-id="'+held.instanceId+'"][data-testid^="hand-card-"]'));await ctx.press(page.getByTestId("play-selected"));model=gameReducer(model,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
    await assertProgress(page,f,i);const actual=await ctx.saved();assert.deepEqual(actual.players[0],model.players[0]);
    if(i===1){const token=actual.players[0].board.find(m=>m.instanceId!==held.instanceId&&m.instanceId!==f.panther.instanceId);assert.ok(token);assert.deepEqual([token.attack,token.health],[1+f.amount,1+f.amount]);await page.locator('[data-unit-instance-id="'+token.instanceId+'"][data-testid^="friendly-unit-"]').waitFor({timeout:15000});const normalized=normalizedReload(actual);await page.reload({waitUntil:"domcontentloaded"});await assertProgress(page,f,i);assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);}
    else{const body=actual.players[0].board.find(m=>m.instanceId===held.instanceId);assert.deepEqual([body.attack,body.health],[held.attack,held.health]);}
   }
   const pre=await ctx.saved();assert.equal(pre.players[0].gold,0);assert.deepEqual(pre.players[0].board.find(m=>m.instanceId===f.panther.instanceId),f.acquired.players[0].board.find(m=>m.instanceId===f.panther.instanceId));
   await ctx.press(page.getByTestId("end-turn"));model=gameReducer(model,{type:"END_TURN"});assert.equal(model.phase,"combat");
   await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.phase==="combat",key,{timeout:30000});const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});
   const actual=await ctx.saved();assert.deepEqual(actual.players[0],model.players[0]);const buffs=actual.lastBattle.events.filter(x=>x.type==="buff"&&x.actorInstanceId===ID);assert.equal(buffs.length,2);for(const b of buffs){assert.equal(b.attackDelta,f.amount);assert.equal(b.healthDelta,f.amount);assert.ok(b.minion?.tribes.includes("beast"));assert.ok(actual.lastBattle.events.some(x=>x.type==="summon"&&x.minion?.instanceId===b.targetInstanceId));assert.ok(!b.retained);}
   if(touch){const close=page.getByRole("button",{name:"关闭详情面板"});if(await close.isVisible())await ctx.press(close);}
   await ctx.press(result);model=gameReducer(model,{type:"CONTINUE"});assert.equal(model.phase,"recruit");await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.phase==="recruit",key,{timeout:30000});const post=await ctx.saved();assert.deepEqual(post.players[0],model.players[0]);assert.equal(post.players[0].board.length,4);for(const b of buffs)assert.ok(!post.players[0].board.some(m=>m.instanceId===b.targetInstanceId));
   const normalized=normalizedReload(post);await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+f.target.instanceId+'"][data-testid^="friendly-unit-"]').waitFor({timeout:30000});assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:f.cost,actualRecruitHandPlays:2,actualRecruitBeastSummons:2,combatSummons:buffs.length,actualAmount:f.amount,combatOnlyNotRetained:true,actualArtwork:true,partialAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
