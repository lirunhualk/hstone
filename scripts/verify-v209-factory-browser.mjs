/** Actual local launcher: Portable Factory actual fees, typed Discover, generated copies and reloads. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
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
import {S15_V208_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v208.ts";
import {S15_V209_ROSTER_VERSION as NEW,portableFactoryRules} from "../lib/game/s15-rotation-v209.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const L="lesser-trinket-bg32-magicitem-361",G="greater-trinket-bg32-magicitem-361t",COPY="lesser-trinket-bg30-magicitem-888",N="frostlamp-snow-courier",E="BGS_119";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,ID,copied){
 let s;
 for(let i=0;i<128;i++){const seed=(0x241900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103930001&&seed<=103932000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("elemental")){s=n;break;}}
 assert.ok(s);s.players[0].heroPowerId=null;s.players[0].heroPowerCounters={};s.systemEventId=null;
 const d=getTrinketDefinition(ID,version),rule=portableFactoryRules(d.cardId,version),cost=d.cost,description="等级"+rule.tier;
 function refresh(ids){const p=s.players[0],inventory={...s.pool};for(const m of p.shop)if(!m.golden)inventory[m.definitionId]=(inventory[m.definitionId]??0)+1;p.gold=30;p.tavernTier=6;p.tavernRefreshesThisTurn=0;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;for(const id of ids){assert.ok(inventory[id]>(s.pool[id]??0));s.pool[id]=(s.pool[id]??0)+1;}s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,ids.length);for(const id of ids)inventory[id]--;s.pool=inventory;}
 for(const id of [N,E]){refresh([id]);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const held=s.players[0].hand.find(c=>c.definitionId===id);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});}
 const enemy=structuredClone(s.players[0].board[1]);s.players[0].board=[s.players[0].board[0]];s.players[0].board[0].attack=50;s.players[0].board[0].health=1000;
 for(let i=0;i<s.players.length;i++){const p=s.players[i];p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=i<2?undefined:0;p.gold=0;p.armor=0;p.heroPowerId=null;p.heroPowerCounters={};p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;if(i>0){p.board=[];p.trinketIds=[];p.trinketCounters={};}}
 s.players[1].board=[{...enemy,attack:1,health:1,taunt:false,divineShield:false,windfury:false}];
 if(copied){s.players[0].gold=10;s.pendingInteraction={kind:"trinketChoice",interactionId:"r241-ui-copy",playerId:s.players[0].id,sourceInstanceId:"r241-ui-source",trinketTier:"lesser",optionIds:[COPY]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:COPY});assert.ok(s.players[0].trinketIds.includes(COPY));}
 s.round=ID===L?6:9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.players[0].gold=cost;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r241-ui-factory",playerId:s.players[0].id,sourceInstanceId:"r241-ui-source",trinketTier:d.tier,optionIds:[ID,...trinketsForTier(d.tier,null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model?.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(acquired.players[0].gold,0);const p=acquired.pendingInteraction;assert.ok(p?.kind==="discover");assert.deepEqual(p.filter,{exactTier:rule.tier,requiresMinionType:true});assert.equal(p.options.length,3);assert.ok(p.options.every(m=>m.tier===rule.tier&&m.tribes.length>0&&m.poolCopies===1&&!m.golden));assert.ok(normalizePersistedGameState(structuredClone(acquired)));const alias=acquired.players[0].trinketIds.find(x=>x.startsWith("souvenir-copy:"));assert.equal(Boolean(alias),copied);
 const selected=p.options[1],settled=gameReducer(acquired,{type:"RESOLVE_INTERACTION",interactionId:p.interactionId,optionInstanceId:selected.instanceId});assert.equal(settled.pendingInteraction,null);assert.equal(settled.players[0].trinketSelections[ID],selected.definitionId);assert.ok(settled.players[0].hand.some(m=>m.instanceId===selected.instanceId));for(const x of p.options)assert.equal(settled.pool[x.definitionId],model.pool[x.definitionId]-Number(x.instanceId===selected.instanceId));
 return {model,acquired,selected,settled,version,ID,rule,copied,cost,description,cardId:d.cardId,alias};
}
function assertCopies(state,f){const copies=state.players[0].hand.filter(x=>x.kind==="minion"&&x.definitionId===f.selected.definitionId);assert.equal(copies.length,2);assert.ok(copies.every(x=>x.tier===f.rule.tier&&!x.golden&&x.tribes.length>0));assert.deepEqual(copies.map(x=>x.poolCopies).sort(),[0,1]);assert.equal(state.players[0].trinketSelections[f.ID],f.selected.definitionId);if(f.copied)assert.equal(state.players[0].trinketSelections[f.alias],undefined);}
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
async function drawerState(ctx){
 const page=ctx.page,panel=page.locator(".info-panel"),close=panel.getByRole("button",{name:"关闭详情面板"});
 const open=(await panel.getAttribute("data-open"))==="true";
 await page.waitForFunction(open=>{const e=document.querySelector(".info-panel"),s=getComputedStyle(e);return e.dataset.open===String(open)&&s.opacity===(open?"1":"0")&&s.pointerEvents===(open?"auto":"none");},open,{timeout:10000});
 const visible=await close.isVisible();
 const state=await close.evaluate(e=>{const panel=e.closest(".info-panel"),s=getComputedStyle(panel),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return {open:panel.dataset.open,aria:e.getAttribute("aria-label"),panelAria:panel.getAttribute("aria-label"),opacity:s.opacity,pointerEvents:s.pointerEvents,transform:s.transform,rect:{x:r.x,y:r.y,width:r.width,height:r.height},viewport:{width:innerWidth,height:innerHeight},hit:hit?.tagName??null,hitClass:typeof hit?.className==="string"?hit.className:null,hitClose:!!hit&&e.contains(hit),centerOutside:x<0||x>=innerWidth||y<0||y>=innerHeight};});
 assert.equal(state.aria,"关闭详情面板");assert.equal(state.panelAria,"随从详情、侦察与战报");assert.equal(state.open,String(open));assert.equal(state.opacity,open?"1":"0");assert.equal(state.pointerEvents,open?"auto":"none");
 assert.equal(state.hitClose,open);if(!open){assert.ok(visible,"closed drawer remains CSS-box visible");assert.ok(state.centerOutside,"closed drawer button is outside viewport");}
 console.log("R241_TOUCH_DRAWER "+JSON.stringify({visible,...state}));return {open,close};
}
async function closeActualDrawer(ctx){
 const state=await drawerState(ctx);
 if(state.open){await ctx.press(state.close);await ctx.page.locator('.info-panel[data-open="false"]').waitFor();const closed=await drawerState(ctx);assert.equal(closed.open,false);}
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
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("口袋工厂.*"+f.cost+" 枚铸币"));assert.ok(label.includes(f.description));assert.ok(!label.includes("<b>")&&!label.includes("</b>"));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:f.ID,cardId:f.cardId},{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");assert.ok(!(await option.innerText()).includes("<b>"));if(f.version===NEW&&!f.copied){
     const shot=await option.screenshot({type:"jpeg",quality:72}),tag=`R241_CARD_SCREEN_${viewport.width}_${f.ID===L?"LESSER":"GREATER"}`,bytes=shot.toString("base64");console.log(tag+"_BEGIN "+createHash("sha256").update(shot).digest("hex")+" "+shot.length);for(let k=0;k<bytes.length;k+=10000)console.log(bytes.slice(k,k+10000));console.log(tag+"_END");
   }await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));
   await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID:f.ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});const disc=page.getByTestId("discover-dialog");await disc.waitFor({timeout:30000});
   const acquired=await ctx.saved();assert.deepEqual(acquired.players[0],f.acquired.players[0]);const rawPending=f.acquired.pendingInteraction,serializedPending=JSON.parse(JSON.stringify(rawPending));assert.ok(Object.hasOwn(rawPending,"completionSource")&&rawPending.completionSource===undefined);const {completionSource,...withoutUndefinedCompletion}=rawPending;assert.equal(completionSource,undefined);assert.deepEqual(serializedPending,withoutUndefinedCompletion);assert.deepEqual(acquired.pendingInteraction,serializedPending);for(let i=0;i<3;i++){const m=f.acquired.pendingInteraction.options[i],card=disc.getByTestId("discover-option-"+i);await card.waitFor({timeout:10000});assert.ok((await card.innerText()).includes(m.name));const summary=disc.locator(".discover-option-summary").nth(i);assert.ok((await summary.innerText()).includes(f.rule.tier+" 级"));}
   const normalized=normalizedReload(acquired);await page.reload({waitUntil:"domcontentloaded"});await disc.waitFor({timeout:30000});const reloaded=await ctx.saved();assert.deepEqual(reloaded.pendingInteraction,normalized.pendingInteraction);assert.deepEqual(reloaded.players[0],normalized.players[0]);
   await ctx.press(disc.getByTestId("discover-option-1"));await page.waitForFunction(({key,id})=>{const s=JSON.parse(localStorage.getItem(key));return s.pendingInteraction===null&&s.players[0].hand.some(x=>x.instanceId===id);},{key,id:f.selected.instanceId},{timeout:30000});
   await page.getByTestId("skip-discover-choice-presentation").waitFor({state:"hidden",timeout:20000});const settled=await ctx.saved();const modelSettled=gameReducer(normalized,{type:"RESOLVE_INTERACTION",interactionId:normalized.pendingInteraction.interactionId,optionInstanceId:f.selected.instanceId});assert.deepEqual(settled.players[0],modelSettled.players[0]);for(const x of normalized.pendingInteraction.options)assert.equal(settled.pool[x.definitionId],f.model.pool[x.definitionId]-Number(x.instanceId===f.selected.instanceId));assert.equal(settled.players[0].trinketSelections[f.ID],f.selected.definitionId);
   await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(f.description));await ctx.press(page.getByTestId("close-lobby-overview"));
   if(touch){const closed=await drawerState(ctx);assert.equal(closed.open,false);const hand=page.locator('[data-unit-instance-id="'+f.selected.instanceId+'"][data-testid^="hand-card-"]');await ctx.press(hand);await page.locator('.info-panel[data-open="true"]').waitFor();const opened=await drawerState(ctx);assert.equal(opened.open,true);await closeActualDrawer(ctx);assert.deepEqual((await ctx.saved()).players[0],settled.players[0]);}
   await ctx.press(page.getByTestId("end-turn"));let model=gameReducer(modelSettled,{type:"END_TURN"});assert.equal(model.phase,"combat");await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.phase==="combat",key,{timeout:30000});const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});assert.deepEqual((await ctx.saved()).players[0],model.players[0]);
   if(touch)await closeActualDrawer(ctx);
   await ctx.press(result);model=gameReducer(model,{type:"CONTINUE"});assert.equal(model.phase,"recruit");await page.waitForFunction(({key,id})=>{const s=JSON.parse(localStorage.getItem(key));return s.phase==="recruit"&&s.players[0].hand.filter(x=>x.definitionId===id).length===2;},{key,id:f.selected.definitionId},{timeout:30000});const post=await ctx.saved();assert.deepEqual(post.players[0],model.players[0]);assertCopies(post,f);
   const postNormalized=normalizedReload(post);await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-unit-instance-id="'+f.selected.instanceId+'"][data-testid^="hand-card-"]').waitFor({timeout:30000});assert.deepEqual((await ctx.saved()).players[0],postNormalized.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,id:f.ID,actualPrice:f.cost,actualDiscoverTier:f.rule.tier,actualTypedOptions:3,actualSelected:1,actualPoolClaim:1,actualReturned:2,actualGeneratedCopy:1,actualGeneratedPoolCopies:0,actualCombatAndContinue:true,copied:f.copied,copiedSelectionUnchangedLegacy:f.copied,actualArtwork:true,pendingAndFinalReload:true});
  }
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
