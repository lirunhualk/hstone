/** Real local-origin UI with ordinary and true purchased golden print, native coin cast and frozen save. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getTavernSpellDefinition} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V218_ROSTER_VERSION as N,S15_ABYSSAL_BRUISER_ID as ID,S15_ABYSSAL_BRUISER_OLD_ID as OID} from "../lib/game/s15-rotation-v218.ts";
import {S15_V217_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v217.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));
const d=getTavernSpellDefinition("tavern-spell-tavern-coin");
const coin=id=>({kind:"tavernSpell",instanceId:id,definitionId:d.id,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target});
function fixture(v){
 let s=Array.from({length:30},(_,i)=>createGame(0x25410+i,1000,F,v)).find(g=>g.activeTribes.includes("naga"));assert.ok(s);
 s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;s.round=6;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.freeRefreshes=0;p.gold=40;p.tavernTier=4;}
 for(let i=0;i<3;i++){s.players[0].hand.push(coin("r254-ui-prior-"+i));s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:"r254-ui-prior-"+i});}
 for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[v===N?ID:OID]=5;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(s.players[0].shop.length,5);
 for(let i=0;i<3;i++)s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});
 const golden=s.players[0].hand.find(c=>c.kind==="minion");assert.ok(golden?.golden&&golden.poolCopies===3);
 s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:golden.instanceId});s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});s=gameReducer(s,{type:"TOGGLE_FREEZE"});
 const hand=s.players[0].hand.find(c=>c.kind==="minion"&&!c.golden);assert.ok(hand);assert.equal(s.players[0].shop.length,1);
 s.players[0].hand.push(coin("r254-ui-cast"));
 const model=normalizePersistedGameState(clean(s));assert.ok(model);const expected=gameReducer(model,{type:"CAST_TAVERN_SPELL",cardInstanceId:"r254-ui-cast"});
 return {model,expected,v,body:golden.instanceId,hand:hand.instanceId,shop:model.players[0].shop[0].instanceId};
}
const models=[fixture(N),fixture(O)];assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r254Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r254Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const board=page.locator('[data-unit-instance-id="'+f.body+'"]').first(),shop=page.locator('[data-unit-instance-id="'+f.shop+'"]').first();
  await board.waitFor({timeout:30000});await shop.waitFor({timeout:30000});
  assert.match(await board.innerText(),new RegExp("ATK\\s*"+(f.v===N?16:8)));assert.ok((await board.getAttribute("data-keyword-visuals")).includes("divine-shield"));
  await page.waitForFunction(({id})=>{const e=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return e?.complete&&e.naturalWidth>0&&/BG35_921/.test(e.src);},{id:f.body},{timeout:30000});
  await press(board);const description=f.v===N?"+4/+2":"+2/+2";await page.locator(".info-panel").getByText(new RegExp("每施放一个酒馆法术.*"+description.replaceAll("+","\\+"))).first().waitFor({timeout:15000});
  if(touch){const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){await press(panel.getByRole("button",{name:"关闭详情面板"}));await page.locator('.info-panel[data-open="false"]').waitFor();}}
  const held=page.locator('[data-card-instance-id="r254-ui-cast"][data-testid^="tavern-spell-card-"]');
  await press(held);await press(page.getByTestId("cast-selected-tavern-spell"));
  await page.waitForFunction(({key,id,body,atk,hp})=>{const p=JSON.parse(localStorage.getItem(key))?.players[0],b=p.board.find(m=>m.instanceId===body);return !p.hand.some(c=>c.instanceId===id)&&b?.attack===atk&&b?.health===hp;},{key,id:"r254-ui-cast",body:f.body,atk:f.v===N?20:10,hp:10},{timeout:20000});
  await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:15000});
  const actual=await saved(),p=actual.players[0],native=normalizePersistedGameState(clean(f.expected));assert.ok(native);
  assert.deepEqual(actual,clean(native));assert.equal(p.tavernSpellsCast,4);assert.equal(p.frozen,true);
  for(const c of [p.board.find(c=>c.instanceId===f.body),p.hand.find(c=>c.instanceId===f.hand),p.shop.find(c=>c.instanceId===f.shop)])assert.ok(c&&c.whereverAttackBonus===4*(f.v===N?2:1)*(c.golden?2:1)&&c.whereverHealthBonus===4*(c.golden?2:1));
  await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await page.waitForFunction(({key,expected})=>{const canonical=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key),want=canonical(expected);return !!raw&&canonical(JSON.parse(raw))===want&&window.__r254Writes.some(v=>canonical(JSON.parse(v))===want);},{key,expected:clean(normalizePersistedGameState(clean(actual)))},{timeout:20000});
  assert.deepEqual(await saved(),clean(normalizePersistedGameState(clean(actual))));assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");
  const screenshot=await board.screenshot({type:"jpeg",quality:72});console.log("R254_CARD "+JSON.stringify({width:viewport.width,version:f.v,actualTavernCast:true,ordinaryHandId:f.hand,frozenShopId:f.shop,goldenBoardId:f.body,attack:f.v===N?20:10,health:10,shield:true,exactSaveAndReload:true,screenshotSha256:createHash("sha256").update(screenshot).digest("hex"),screenshotBytes:screenshot.length,actualWrites:await page.evaluate(()=>window.__r254Writes.length)}));
  await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
