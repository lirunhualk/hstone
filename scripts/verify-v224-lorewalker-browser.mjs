/** Real health-purchase Trinket choice and repeat grants, versioned three-width full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getLegalTavernSpellTargetIds} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V224_ROSTER_VERSION as N,S15_LESSER_SCROLL_ID as S,S15_GREATER_SCROLL_ID as T,lorewalkerTrinketPrice} from "../lib/game/s15-rotation-v224.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V223_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v223.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));


function fixture(v,cardId){
 let s=Array.from({length:40},(_,i)=>createGame(0x25500+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
 s.round=cardId===S?6:9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=0;p.health=35;p.armor=0;p.tavernTier=3;}
 s.players[0].gold=50;for(const k of Object.keys(s.pool))if(k==="BG34_920")s.pool[k]=4;else s.pool[k]=0;
 for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool["tavern-spell-fortify"]=8;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,4);assert.equal(s.players[0].shop[0].definitionId,"BG34_920");s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const m=s.players[0].hand.find(c=>c.definitionId==="BG34_920");assert.ok(m);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
 assert.equal(s.players[0].spellShop?.definitionId,"tavern-spell-fortify");s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop.instanceId});
 s.players[0].freeTavernSpellPurchases=0;s.players[0].nextTavernSpellDiscount=0;s.players[0].darkmoonReservePricesDiscount=0;
 const p=s.players[0],ID=(cardId===S?"lesser-trinket-":"greater-trinket-")+cardId.toLowerCase().replaceAll("_","-"),t=getTrinketDefinition(ID,v),cost=lorewalkerTrinketPrice(v);p.gold=cost;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r263-ui-choice",playerId:p.id,sourceInstanceId:"r263-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);return {v,cardId,ID,model,cost,name:t.name,description:t.description};
}
const models=[N,O].flatMap(v=>[fixture(v,S),fixture(v,T)]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,0);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r263Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r263Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r263Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r263Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);
  const hud=page.getByTestId("trinket-hud");assert.ok((await hud.getAttribute("title")).includes(f.description));assert.ok((await hud.getAttribute("aria-label")).includes(f.description));
  const native=normalizePersistedGameState(clean(f.acquired));const human=native.players[0],target=human.board[0],spell=human.hand.find(c=>c.definitionId==="tavern-spell-fortify");assert.ok(spell);
  const legal=getLegalTavernSpellTargetIds(native,human.id,spell);assert.ok(legal.includes(target.instanceId));
  const action={type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId},cast=gameReducer(native,action),after=cast.players[0].board.find(c=>c.instanceId===target.instanceId),bonus=f.cardId===S?4:10;
  assert.equal(after.attack,target.attack+bonus);assert.equal(after.health,target.health+3+bonus);assert.ok(after.taunt);assert.ok(!cast.players[0].hand.some(c=>c.instanceId===spell.instanceId));
  const hand=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="tavern-spell-card-"]'),body=page.locator('[data-unit-instance-id="'+target.instanceId+'"]').first();
  await hand.waitFor({timeout:30000});await page.waitForFunction(id=>{const img=document.querySelector('[data-card-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes("BG28_503");},spell.instanceId,{timeout:30000});const spellShot=await hand.screenshot({type:"jpeg",quality:72});
  await press(hand);await page.locator('[data-unit-instance-id="'+target.instanceId+'"][data-tavern-spell-target="true"]').first().waitFor({timeout:15000});assert.equal(await body.getAttribute("data-tavern-spell-target"),"true");
  if(touch){const controls=page.getByTestId("compact-tavern-spell-target");await controls.first().waitFor({timeout:15000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),[...legal].sort());await press(controls.and(page.locator('[data-target-instance-id="'+target.instanceId+'"]')));}
  else await press(body);
  await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:20000});await exact(cast);await reload(cast);
  await body.waitFor({timeout:30000});await page.waitForFunction(id=>{const img=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes("BG34_920");},target.instanceId,{timeout:30000});
  const resultShot=await body.screenshot({type:"jpeg",quality:72});assert.match(await body.innerText(),new RegExp("ATK\\s*"+after.attack));
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R263_CARD "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualChoice:true,actualTargetedCast:true,actualGold:f.cost,targetId:target.instanceId,attackBefore:target.attack,attackAfter:after.attack,healthBefore:target.health,healthAfter:after.health,scrollBonus:bonus,spellHealth:3,exactWholeStateReloads:3,cardSha:createHash("sha256").update(cardShot).digest("hex"),spellSha:createHash("sha256").update(spellShot).digest("hex"),resultSha:createHash("sha256").update(resultShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r263Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
