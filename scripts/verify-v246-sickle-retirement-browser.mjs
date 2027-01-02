/** Real Greater Sickle retirement and historical generated spell cast/turn-start gift, versioned three-width full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {gameReducer,getTrinketDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V246_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v246.ts";
import {S15_V245_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v245.ts";
import {offerCandidate,restore} from "./beetle-retirement-fixtures.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));

const oldId="greater-trinket-bg30-magicitem-406",SPELL="s15-BG28_604";
const retired=id=>getTrinketDefinition(id).cardId==="BG30_MagicItem_406";
const gifts=s=>s.players[0].hand.filter(c=>c.definitionId===SPELL);
function fixture(v){
 const s=restore(offerCandidate(v,"greater",19)),p=s.players[0],q=s.pendingInteraction;
 assert.ok(q?.kind==="trinketChoice");assert.equal(q.optionIds.length,4);assert.equal(q.optionIds.includes(oldId),v===O);if(v===N)assert.ok(!q.optionIds.some(retired));
 const ID=v===O?oldId:"greater-trinket-bg30-magicitem-547t",t=getTrinketDefinition(ID,v),cost=t.cost;
 assert.ok(q.optionIds.includes(ID));const model=normalizePersistedGameState(clean(s));assert.ok(model?.pendingInteraction);
 return {v,cardId:t.cardId,oldId,ID,model,body:p.board[0].instanceId,doomed:p.board.find(m=>m.definitionId==="BG28_300").instanceId,cost,name:t.name,description:t.description};
}
const models=[N,O].map(fixture);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const ID=f.ID;
  f.acquired=gameReducer(f.model,{type:"RESOLVE_INTERACTION",interactionId:f.model.pendingInteraction.interactionId,optionInstanceId:ID});assert.equal(f.acquired.players[0].gold,f.model.players[0].gold-f.cost);assert.equal(f.acquired.players[0].goldSpentThisTurn,f.model.players[0].goldSpentThisTurn+f.cost);
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r296Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r296Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r296Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r296Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const dialog=page.getByTestId("trinket-choice-dialog"),option=dialog.locator('[data-trinket-option-id="'+ID+'"]');
  await dialog.waitFor({timeout:30000});const actualIds=await dialog.locator("[data-trinket-option-id]").evaluateAll(es=>es.map(e=>e.getAttribute("data-trinket-option-id")));assert.deepEqual(actualIds,f.model.pendingInteraction.optionIds);assert.equal(actualIds.includes(f.oldId),f.v===O);if(f.v===N)assert.ok(!actualIds.some(retired));const label=await option.getAttribute("aria-label");assert.ok(label.includes(f.name));assert.ok(label.includes(f.cost+" 枚铸币"));assert.ok(label.replace(/\s+/g,"").includes(f.description.replace(/\s+/g,"")));
  await page.locator('[data-testid="trinket-choice-dialog"][data-stage="choosing"]').waitFor({timeout:20000});await page.getByTestId("skip-trinket-choice-reveal").waitFor({state:"hidden",timeout:15000});
  await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-trinket-option-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:ID,cardId:f.cardId},{timeout:30000});assert.equal(await option.getAttribute("data-affordable"),"true");
  const cardShot=await option.screenshot({type:"jpeg",quality:72});await press(option);await press(page.getByTestId("confirm-trinket-choice"));
  await page.waitForFunction(({key,ID})=>JSON.parse(localStorage.getItem(key))?.players[0]?.trinketIds.includes(ID),{key,ID},{timeout:20000});await page.getByTestId("skip-trinket-choice-presentation").waitFor({state:"hidden",timeout:20000});
  await exact(f.acquired);await reload(f.acquired);


  let native=normalizePersistedGameState(clean(f.acquired));const board=page.locator('[data-unit-instance-id="'+f.body+'"][data-testid^="friendly-unit-"]');await board.waitFor({timeout:30000});const bodyShot=await board.screenshot({type:"jpeg",quality:72});
  let armyDelta=0,spellSha=null,castId=null,expectedReloads=3;
  if(f.v===O){
   const initial=gifts(native);assert.equal(initial.length,1);const spell=initial[0],before=native.players[0],held=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="tavern-spell-card-"]');
   await held.waitFor({timeout:30000});await page.waitForFunction(({id,cardId})=>{const img=document.querySelector('[data-card-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes(cardId);},{id:spell.instanceId,cardId:spell.cardId},{timeout:30000});spellSha=createHash("sha256").update(await held.screenshot({type:"jpeg",quality:72})).digest("hex");
   const cast=gameReducer(native,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:f.doomed});armyDelta=cast.players[0].undeadArmyAttackBonus-before.undeadArmyAttackBonus;assert.equal(armyDelta,8);assert.ok(!cast.players[0].board.some(m=>m.instanceId===f.doomed));assert.equal(cast.players[0].tavernSpellsCast,before.tavernSpellsCast+1);assert.ok(!Object.hasOwn(cast.spellPool,SPELL));castId=spell.instanceId;
   await press(held);const target=page.locator('[data-unit-instance-id="'+f.doomed+'"][data-tavern-spell-target="true"]').first();await target.waitFor({timeout:15000});
   if(touch){const controls=page.getByTestId("compact-tavern-spell-target");await page.locator('.info-panel[data-open="true"]').waitFor({timeout:15000});await controls.first().waitFor({timeout:15000});assert.ok((await controls.evaluateAll(es=>es.map(e=>e.dataset.targetInstanceId))).includes(f.doomed));await press(controls.and(page.locator('[data-target-instance-id="'+f.doomed+'"]')));}else await press(target);
   await exact(cast);await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:20000});await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:20000});await reload(cast);expectedReloads++;native=normalizePersistedGameState(clean(cast));
  }else{assert.equal(gifts(native).length,0);assert.ok(!native.players[0].trinketIds.some(retired));}
  const battle=gameReducer(native,{type:"END_TURN"});assert.equal(battle.phase,"combat");
  await press(page.getByTestId("end-turn"));await exact(battle);
  if(touch){const panel=page.locator(".info-panel");await page.locator('.info-panel[data-open="true"]').waitFor({timeout:30000});const close=panel.getByRole("button",{name:"关闭详情面板"});await close.waitFor();
   await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});
   await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const s=getComputedStyle(document.querySelector(".info-panel"));return s.opacity==="0"&&s.pointerEvents==="none";},null,{timeout:15000});}
  const result=page.getByTestId("continue-after-combat");await result.waitFor({timeout:45000});await result.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const e=document.querySelector('[data-testid="continue-after-combat"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>0&&r.height>0&&!!hit&&e.contains(hit);},null,{timeout:15000});

  const actual=await saved();assert.deepEqual(actual.lastBattle,clean(battle.lastBattle));
  const next=gameReducer(battle,{type:"CONTINUE"});await press(result);await exact(next);assert.equal(next.phase,"recruit");await reload(next);
  assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  assert.equal(gifts(next).length,f.v===O?1:0);if(f.v===O)assert.notEqual(gifts(next)[0].instanceId,castId);
  console.log("R296_SICKLE "+JSON.stringify({width:viewport.width,version:f.v,cardId:f.cardId,actualOfferIds:actualIds,retiredOffered:actualIds.includes(f.oldId),actualChoice:true,actualEndTurn:true,actualGold:f.cost,armyDelta,castId,actualStartGifts:gifts(next).length,zeroSharedSpell:!Object.hasOwn(next.spellPool,SPELL),exactWholeStateReloads:expectedReloads,cardSha:createHash("sha256").update(cardShot).digest("hex"),bodySha:createHash("sha256").update(bodyShot).digest("hex"),spellSha,actualWrites:await page.evaluate(()=>window.__r296Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
