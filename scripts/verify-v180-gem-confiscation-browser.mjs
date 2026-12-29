/** Actual browser targeted Gem Confiscation on board/shop, prior print and save reload. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getLegalTavernSpellTargetIds} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V179_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v179.ts";
import {S15_V180_ROSTER_VERSION as NEW,S15_V180_GEM_CONFISCATION_ID as ID,S15_V180_GEM_CONFISCATION_OLD_ID as OLD_ID} from "../lib/game/s15-rotation-v180.ts";
import {FROSTLAMP_SEASON_ID} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url));
const prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
function fixture(version,zone){
 let s=createGame(294916,undefined,FROSTLAMP_SEASON_ID,version);s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}
 const id=version===NEW?ID:OLD_ID,dragon="BG24_500",survivor="BG35_801";
 function shop(def,n){const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[def]=n;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,n);}
 function buyPlay(def,n,index){shop(def,n);for(let i=0;i<n;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});const c=s.players[0].hand.find(x=>x.kind==="minion"&&x.definitionId===def);assert.ok(c);s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId,boardIndex:index});s.players[0].hand=s.players[0].hand.filter(x=>x.kind!=="tripleReward");}
 function buySpell(){const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool[id]=3;s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].spellShop.definitionId,id);s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:s.players[0].spellShop.instanceId});}
 let target,neighbors=[];
 if(zone==="board"){
  buyPlay(dragon,3);buyPlay(dragon,1,0);buyPlay(survivor,1);buySpell();
  const p=s.players[0];[neighbors[0],target,neighbors[1]]=p.board;assert.ok(target.golden);
  p.bloodGemAttack=2;p.bloodGemHealth=3;
  for(const [i,c] of neighbors.entries()){s.players[0].hand.push({kind:"bloodGem",instanceId:"ui-gem-"+i,definitionId:"blood-gem",cardId:"BG20_GEM",name:"鲜血宝石",description:"使一个友方随从获得+1/+1。",spellFamily:"bloodGem"});s=gameReducer(s,{type:"CAST_BLOOD_GEM",cardInstanceId:"ui-gem-"+i,targetInstanceId:c.instanceId});}
 }else{
  buySpell();shop(dragon,3);const p=s.players[0],physical=p.shop.map(c=>({kind:"minion",id:c.instanceId}));
  for(const card of [p.spellShop,...p.additionalSpellShop].filter(Boolean)){const position=[...card.instanceId].reduce((h,ch)=>(Math.imul(h,33)+ch.charCodeAt(0))>>>0,5381)%(physical.length+1);physical.splice(position,0,{kind:"spell",id:card.instanceId});}
  target=p.shop.find(c=>{const i=physical.findIndex(o=>o.id===c.instanceId),near=[physical[i-1],physical[i+1]];return near.some(o=>o?.kind==="spell")&&near.some(o=>o?.kind==="minion");});assert.ok(target);
  const i=physical.findIndex(o=>o.id===target.instanceId),ids=[physical[i-1],physical[i+1]].filter(o=>o?.kind==="minion").map(o=>o.id);neighbors=p.shop.filter(c=>ids.includes(c.instanceId));assert.equal(neighbors.length,1);
  p.bloodGemAttack=2;p.bloodGemHealth=3;for(const c of p.shop)if(c!==target){c.bloodGemAttack=4;c.bloodGemHealth=5;c.attack+=4;c.health+=5;}
 }
 const p=s.players[0],spell=p.hand.find(c=>c.definitionId===id),freshTarget=p[zone].find(c=>c.instanceId===target.instanceId);assert.ok(spell&&freshTarget);
 const legal=getLegalTavernSpellTargetIds(s,p.id,spell);assert.ok(legal.includes(freshTarget.instanceId));
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model);
 const expected=gameReducer(model,{type:"CAST_TAVERN_SPELL",cardInstanceId:spell.instanceId,targetInstanceId:freshTarget.instanceId});assert.ok(normalizePersistedGameState(expected));
 return {model,expected,spell,targetId:freshTarget.instanceId,legal,neighbors:neighbors.map(c=>c.instanceId)};
}
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing game");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>{log+=String(d)});child.stderr.on("data",d=>{log+=String(d)});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const [version,zone,viewport,touch] of [[NEW,"board",{width:1368,height:900},false],[NEW,"shop",{width:390,height:844},true],[OLD,"board",{width:1024,height:768},false]]){
  const {model,expected,spell,targetId,legal,neighbors}=fixture(version,zone),context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  const press=async locator=>{await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();};
  await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
  const res=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(res.status(),200);assert.ok(res.headers()["x-hstone-local-launch"]);
  const hand=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="tavern-spell-card-"]'),target=page.locator('[data-unit-instance-id="'+targetId+'"]').first();
  await hand.waitFor({timeout:30000});assert.match(await hand.getAttribute("aria-label"),version===NEW?/使用3张鲜血宝石/:/使用2张鲜血宝石/);
  await press(hand);await target.waitFor({timeout:15000});assert.equal(await target.getAttribute("data-tavern-spell-target"),"true");
  if(touch){const controls=page.getByTestId("compact-tavern-spell-target");await controls.first().waitFor({timeout:10000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),[...legal].sort());await press(controls.and(page.locator('[data-target-instance-id="'+targetId+'"]')));}
  else await press(target);
  await page.waitForFunction(({key,id})=>!JSON.parse(localStorage.getItem(key)).players[0].hand.some(c=>c.instanceId===id),{key,id:spell.instanceId},{timeout:15000});
  await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:15000});
  const save=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),before=model.players[0],after=save.players[0];assert.deepEqual(after,expected.players[0]);assert.ok(normalizePersistedGameState(save));assert.equal(save.contentVersion,version);
  const c=after[zone].find(x=>x.instanceId===targetId),b=before[zone].find(x=>x.instanceId===targetId);
  const gemCount=version===NEW?3:2,stolenA=neighbors.reduce((n,id)=>n+before[zone].find(x=>x.instanceId===id).bloodGemAttack,0),stolenH=neighbors.reduce((n,id)=>n+before[zone].find(x=>x.instanceId===id).bloodGemHealth,0);
  assert.deepEqual([c.bloodGemAttack-b.bloodGemAttack,c.bloodGemHealth-b.bloodGemHealth],[2*gemCount+stolenA,3*gemCount+stolenH]);for(const id of neighbors){const d=after[zone].find(x=>x.instanceId===id);assert.deepEqual([d.bloodGemAttack,d.bloodGemHealth],[0,0]);}
  await page.reload({waitUntil:"domcontentloaded"});await target.waitFor({timeout:30000});const restored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.deepEqual(restored.players[0],after);assert.equal(restored.contentVersion,version);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  results.push({version,zone,viewport,touch,gemCount,stolenAttack:stolenA,stolenHealth:stolenH,goldenTarget:c.golden,actualNativeParity:true,reload:true,errors});console.error("verified",version,zone,viewport.width);await context.close();
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
