/** Actual localhost UI target, art, native RNG settlement and same-origin save reload. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createGame,gameReducer,getLegalTavernSpellTargetIds,gameTransitionWithTumultuousDiagnostics} from '../lib/game/engine.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {ACTIVE_GAME_SAVE_KEY as key} from '../lib/game/client-save-storage.ts';
import {GAME_URL,occupiedLoopbackPort} from './start-game.mjs';
import {S15_V189_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v189.ts';
import {S15_V190_ROSTER_VERSION as NEW,S15_TUMULTUOUS_GROWTH_ID as ID} from '../lib/game/s15-rotation-v190.ts';
import {S15_V180_GEM_CONFISCATION_ID as OLD_ID} from '../lib/game/s15-rotation-v180.ts';
import {FROSTLAMP_SEASON_ID as F} from '../lib/game/frostlamp-season.ts';
const root=fileURLToPath(new URL('../',import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),'package.json'));
const {chromium:playwright}=require('playwright-core'),{default:chromium}=await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href);
function fixture(version,zone){
 let s=createGame(version===NEW?1407253:294916,undefined,F,version);s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}
 const id=version===NEW?ID:OLD_ID;
 function shop(def,n){const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[def]=n;s=gameReducer(s,{type:'REFRESH_SHOP'});assert.equal(s.players[0].shop.length,n);}
 function buyPlay(def){shop(def,1);s=gameReducer(s,{type:'BUY_MINION',shopIndex:0});const c=s.players[0].hand.find(x=>x.kind==='minion'&&x.definitionId===def);assert.ok(c);s=gameReducer(s,{type:'PLAY_HAND_CARD',cardInstanceId:c.instanceId});}
 for(const def of ['BG24_500','BG35_801'])buyPlay(def);
 const p=s.players[0];p.gold=30;p.tavernTier=4;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool[id]=3;
 s=gameReducer(s,{type:'REFRESH_SHOP'});assert.equal(s.players[0].spellShop.definitionId,id);s=gameReducer(s,{type:'BUY_TAVERN_SPELL',spellInstanceId:s.players[0].spellShop.instanceId});
 shop('BG24_500',2);
 const spell=s.players[0].hand.find(c=>c.definitionId===id),target=s.players[0][zone][0];assert.ok(spell&&target);
 const legal=getLegalTavernSpellTargetIds(s,s.players[0].id,spell);assert.ok(legal.includes(target.instanceId));
 const action={type:'CAST_TAVERN_SPELL',cardInstanceId:spell.instanceId,targetInstanceId:target.instanceId};
 // Controlled fixed RNG states, not natural evaluation. Choose the first of
 // a frozen finite fixture schedule which exercises a visible targeted child
 // without removing the clicked entity (other cases are tested natively).
 for(let i=1;i<=96;i++){
  const model=normalizePersistedGameState(structuredClone(s));assert.ok(model);model.rngState=Math.imul(i,0x9e3779b1)>>>0;
  const rows=[],result=gameTransitionWithTumultuousDiagnostics(model,action,r=>rows.push(r));assert.ok(result.accepted);
  const expected=result.state,draws=rows.filter(r=>r.kind==='draw');assert.deepEqual(expected,gameReducer(model,action));
  if(version===NEW&&(draws.length!==2||!draws.some(d=>d.actualTargets.includes(target.instanceId))||!expected.players[0][zone].some(c=>c.instanceId===target.instanceId)))continue;
  assert.equal(expected.pendingInteraction,null);assert.ok(normalizePersistedGameState(structuredClone(expected)));
  return {model,expected,spell,targetId:target.instanceId,legal,draws};
 }
 throw Error('no qualifying controlled fixture');
}
assert.equal(await occupiedLoopbackPort(),null,'Do not disturb existing app');
const child=spawn(process.execPath,['scripts/start-game.mjs','--no-browser'],{cwd:root,stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',d=>{log+=String(d)});child.stderr.on('data',d=>{log+=String(d)});const exited=new Promise(r=>child.once('exit',(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes('Game ready at '+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const [version,zone,viewport,touch] of [[NEW,'board',{width:1368,height:900},false],[NEW,'shop',{width:390,height:844},true],[NEW,'board',{width:1024,height:768},false],[OLD,'board',{width:1024,height:768},false]]){
  const {model,expected,spell,targetId,legal,draws}=fixture(version,zone),context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const press=async locator=>{await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
  const res=await page.goto(GAME_URL,{waitUntil:'domcontentloaded'});assert.equal(res.status(),200);assert.ok(res.headers()['x-hstone-local-launch']);
  const hand=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="tavern-spell-card-"]'),target=page.locator('[data-unit-instance-id="'+targetId+'"]').first();
  await hand.waitFor({timeout:30000});
  if(version===NEW){assert.match(await hand.getAttribute('aria-label'),/剧烈生长.*随机施放2个酒馆法术/);await hand.scrollIntoViewIfNeeded();await page.waitForFunction(id=>{const img=document.querySelector('[data-card-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.getAttribute('src')?.includes('BG37_901');},spell.instanceId,{timeout:30000});}
  else assert.match(await hand.getAttribute('aria-label'),/使用3张鲜血宝石/);
  await press(hand);await target.waitFor({timeout:15000});assert.equal(await target.getAttribute('data-tavern-spell-target'),'true');
  if(touch){const controls=page.getByTestId('compact-tavern-spell-target');await controls.first().waitFor({timeout:10000});assert.deepEqual((await controls.evaluateAll(els=>els.map(e=>e.dataset.targetInstanceId))).sort(),[...legal].sort());await press(controls.and(page.locator('[data-target-instance-id="'+targetId+'"]')));}
  else await press(target);
  await page.waitForFunction(({key,id})=>!JSON.parse(localStorage.getItem(key)).players[0].hand.some(c=>c.instanceId===id),{key,id:spell.instanceId},{timeout:15000});
  await page.getByTestId('skip-spell-cast-presentation').waitFor({state:'hidden',timeout:15000});
  const actual=await saved();assert.equal(actual.contentVersion,version);assert.deepEqual(actual.players[0],expected.players[0]);assert.equal(actual.rngState,expected.rngState);assert.ok(normalizePersistedGameState(structuredClone(actual)));
  await page.reload({waitUntil:'domcontentloaded'});await target.waitFor({timeout:30000});assert.deepEqual((await saved()).players[0],actual.players[0]);assert.equal(await page.evaluate(()=>location.origin),'http://localhost:3000');assert.deepEqual(errors,[]);
  results.push({version,zone,viewport,touch,draws:draws.map(d=>({definitionId:d.definitionId,finishedCasts:d.finishedCasts,preferred:d.actualTargets.includes(targetId)})),actualNativeParity:true,reload:true,cardArt:version===NEW?'decoded BG37_901':'legacy unchanged',errors});console.error('verified',viewport.width,version,zone);await context.close();
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');await exited;}
