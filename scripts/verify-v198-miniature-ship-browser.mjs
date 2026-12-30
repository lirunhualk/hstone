/** Actual local launcher: official Miniature Ship art, paid cost and native spell pulses. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTavernSpellDefinition} from "../lib/game/engine.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V197_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v197.ts";
import {S15_V198_ROSTER_VERSION as NEW} from "../lib/game/s15-rotation-v198.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const ID="greater-trinket-bg35-magicitem-710",COIN="tavern-spell-tavern-coin",PIRATE="s15-BG37_238";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version){
 let s;
 for(let i=0;i<128;i++){const seed=(0x230900+Math.imul(i,0x9e3779b1))>>>0;if(seed>=103810001&&seed<=103812000)continue;const n=createGame(seed,undefined,F,version);if(n.activeTribes.includes("pirate")){s=n;break;}}
 assert.ok(s);const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];assert.ok(s.pool[PIRATE]>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[PIRATE]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop[0].definitionId,PIRATE);s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const held=s.players[0].hand.find(c=>c.definitionId===PIRATE);assert.ok(held);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:held.instanceId});
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";const cost=version===NEW?1:3,amount=version===NEW?4:2;s.players[0].gold=cost;s.players[0].hand=[];
 const d=getTavernSpellDefinition(COIN),cards=Array.from({length:2},(_,i)=>({kind:"tavernSpell",instanceId:"r230-ui-coin-"+i,definitionId:COIN,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target}));s.players[0].hand.push(...cards);
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r230-ui-ship",playerId:s.players[0].id,sourceInstanceId:"r230-ui-source",trinketTier:"greater",optionIds:[ID,...trinketsForTier("greater",null).filter(d=>d.id!==ID&&d.associatedTribes.length===0&&isV170TrinketAvailable(version,d.cardId)).slice(0,3).map(d=>d.id)]};
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model&&model.pendingInteraction?.kind==="trinketChoice");const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID});
 assert.equal(acquired.players[0].gold,0);assert.ok(acquired.players[0].trinketIds.includes(ID));assert.ok(normalizePersistedGameState(structuredClone(acquired)));
 return {model,acquired,cards,version,cost,amount,body:acquired.players[0].board[0]};
}
const models=[fixture(NEW),fixture(OLD)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
const textFor=f=>"+"+f.amount+"/+"+f.amount;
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
   await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.match(label,new RegExp("迷你船模.*"+f.cost+" 枚铸币"));assert.ok(label.includes(textFor(f)));
   await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});await option.scrollIntoViewIfNeeded();
   await page.waitForFunction(id=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&/BG35_MagicItem_710/.test(img.src);},ID,{timeout:30000});
   assert.equal(await option.getAttribute("data-affordable"),"true");await ctx.press(option);await ctx.press(page.getByTestId("confirm-trinket-choice"));await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:15000});
   await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
   assert.deepEqual((await ctx.saved()).players[0],f.acquired.players[0]);await ctx.press(page.getByTestId("trinket-hud"));const overview=page.getByTestId("lobby-overview-dialog");await overview.waitFor({timeout:20000});assert.ok((await overview.innerText()).includes(textFor(f)));assert.match(await overview.innerText(),/迷你船模[\s\S]*你的海盗/);await ctx.press(page.getByTestId("close-lobby-overview"));
   let model=f.acquired;
   for(let i=0;i<f.cards.length;i++){const c=f.cards[i],held=page.locator('[data-card-instance-id="'+c.instanceId+'"][data-testid^="tavern-spell-card-"]');
    await ctx.press(held);await ctx.press(page.getByTestId("cast-selected-tavern-spell"));await page.waitForFunction(({key,id,body,atk,hp})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0];const b=p?.board.find(m=>m.instanceId===body);return !p?.hand.some(c=>c.instanceId===id)&&b?.attack===atk&&b?.health===hp;},{key,id:c.instanceId,body:f.body.instanceId,atk:f.body.attack+(i+1)*f.amount,hp:f.body.health+(i+1)*f.amount},{timeout:15000});
    model=gameReducer(model,{type:"CAST_TAVERN_SPELL",cardInstanceId:c.instanceId});assert.deepEqual((await ctx.saved()).players[0],model.players[0]);}
   const actual=await ctx.saved();assert.deepEqual([actual.players[0].board[0].attack,actual.players[0].board[0].health],[f.body.attack+2*f.amount,f.body.health+2*f.amount]);assert.ok(normalizePersistedGameState(actual));
   await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID)&&document.querySelector('[data-testid="trinket-hud"]')?.getAttribute("aria-label")?.includes("迷你船模"),{key,ID},{timeout:30000});
   assert.deepEqual((await ctx.saved()).players[0],actual.players[0]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(ctx.errors,[]);await ctx.context.close();
   results.push({viewport,version:f.version,actualPrice:f.cost,actualArtwork:true,actualAttackGain:2*f.amount,actualHealthGain:2*f.amount,actualReload:true});
  }
  if(viewport.width===1368)for(const f of models){const bad=structuredClone(f.model);bad.players[0].gold=f.cost-1;const c=await open(bad),option=c.page.locator('[data-trinket-option-id="'+ID+'"]');await option.waitFor();assert.equal(await option.getAttribute("data-affordable"),"false");await c.page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor();await c.press(option);assert.ok(await c.page.getByTestId("confirm-trinket-choice").isDisabled());assert.equal((await c.saved()).players[0].gold,f.cost-1);await c.context.close();}
  console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
