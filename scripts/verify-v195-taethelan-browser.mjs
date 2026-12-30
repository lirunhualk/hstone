/** True local launcher, current/legacy hero choices and actual due free purchase. */
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {createLobbyGame,gameReducer,getTavernSpellPurchaseQuote} from "../lib/game/engine.ts";
import {getTavernSpellDefinition} from "../lib/game/tavern-spells.ts";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {S15_V194_ROSTER_VERSION as OLD} from "../lib/game/s15-rotation-v194.ts";
import {S15_V195_ROSTER_VERSION as NEW,TAE_THELAN_POWER as POWER} from "../lib/game/s15-rotation-v195.ts";
import {FROSTLAMP_SEASON_ID as F} from "../lib/game/frostlamp-season.ts";
const HERO="hero-taethelan-bloodwatcher",COIN="tavern-spell-tavern-coin";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));
const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
let seed,offered,legacy,chosen,oldChosen;
for(let i=0;i<900;i++){
 const k=(0x226900+Math.imul(i,0x9e3779b1))>>>0,n=createLobbyGame(k,undefined,F,NEW);
 if(k>=103750001&&k<=103772000||n.systemEventId!=="system-event-full-house"||n.pendingInteraction?.kind!=="heroChoice"||!n.pendingInteraction.optionIds.includes(HERO))continue;
 const o=createLobbyGame(k,undefined,F,OLD);assert.deepEqual(n.pendingInteraction.optionIds,o.pendingInteraction.optionIds);
 const select=s=>gameReducer(s,{type:"RESOLVE_INTERACTION",interactionId:s.pendingInteraction.interactionId,optionInstanceId:HERO});
 const a=select(n),b=select(o);if(a.pendingInteraction||b.pendingInteraction)continue;
 if(![n,o,a,b].every(s=>normalizePersistedGameState(structuredClone(s))))continue;
 seed=k;offered=n;legacy=o;chosen=a;oldChosen=b;break;
}
assert.ok(seed&&chosen&&oldChosen&&offered&&legacy);
function replaceOffer(s,n){
 const p=s.players[0];for(const old of [p.spellShop,...p.additionalSpellShop])if(old)s.spellPool[old.definitionId]=(s.spellPool[old.definitionId]??0)+1;
 p.additionalSpellShop=[];assert.ok(s.spellPool[COIN]>0);s.spellPool[COIN]--;
 const d=getTavernSpellDefinition(COIN),card={kind:"tavernSpell",instanceId:"r226-ui-native-"+n,definitionId:COIN,cardId:d.cardId,name:d.name,tier:d.tier,cost:d.cost,description:d.description,spellFamily:"tavern",target:d.target};
 p.spellShop=card;return card;
}
function dueFixture(original,interval){
 let s=structuredClone(original);s.players[0].gold=interval-1;
 for(let n=1;n<interval;n++){
  const card=replaceOffer(s,n);assert.equal(getTavernSpellPurchaseQuote(s,s.players[0].id,card.instanceId).cost,1);
  s=gameReducer(s,{type:"BUY_TAVERN_SPELL",spellInstanceId:card.instanceId});assert.equal(s.players[0].heroPowerCounters.taethelanSpells,n);
 }
 assert.equal(s.players[0].gold,0);const offer=replaceOffer(s,interval);
 assert.deepEqual(getTavernSpellPurchaseQuote(s,s.players[0].id,offer.instanceId),{currency:"gold",cost:0,affordable:true});
 const saved=normalizePersistedGameState(structuredClone(s));assert.ok(saved);
 const bought=gameReducer(saved,{type:"BUY_TAVERN_SPELL",spellInstanceId:offer.instanceId});assert.equal(bought.players[0].heroPowerCounters.taethelanSpells,0);assert.ok(normalizePersistedGameState(structuredClone(bought)));
 return {saved,bought,offer,interval};
}
const fixtures=[{version:NEW,initial:offered,chosen,...dueFixture(chosen,3)},{version:OLD,initial:legacy,chosen:oldChosen,...dueFixture(oldChosen,4)}];
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb existing app");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";
child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
const readSave=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),results=[];
async function press(locator,touch){await locator.waitFor({timeout:30000});await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();}
async function seeded(page,s){await page.addInitScript(({key,s})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(s));},{key,s});await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});}
async function assertProgress(page,progress,interval){
 const expected=progress===interval-1?"下一张酒馆法术免费":`本周期已购买${progress}/${interval}张酒馆法术`;
 await page.waitForFunction(({key,progress,expected})=>JSON.parse(localStorage.getItem(key))?.players[0]?.heroPowerCounters.taethelanSpells===progress&&document.querySelector('[data-testid="human-hero-power"]')?.textContent.includes(expected),{key,progress,expected},{timeout:30000});
 assert.ok((await page.getByTestId("human-hero-power").innerText()).includes(expected));
}
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width===390,options={viewport,reducedMotion:"reduce",hasTouch:touch,isMobile:touch},errors=[];
  for(const f of fixtures){
   const initial=await browser.newContext(options),p=await initial.newPage();p.on("pageerror",e=>errors.push(String(e)));
   if(f.version===NEW){
    const response=await p.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);
    await p.getByText(/S15渐进卡池 v195/).first().waitFor({timeout:30000});
    await p.evaluate(seed=>{const b=document.querySelector('[data-testid="start-game"]');b.addEventListener("click",()=>{const original=Date.now;Date.now=()=>seed;setTimeout(()=>{Date.now=original;},0);},{once:true,capture:true});},seed);
    await press(p.getByTestId("start-game"),touch);await p.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});
    assert.equal((await readSave(p)).seed,seed);assert.equal((await readSave(p)).contentVersion,NEW);
   }else await seeded(p,f.initial);
   const hero=p.locator('.hero-choice-card[data-hero-id="'+HERO+'"]');
   await hero.waitFor({timeout:30000});assert.equal(await p.locator(".hero-choice-card").count(),4);
   await press(hero,touch);await p.getByTestId("hero-choice-dialog").waitFor({state:"hidden",timeout:30000});
   await assertProgress(p,0,f.interval);assert.equal((await readSave(p)).players[0].heroPowerId,POWER);assert.equal((await readSave(p)).players[0].armor,18);
   await initial.close();
   const c=await browser.newContext(options),q=await c.newPage();q.on("pageerror",e=>errors.push(String(e)));await seeded(q,f.saved);
   await assertProgress(q,f.interval-1,f.interval);
   const offer=q.getByTestId("tavern-spell-offer-0");await press(offer,touch);
   const buy=q.getByTestId("buy-selected-tavern-spell");await buy.waitFor({timeout:30000});assert.match(await buy.innerText(),/购买 · 0 金币/);
   await press(buy,touch);await assertProgress(q,0,f.interval);
   const actual=await readSave(q),expected=f.bought;assert.equal(actual.contentVersion,f.version);assert.deepEqual(actual.players[0].heroPowerCounters,expected.players[0].heroPowerCounters);
   assert.equal(actual.players[0].gold,0);assert.equal(actual.players[0].goldSpentThisTurn,expected.players[0].goldSpentThisTurn);assert.deepEqual(actual.players[0].hand.map(x=>x.instanceId),expected.players[0].hand.map(x=>x.instanceId));
   assert.ok(normalizePersistedGameState(actual));await q.reload({waitUntil:"domcontentloaded"});await assertProgress(q,0,f.interval);assert.equal((await readSave(q)).players[0].hand.some(x=>x.instanceId===f.offer.instanceId),true);
   assert.equal(await q.evaluate(()=>location.origin),"http://localhost:3000");await c.close();
   results.push({viewport,touch,version:f.version,interval:f.interval,actualHeroChoice:true,actualDuePurchase:true,actualQuotedCost:0,restoredCounter:0,actualHandAndGold:true});
  }
  assert.deepEqual(errors,[]);console.error("verified",viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,controlledInitializationSeed:seed,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
