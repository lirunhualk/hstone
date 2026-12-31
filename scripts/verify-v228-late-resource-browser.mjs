/** Real late resource Trinket choice, actual Discover copies and Tier7 turn starts, versioned three-width full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTrinketDefinition,getTavernSpellDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V228_ROSTER_VERSION as N,S15_SINSTONE_ID as M,S15_PAGLE_ROD_ID as R,lateResourceTrinketPrice} from "../lib/game/s15-rotation-v228.ts";
import {trinketsForTier} from "../lib/game/lobby-systems.ts";
import {isV170TrinketAvailable} from "../lib/game/s15-rotation-v170.ts";
import {S15_V227_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v227.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

function fixture(v,cardId){
 let s=createGame(2654435766,1000,F,v);assert.ok(s.activeTribes.includes("dragon")&&s.activeTribes.includes("undead")&&s.activeTribes.includes("beast"));
 s.round=9;s.lobbySystemsEnabled=true;s.systemEventId="system-event-sandglass";s.pendingInteraction=null;
 for(const [i,p] of s.players.entries()){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.ghostHand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=50;p.tavernTier=5;p.alive=i<2;p.health=i<2?100:0;p.eliminatedRound=undefined;}
 const inventory={...s.pool};assert.ok(inventory.BG27_005>0);for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool.BG27_005=1;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,1);inventory.BG27_005--;s.pool=inventory;s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const m=s.players[0].hand[0];s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:m.instanceId});
 const p=s.players[0],body=p.board[0];body.attack=50;body.health=40;body.taunt=true;body.divineShield=false;
 s.players[1].board=[{...structuredClone(body),instanceId:"r269-ui-wall",attack:1,health:1,taunt:true,poolCopies:0}];
 if(cardId===M){const d=getTavernSpellDefinition("tavern-spell-new-sprout");p.hand.push({kind:"tavernSpell",instanceId:"r269-ui-sprout",definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});}
 const tier="greater",ID=tier+"-trinket-"+cardId.toLowerCase().replaceAll("_","-"),t=getTrinketDefinition(ID,v),cost=lateResourceTrinketPrice(cardId,v);p.gold=cost;p.goldSpentThisTurn=0;
 s.pendingInteraction={kind:"trinketChoice",interactionId:"r269-ui-choice",playerId:p.id,sourceInstanceId:"r269-ui",trinketTier:t.tier,optionIds:[ID,...trinketsForTier(t.tier,null).filter(x=>x.id!==ID&&x.associatedTribes.length===0&&isV170TrinketAvailable(v,x.cardId)).slice(0,3).map(x=>x.id)]};
 const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 return {v,cardId,ID,model,body:body.instanceId,cost,name:t.name,description:t.description};
}
const models=[N,O].flatMap(v=>[fixture(v,M),fixture(v,R)]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,0);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r269Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r269Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r269Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r269Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired));const body=page.locator('[data-unit-instance-id="'+f.body+'"][data-testid^="friendly-unit-"]');await body.waitFor({timeout:30000});const bodyShot=await body.screenshot({type:"jpeg",quality:72});
  let picked=null,grantCards=[];
  if(f.cardId===M){
    const spell=page.locator('[data-card-instance-id="r269-ui-sprout"][data-testid^="tavern-spell-card-"]');
    await press(spell);await press(page.getByTestId("cast-selected-tavern-spell"));const cast=gameReducer(native,{type:"CAST_TAVERN_SPELL",cardInstanceId:"r269-ui-sprout"});assert.equal(cast.pendingInteraction.kind,"discover");
    await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:20000});await exact(cast);const dialog=page.getByTestId("discover-dialog");await dialog.waitFor({timeout:30000});picked=cast.pendingInteraction.options[0];const option=dialog.getByTestId("discover-option-0");assert.ok((await option.innerText()).includes(picked.name));
    const settle=gameReducer(cast,{type:"RESOLVE_INTERACTION",interactionId:cast.pendingInteraction.interactionId,optionInstanceId:picked.instanceId});await press(option);await page.getByTestId("skip-discover-choice-presentation").waitFor({state:"hidden",timeout:20000});await exact(settle);grantCards=settle.players[0].hand.filter(c=>c.kind==="minion"&&c.definitionId===picked.definitionId);assert.equal(grantCards.length,2);assert.deepEqual(grantCards.map(c=>c.poolCopies).sort(),[0,1]);assert.equal(settle.pool[picked.definitionId],native.pool[picked.definitionId]-1);assert.equal(settle.players[0].trinketCounters[ID],settle.round*3+1);native=normalizePersistedGameState(clean(settle));await reload(settle);
  }else{grantCards=native.players[0].hand.filter(c=>c.kind==="minion");assert.equal(grantCards.length,1);assert.ok(grantCards.every(c=>c.tier===7&&c.poolCopies===0));}
  const grantShots=[];for(const c of grantCards){const held=page.locator('[data-unit-instance-id="'+c.instanceId+'"][data-testid^="hand-card-"]');await held.waitFor({timeout:30000});await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:c.instanceId,cardId:c.cardId},{timeout:30000});const shot=await held.screenshot({type:"jpeg",quality:72});grantShots.push({id:c.instanceId,cardId:c.cardId,sha:createHash("sha256").update(shot).digest("hex")});}
  const battle=gameReducer(native,{type:"END_TURN"});assert.equal(battle.phase,"combat");
  await press(page.getByTestId("end-turn"));await exact(battle);
  if(touch){const panel=page.locator(".info-panel");await page.locator('.info-panel[data-open="true"]').waitFor({timeout:30000});const close=panel.getByRole("button",{name:"关闭详情面板"});await close.waitFor();
   await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});
   await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const s=getComputedStyle(document.querySelector(".info-panel"));return s.opacity==="0"&&s.pointerEvents==="none";},null,{timeout:15000});}
  const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});

  const actual=await saved();assert.deepEqual(actual.lastBattle,clean(battle.lastBattle));
  const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);assert.equal(next.phase,"recruit");const afterHand=next.players[0].hand.filter(c=>c.kind==="minion");
  assert.equal(afterHand.length,2);assert.ok(grantCards.every(c=>afterHand.some(x=>x.instanceId===c.instanceId)));
  if(f.cardId===R)assert.ok(afterHand.every(c=>c.tier===7&&c.poolCopies===0));else assert.deepEqual(afterHand.map(c=>c.poolCopies).sort(),[0,1]);
  await reload(next);
  for(const c of afterHand){const held=page.locator('[data-unit-instance-id="'+c.instanceId+'"][data-testid^="hand-card-"]');await held.waitFor({timeout:30000});await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:c.instanceId,cardId:c.cardId},{timeout:30000});}
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R269_CARD "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualChoice:true,actualEndTurn:true,actualGold:f.cost,actualDiscover:!!picked,actualGenerated:grantCards.length,grantCards:grantCards.map(c=>({id:c.instanceId,cardId:c.cardId,poolCopies:c.poolCopies,tier:c.tier})),nextHand:afterHand.length,grantShots,exactWholeStateReloads:f.cardId===M?4:3,cardSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r269Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
