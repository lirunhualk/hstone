/** Real portrait choice and actual generated Groundbreaker play, versioned three-width full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTavernSpellDefinition,getTrinketDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V219_ROSTER_VERSION as N,groundbreakerId,groundbreakerPortraitPrice} from "../lib/game/s15-rotation-v219.ts";
import {minionDefinitionsForSeason} from "../lib/game/content.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V218_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v218.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));
const d=getTavernSpellDefinition("tavern-spell-tavern-coin"),ID="greater-trinket-bg35-magicitem-924";
const coin=id=>({kind:"tavernSpell",instanceId:id,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});
function fixture(v){
 let s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
 s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;s.round=9;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=6;}
 for(let i=0;i<3;i++){const id="r255-ui-prior-"+i;s.players[0].hand.push(coin(id));s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:id});}
 const other=minionDefinitionsForSeason(F,v).find(d=>d.tribe==="naga"&&d.tier<=3&&d.collectible!==false&&d.id!=="BG31_035").id;
 for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[other]=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"PLAY_MINION",handIndex:0});
 const p=s.players[0],left=p.board[0],t=getTrinketDefinition(ID,v),cost=groundbreakerPortraitPrice(v);p.gold=cost;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r255-ui-choice",playerId:p.id,sourceInstanceId:"r255-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 const acquired=gameReducer(model,{type:"RESOLVE_INTERACTION",interactionId:model.pendingInteraction.interactionId,optionInstanceId:ID}),body=acquired.players[0].hand.find(c=>c.definitionId===groundbreakerId(v));
 assert.ok(body);assert.equal(body.poolCopies,0);assert.equal(acquired.players[0].gold,0);assert.equal(acquired.players[0].goldSpentThisTurn,cost);assert.deepEqual(acquired.pool,model.pool);
 const played=gameReducer(normalizePersistedGameState(clean(acquired)),{type:"PLAY_HAND_CARD",cardInstanceId:body.instanceId}),source=played.players[0].board.find(c=>c.instanceId===body.instanceId),after=played.players[0].board.find(c=>c.instanceId===left.instanceId),amount=v===N?2:1;
 assert.deepEqual([source.attack,source.health],[v===N?8:6,4+amount]);assert.deepEqual([after.attack,after.health],[left.attack+amount,left.health+amount]);
 return {model,acquired,played,v,body:body.instanceId,left:left.instanceId,cost,name:t.name,description:t.description,amount};
}
const models=[fixture(N),fixture(O)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r255Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r255Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r255Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r255Writes.length)>0);};
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes("BG35_MagicItem_924");},{id:ID},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);
  const card=page.locator('[data-testid^="hand-card-"][data-unit-instance-id="'+f.body+'"]');
  await card.waitFor({timeout:30000});await page.waitForFunction(({id})=>{const e=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0&&e.src.includes("BG31_035");},{id:f.body},{timeout:30000});
  await press(card);await press(page.getByTestId("play-selected"));await exact(f.played);
  const board=page.locator('[data-unit-instance-id="'+f.body+'"]').first();await board.waitFor({timeout:20000});assert.match(await board.innerText(),new RegExp("ATK\\s*"+(f.v===N?8:6)));
  await press(board);await page.locator(".info-panel").getByText(new RegExp("施放"+(f.v===N?"0/3":"3/4"))).first().waitFor({timeout:15000});
  if(touch){const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){await press(panel.getByRole("button",{name:"关闭详情面板"}));await page.locator('.info-panel[data-open="false"]').waitFor();}}
  const bodyShot=await board.screenshot({type:"jpeg",quality:72});await reload(f.played);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R255_CARD "+JSON.stringify({width:viewport.width,version:f.v,actualChoice:true,actualPlay:true,actualGold:f.cost,sourceId:groundbreakerId(f.v),sourceInstance:f.body,leftInstance:f.left,bothGain:f.amount,poolCopies:0,exactTwoWholeStateReloads:true,portraitSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r255Writes.length)}));
  await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
