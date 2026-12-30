/** Actual old owned/frozen Pirate save and live retained Bounty purchase/play. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createGame,gameReducer} from '../lib/game/engine.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {ACTIVE_GAME_SAVE_KEY as key} from '../lib/game/client-save-storage.ts';
import {GAME_URL,occupiedLoopbackPort} from './start-game.mjs';
import {S15_V191_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v191.ts';
import {S15_V192_ROSTER_VERSION as NEW,S15_V192_RETIRED_MINION_IDS as retired} from '../lib/game/s15-rotation-v192.ts';
import {FROSTLAMP_SEASON_ID as F} from '../lib/game/frostlamp-season.ts';
const root=fileURLToPath(new URL('../',import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),'package.json'));
const {chromium:playwright}=require('playwright-core'),{default:chromium}=await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href);
function fixture(version){
 let s=createGame(1407253,undefined,F,version);assert.ok(s.activeTribes.includes('pirate'));s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}
 function shop(id,n){const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];p.frozen=false;for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[id]=n;s=gameReducer(s,{type:'REFRESH_SHOP'});assert.equal(s.players[0].shop.length,n);}
 if(version===OLD){shop('BGS_049',3);for(let i=0;i<3;i++)s=gameReducer(s,{type:'BUY_MINION',shopIndex:0});const card=s.players[0].hand.find(c=>c.definitionId==='BGS_049');assert.ok(card?.golden);s=gameReducer(s,{type:'PLAY_HAND_CARD',cardInstanceId:card.instanceId});shop('BG35_702',1);s=gameReducer(s,{type:'TOGGLE_FREEZE'});s.players[0].gold=10;const model=normalizePersistedGameState(structuredClone(s));assert.ok(model);return {model,source:model.players[0].board[0],offer:model.players[0].shop[0]};}
 shop('BG33_821',1);const model=normalizePersistedGameState(structuredClone(s));assert.ok(model);const bought=gameReducer(model,{type:'BUY_MINION',shopIndex:0}),card=bought.players[0].hand.find(c=>c.definitionId==='BG33_821');assert.ok(card);const expected=gameReducer(bought,{type:'PLAY_HAND_CARD',cardInstanceId:card.instanceId});assert.ok(expected.players[0].hand.some(c=>c.definitionId.endsWith('-bounty')));assert.ok(normalizePersistedGameState(structuredClone(expected)));return {model,bought,card,expected};
}
const old=fixture(OLD),current=fixture(NEW);assert.equal(await occupiedLoopbackPort(),null,'Do not disturb existing app');
const child=spawn(process.execPath,['scripts/start-game.mjs','--no-browser'],{cwd:root,stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',d=>{log+=String(d)});child.stderr.on('data',d=>{log+=String(d)});const exited=new Promise(r=>child.once('exit',(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const start=Date.now();while(!log.includes('Game ready at '+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
  const touch=viewport.width<500;
  async function open(model){const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));if(model)await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});const response=await page.goto(GAME_URL,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);assert.ok(response.headers()['x-hstone-local-launch']);return {context,page,errors,press:async l=>{if(touch)await l.tap();else await l.click();},saved:()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)};}
  const legacy=await open(old.model),oldCard=legacy.page.locator('[data-unit-instance-id="'+old.source.instanceId+'"][data-testid^="friendly-unit-"]');await oldCard.waitFor({timeout:30000});assert.match(await oldCard.innerText(),/白赚赌徒/);await legacy.press(oldCard);
  const oldSaved=await legacy.saved();assert.equal(oldSaved.contentVersion,OLD);assert.ok(oldSaved.players[0].board.some(c=>c.instanceId===old.source.instanceId&&c.golden&&c.poolCopies===3));assert.ok(oldSaved.players[0].shop.some(c=>c.instanceId===old.offer.instanceId&&c.definitionId==='BG35_702'));assert.ok(oldSaved.players[0].frozen);
  await legacy.page.reload({waitUntil:'domcontentloaded'});await oldCard.waitFor({timeout:30000});assert.deepEqual((await legacy.saved()).players[0],oldSaved.players[0]);assert.deepEqual(legacy.errors,[]);await legacy.context.close();
  const fresh=await open(current.model),shop=fresh.page.locator('[data-unit-instance-id="'+current.model.players[0].shop[0].instanceId+'"][data-testid^="shop-card-"]');await shop.waitFor({timeout:30000});assert.match(await shop.innerText(),/船难海贼/);await fresh.press(shop);await fresh.press(fresh.page.getByTestId('buy-selected'));
  await fresh.page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.hand.some(c=>c.instanceId===id),{key,id:current.card.instanceId},{timeout:15000});assert.deepEqual((await fresh.saved()).players[0],current.bought.players[0]);
  const held=fresh.page.locator('[data-unit-instance-id="'+current.card.instanceId+'"][data-testid^="hand-card-"]');await held.waitFor({timeout:15000});await fresh.page.waitForFunction(id=>{const img=document.querySelector('[data-unit-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&/BG33_821/.test(img.src);},current.card.instanceId,{timeout:30000});await fresh.press(held);await fresh.press(fresh.page.getByTestId('play-selected'));
  await fresh.page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key))?.players[0]?.board.some(c=>c.instanceId===id),{key,id:current.card.instanceId},{timeout:15000});const actual=await fresh.saved();assert.equal(actual.contentVersion,NEW);assert.deepEqual(actual.players[0],current.expected.players[0]);assert.ok(retired.every(id=>!Object.hasOwn(actual.pool,id)));assert.ok(normalizePersistedGameState(actual));
  await fresh.page.reload({waitUntil:'domcontentloaded'});await fresh.page.locator('[data-unit-instance-id="'+current.card.instanceId+'"][data-testid^="friendly-unit-"]').waitFor({timeout:30000});assert.deepEqual((await fresh.saved()).players[0],actual.players[0]);assert.equal(await fresh.page.evaluate(()=>location.origin),'http://localhost:3000');assert.deepEqual(fresh.errors,[]);await fresh.context.close();
  if(viewport.width===1368){const start=await open();await start.page.getByText(/S15渐进卡池 v192/).first().waitFor({timeout:30000});await start.press(start.page.getByTestId('start-game'));await start.page.waitForFunction(k=>localStorage.getItem(k)!==null,key,{timeout:15000});const save=await start.saved();assert.equal(save.contentVersion,NEW);assert.ok(retired.every(id=>!Object.hasOwn(save.pool,id)));assert.ok(normalizePersistedGameState(save));assert.deepEqual(start.errors,[]);await start.context.close();}
  results.push({viewport,oldGoldenAndFrozenRestored:true,newRetainedPiratePurchasePlayAndBountyNativeParity:true,reload:true,errors:[...legacy.errors,...fresh.errors]});console.error('verified',viewport.width);
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();child.kill('SIGTERM');await Promise.race([exited,new Promise(r=>setTimeout(r,10000))]);}
