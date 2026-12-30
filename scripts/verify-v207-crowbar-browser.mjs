/** Actual local launcher: Trusty Crowbar actual purchase, Pirate hand entry, copy and reloads. */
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
import {S15_V206_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v206.ts";
import {S15_V207_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v207.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="greater-trinket-bg35-magicitem-713",COPY="lesser-trinket-bg30-magicitem-888",P="s15-BG37_314",P2="BG26_817",E="BGS_119",N="BGS_131";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,copied){
 let s;
 for(let i=0;i<128;i++){const seed=(0x239900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103910001&&seed<=103912000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")&&n.activeTribes.includes("pirate")&&n.activeTribes.includes("murloc")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const d=getTrinketDefinition(ID,version),cost=d.cost,amount=version===NEW?20:12,multiplier=copied&&version===NEW?2:1,description="+"+amount+"/+"+amount;
 function refresh(ids){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const id of ids){assert.ok(inventory[id]>(s.pool[id]??0));s.pool[id]=(s.pool[id]??0)+1;}s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,ids.length);for(const id of ids)inventory[id]--;s.pool=inventory;}
 for(const id of [E,N,P2,"BG27_005"]){refresh([id]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});}
 refresh([P,N,P2]);s.players[0].gold=9;
 if(copied){s.pendingInteraction={kind:"trinketChoice",interactionId:"r239-ui-copy",playerId:s.players[0].id,sourceInstanceId:"r239-ui-source",trinketTier:"lesser",optionIds:[COPY]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:COPY});assert.ok(s.players[0].trinketIds.includes(COPY));}
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=9;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r239-ui-crowbar",playerId:s.players[0].id,sourceInstanceId:"r239-ui-source",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(acquired.players[0].gold,9);assert.equal(acquired.players[0].board.length,4);assert.ok(normalizePersistedGameState(structuredClone(acquired)));const alias=acquired.players[0].trinketIds.find(x=>x.startsWith("souvenir-copy:"));assert.equal(Boolean(alias),copied);
 return {model,acquired,version,amount,multiplier,copied,cost,description,cardId:d.cardId,target:acquired.players[0].board[0],other:acquired.players[0].board[1]};
}
function combatFixture(version){
 let s;
 for(let i=0;i<128;i++){const seed=(0x239a00+Math.imul(i,0x9e3779b1))>>>0;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")&&n.activeTribes.includes("pirate")&&n.activeTribes.includes("beast")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 function refresh(id){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;assert.ok(inventory[id]>0);s.pool[id]=1;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory[id]--;s.pool=inventory;}
 for(const id of [E,P2]){refresh(id);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});}
 const enemy=structuredClone(s.players[0].board[1]),target=s.players[0].board[0];s.players[0].board=[target];
 const trip="lesser-trinket-bg30-magicitem-891",candle="greater-trinket-bg35-magicitem-823t";
 function choose(x,id,replaceTrinketId){const d=getTrinketDefinition(id,version);x.players[0].gold=10;x.pendingInteraction={kind:"trinketChoice",interactionId:"r239-combat-choice",playerId:x.players[0].id,sourceInstanceId:"r239-combat-source",trinketTier:d.tier,optionIds:[id],...(replaceTrinketId?{replaceTrinketId}:{})};return gameReducer(x,{type:"RESOLVE_INTERACTION",interactionId:x.pendingInteraction.interactionId,optionInstanceId:id});}
 s=choose(s,trip);s.players[0].trinketCounters[trip]=2;s.round=8;let found;
 for(let i=1;i<=256;i++){const q=structuredClone(s);q.rngState=Math.imul(i,0x9e3779b1)>>>0;const n=choose(q,candle,trip);if(n.pendingInteraction?.kind==="discover"&&n.pendingInteraction.options.some(x=>x.definitionId==="BG34_Giant_619")){found=n;break;}}
 assert.ok(found?.pendingInteraction?.kind==="discover");const opt=found.pendingInteraction.options.find(x=>x.definitionId==="BG34_Giant_619");s=gameReducer(found,{type:"RESOLVE_INTERACTION",interactionId:found.pendingInteraction.interactionId,optionInstanceId:opt.instanceId});s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:opt.instanceId});assert.ok(s.players[0].board.some(x=>x.instanceId===opt.instanceId));s.round=9;s=choose(s,ID);
 const body=s.players[0].board.find(x=>x.instanceId===target.instanceId),source=s.players[0].board.find(x=>x.instanceId===opt.instanceId);assert.ok(body&&source);Object.assign(body,{attack:0,health:1000,windfury:false,divineShield:false});Object.assign(source,{attack:0,health:1,taunt:true});s.players[0].board=[source,body];
 for(let i=0;i<s.players.length;i++){const p=s.players[i];p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=i<2?undefined:0;p.gold=0;p.armor=0;p.heroPowerId=null;p.heroPowerCounters={};p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;if(i>0){p.board=[];p.trinketIds=[];p.trinketCounters={};}}
 s.players[1].board=[{...enemy,attack:100,health:1000,taunt:true,divineShield:false}];s.lobbySystemsEnabled=false;s.systemEventId=null;
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.players[0].trinketIds.includes(ID));const combat=gameReducer(model,{type:"END_TURN"});assert.equal(combat.phase,"combat");const buffs=combat.lastBattle.events.filter(e=>e.actorInstanceId===ID&&e.type==="buff");assert.equal(buffs.length,1);assert.equal(buffs[0].targetInstanceId,body.instanceId);assert.equal(buffs[0].attackDelta,version===NEW?20:12);assert.ok(!buffs[0].retained);assert.ok(combat.players[0].hand.some(c=>c.kind==="minion"&&c.definitionId===P2));assert.ok(normalizePersistedGameState(structuredClone(combat)));return {model,combat,version,targetId:body.instanceId,amount:version===NEW?20:12};
}
const models=[NEW,OLD].flatMap(v=>[fixture(v,false),fixture(v,true)]);const combatModels=[NEW,OLD].map(combatFixture);assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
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
   const ctx=await open(f.model),page=ctx.page,dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("结实的撬棍.*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.description));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.description));await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired,paid=0;
   for(const id of [P,N,P2]){
    const index=model.players[0].shop.findIndex(m=>m.definitionId===id),m=model.players[0].shop[index];assert.ok(m);
    await ctx.press(page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="shop-card-"]'));await ctx.press(page.getByTestId("buy-selected"));
    model=gameReducer(model,{type:"BUY_MINION",shopIndex:index});const expected=model.players[0];paid++;
    await page.waitForFunction(({key,instanceId,atk,hp,targetId,gold})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0],b=p?.board.find(x=>x.instanceId===targetId);return p?.hand.some(x=>x.instanceId===instanceId)&&b?.attack===atk&&b?.health===hp&&p.gold===gold;},{key,instanceId:m.instanceId,atk:expected.board[0].attack,hp:expected.board[0].health,targetId:f.target.instanceId,gold:expected.gold},{timeout:30000});
    const actual=await ctx.saved();assert.deepEqual(actual.players[0],expected);
    assert.deepEqual([actual.players[0].board[1].attack,actual.players[0].board[1].health],[f.other.attack,f.other.health]);const times=id===P?1:id===N?1:2;
    assert.deepEqual([actual.players[0].board[0].attack,actual.players[0].board[0].health],[f.target.attack+times*f.amount*f.multiplier,f.target.health+times*f.amount*f.multiplier]);
    if(id===P||id===P2){const normalized=normalizedReload(actual);await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+m.instanceId+'"][data-testid^="hand-card-"]').waitFor({timeout:30000});assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);model=normalizedReload(model);}
   }
   assert.equal(paid,3);assert.equal(model.players[0].gold,0);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:f.cost,actualShopPurchases:3,actualPirateEntries:2,nonPirateExclusion:1,copied:f.copied,actualAmount:f.amount,effectivePerPirate:f.amount*f.multiplier,actualArtwork:true,partialAndFinalReload:true});
  }
  for(const f of combatModels){
   const ctx=await open(f.model),page=ctx.page;await ctx.press(page.getByTestId("end-turn"));
   await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.phase==="combat",key,{timeout:30000});const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});
   const actual=await ctx.saved();assert.deepEqual(actual.players[0],f.combat.players[0]);const buffs=actual.lastBattle.events.filter(e=>e.type==="buff"&&e.actorInstanceId===ID);assert.equal(buffs.length,1);assert.equal(buffs[0].targetInstanceId,f.targetId);assert.equal(buffs[0].attackDelta,f.amount);assert.equal(buffs[0].healthDelta,f.amount);assert.ok(!buffs[0].retained);assert.ok(actual.lastBattle.events.some(e=>e.type==="cardGain"&&e.cardGainResult==="added"&&e.index<buffs[0].index));
   if(touch){const close=page.getByRole("button",{name:"关闭详情面板"});if(await close.isVisible())await ctx.press(close);}
   await ctx.press(result);const expected=gameReducer(f.combat,{type:"CONTINUE"});assert.equal(expected.phase,"recruit");await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.phase==="recruit",key,{timeout:30000});const post=await ctx.saved();assert.deepEqual(post.players[0],expected.players[0]);const body=post.players[0].board.find(x=>x.instanceId===f.targetId);assert.equal(body.attack,0);assert.equal(body.health,1000);assert.ok(post.players[0].hand.some(c=>c.kind==="minion"&&c.definitionId===P2));
   const normalized=normalizedReload(post);await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+f.targetId+'"][data-testid^="friendly-unit-"]').waitFor({timeout:30000});assert.deepEqual((await ctx.saved()).players[0],normalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();results.push({viewport,version:f.version,actualCombatPirateEntry:1,actualCombatBuff:f.amount,combatOnlyNotRetained:true,actualContinue:true,combatReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
