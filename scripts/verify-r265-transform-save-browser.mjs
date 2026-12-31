/** R265 real temporary Invocation transformation and strict full-state reload. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createGame,gameReducer,getLegalTavernSpellTargetIds,getLegalSpellcraftTargetIds} from "../lib/game/engine.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V225_ROSTER_VERSION as N} from "../lib/game/s15-rotation-v225.ts";
import {S15_V224_ROSTER_VERSION as O} from "../lib/game/s15-rotation-v224.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const clean=x=>JSON.parse(JSON.stringify(x));


function fixture(v,route){
 let s=createGame(117,undefined,F,v);s.round=8;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.heroPowerCounters={};p.trinketIds=[];p.trinketCounters={};p.board=[];p.hand=[];p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.freeRefreshes=0;p.gold=0;p.health=35;p.armor=0;}
 const human=()=>s.players[0];human().tavernTier=6;human().gold=30;
 for(const k of Object.keys(s.pool))s.pool[k]=k==="BG35_881"?1:0;
 s=gameReducer(s,{type:"REFRESH_SHOP"});assert.equal(human().shop[0].definitionId,"BG35_881");s=gameReducer(s,{type:"BUY_MINION",shopIndex:0});let source=human().hand.find(c=>c.definitionId==="BG35_881");s=gameReducer(s,{type:"PLAY_HAND_CARD",cardInstanceId:source.instanceId});
 function buy(id,tier){human().shop=[];human().spellShop=null;human().additionalSpellShop=[];human().gold=10;human().tavernTier=tier;for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool[id]=3;s=gameReducer(s,{type:"REFRESH_SHOP"});const offer=human().spellShop;assert.equal(offer.definitionId,id);s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});return offer.instanceId;}
 const invocation=buy("s15-BG37_892",3);s=gameReducer(s,{type:"CAST_TAVERN_SPELL",cardInstanceId:invocation,targetInstanceId:source.instanceId});assert.equal(human().board[0].temporaryReborn,true);
 let cardId;
 if(route==="mutation")cardId=buy("tavern-spell-careful-mutation",3);else {const trinket="lesser-trinket-bg30-magicitem-416";human().gold=10;s.pendingInteraction={kind:"trinketChoice",interactionId:"r265-token",playerId:human().id,sourceInstanceId:"r265-offer",trinketTier:"lesser",optionIds:[trinket]};s=gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:"r265-token",optionInstanceId:trinket});cardId=human().hand.find(c=>c.kind==="spellcraft"&&c.cardId==="BG30_MagicItem_416t").instanceId;}
 for(const k of Object.keys(s.pool))s.pool[k]=(route==="mutation"?["s15-BG37_022"]:["s15-BG37_022","s15-BG37_006","BG34_858"]).includes(k)?1:0;
 const model=normalizePersistedGameState(clean(s));assert.ok(model);return {model,v,route,cardId,bodyId:source.instanceId};
}
const models=[N,O].flatMap(v=>[fixture(v,"mutation"),fixture(v,"discover")]);
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb a different running service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}])for(const f of models){
  const touch=viewport.width===390,context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r265Writes=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r265Writes.push(String(v));return r;};if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model:f.model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const exact=async (expected,normalizing=false)=>{const want=normalizing?clean(normalizePersistedGameState(clean(expected))):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r265Writes.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);return want;
  };
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r265Writes.length)>0);};
  await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});await exact(f.model);await reload(f.model);
  const native=normalizePersistedGameState(clean(f.model)),human=native.players[0],target=human.board.find(c=>c.instanceId===f.bodyId),spell=human.hand.find(c=>c.instanceId===f.cardId);assert.ok(target.temporaryReborn&&target.reborn);
  const mutation=f.route==="mutation",legal=(mutation?getLegalTavernSpellTargetIds:getLegalSpellcraftTargetIds)(native,human.id,spell);assert.ok(legal.includes(target.instanceId));
  let cast=gameReducer(native,{type:mutation?"CAST_TAVERN_SPELL":"CAST_SPELLCRAFT",cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId});assert.notEqual(cast,native);
  const hand=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="'+(mutation?'tavern-spell':'spellcraft')+'-card-"]'),body=page.locator('[data-unit-instance-id="'+target.instanceId+'"]').first();await hand.waitFor({timeout:30000});await body.waitFor({timeout:30000});
  const spellShot=await hand.screenshot({type:"jpeg",quality:72});await press(hand);
  if(touch){const controls=page.getByTestId(mutation?"compact-tavern-spell-target":"compact-hand-card-target");await controls.first().waitFor({timeout:20000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),[...legal].sort());await press(controls.and(page.locator('[data-target-instance-id="'+target.instanceId+'"]')));}else await press(body);
  await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:20000});await exact(cast);
  if(!mutation){assert.equal(cast.pendingInteraction.kind,"discover");const dialog=page.getByTestId("discover-dialog"),idx=cast.pendingInteraction.options.findIndex(c=>c.definitionId==="s15-BG37_022");assert.ok(idx>=0);await dialog.waitFor({timeout:30000});const option=dialog.getByTestId("discover-option-"+idx);await option.waitFor({timeout:30000});assert.ok((await option.innerText()).includes("鳄鱼人园丁"));const resolved=gameReducer(cast,{type:"RESOLVE_INTERACTION",interactionId:cast.pendingInteraction.interactionId,optionInstanceId:cast.pendingInteraction.options[idx].instanceId});await press(option);await page.getByTestId("skip-discover-choice-presentation").waitFor({state:"hidden",timeout:20000});await exact(resolved);cast=resolved;}
  const transformed=cast.players[0].board.find(c=>c.instanceId===target.instanceId);assert.equal(transformed.definitionId,"s15-BG37_022");assert.equal(transformed.reborn,false);assert.notEqual(transformed.temporaryReborn,true);assert.ok(normalizePersistedGameState(clean(cast)));assert.equal(cast.pool.BG35_881,1);if(mutation)assert.deepEqual([transformed.attack,transformed.health],[target.attack,target.health]);
  await reload(cast);await body.waitFor({timeout:30000});await page.waitForFunction(id=>{const img=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.src.includes("BG37_022");},target.instanceId,{timeout:30000});const resultShot=await body.screenshot({type:"jpeg",quality:72});assert.match(await body.innerText(),/鳄鱼人园丁/);assert.match(await body.innerText(),new RegExp("ATK\\s*"+transformed.attack));assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);
  console.log("R265_TRANSFORM "+JSON.stringify({width:viewport.width,version:f.v,route:f.route,actualTargetedCast:true,actualDiscover:!mutation,exactWholeStateReloads:2,instanceId:target.instanceId,temporaryRebornBefore:target.temporaryReborn,rebornAfter:transformed.reborn,attack:transformed.attack,health:transformed.health,spellSha:createHash("sha256").update(spellShot).digest("hex"),resultSha:createHash("sha256").update(resultShot).digest("hex"),actualWrites:await page.evaluate(()=>window.__r265Writes.length)}));await context.close();
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
