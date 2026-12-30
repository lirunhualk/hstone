/** Actual localhost:3000 hand cast, persisted choice and three responsive native branches. */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createGame,gameReducer} from '../lib/game/engine.ts';
import {normalizePersistedGameState} from '../lib/game/save.ts';
import {ACTIVE_GAME_SAVE_KEY as key} from '../lib/game/client-save-storage.ts';
import {GAME_URL,occupiedLoopbackPort} from './start-game.mjs';
import {S15_V188_ROSTER_VERSION as OLD} from '../lib/game/s15-rotation-v188.ts';
import {S15_V189_ROSTER_VERSION as NEW,S15_FOREST_BOUNTY_ID as ID,FOREST_BOUNTY_ALL,forestBountyTargetOption} from '../lib/game/s15-rotation-v189.ts';
import {FROSTLAMP_SEASON_ID as F} from '../lib/game/frostlamp-season.ts';
const root=fileURLToPath(new URL('../',import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),'package.json'));
const {chromium:playwright}=require('playwright-core'),{default:chromium}=await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href);
function fixture(version,branch){
 let s=createGame(1407253,undefined,F,version);s.round=9;s.lobbySystemsEnabled=false;s.systemEventId=null;s.pendingInteraction=null;
 for(const p of s.players){p.heroPowerId=null;p.trinketIds=[];}
 const id=version===NEW?ID:'tavern-spell-time-management';
 function shop(def,n){const p=s.players[0];p.gold=30;p.tavernTier=6;p.shop=[];for(const k of Object.keys(s.pool))s.pool[k]=0;s.pool[def]=n;s=gameReducer(s,{type:'REFRESH_SHOP'});assert.equal(s.players[0].shop.length,n);}
 function buyPlay(def){shop(def,1);s=gameReducer(s,{type:'BUY_MINION',shopIndex:0});const c=s.players[0].hand.find(x=>x.kind==='minion'&&x.definitionId===def);assert.ok(c);s=gameReducer(s,{type:'PLAY_HAND_CARD',cardInstanceId:c.instanceId});}
 for(const def of ['BG24_500','BG35_801','BG24_500','BG35_801'])buyPlay(def);
 const p=s.players[0];p.gold=30;p.tavernTier=5;p.shop=[];p.spellShop=null;p.additionalSpellShop=[];for(const k of Object.keys(s.spellPool))s.spellPool[k]=0;s.spellPool[id]=3;
 s=gameReducer(s,{type:'REFRESH_SHOP'});assert.equal(s.players[0].spellShop.definitionId,id);s=gameReducer(s,{type:'BUY_TAVERN_SPELL',spellInstanceId:s.players[0].spellShop.instanceId});
 shop('BG24_500',3);s.players[0].tavernSpellAttackBonus=2;s.players[0].tavernSpellHealthBonus=1;
 const model=normalizePersistedGameState(structuredClone(s));assert.ok(model);
 const spell=model.players[0].hand.find(c=>c.definitionId===id);assert.ok(spell);
 const pending=gameReducer(model,{type:'CAST_TAVERN_SPELL',cardInstanceId:spell.instanceId});assert.equal(pending.pendingInteraction.kind,'tavernSpellChoice');assert.ok(normalizePersistedGameState(structuredClone(pending)));
 const target=branch==='board'?model.players[0].board[0]:branch==='shop'?model.players[0].shop[1]:null;
 const choice=version===OLD?'timeManagementNow':target?forestBountyTargetOption(target.instanceId):FOREST_BOUNTY_ALL;
 const expected=gameReducer(pending,{type:'RESOLVE_INTERACTION',interactionId:pending.pendingInteraction.interactionId,optionInstanceId:choice});assert.equal(expected.pendingInteraction,null);assert.ok(normalizePersistedGameState(structuredClone(expected)));
 return {model,pending,expected,spell,target,choice};
}
assert.equal(await occupiedLoopbackPort(),null,'Do not disturb existing app');
const child=spawn(process.execPath,['scripts/start-game.mjs','--no-browser'],{cwd:root,stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',d=>{log+=String(d)});child.stderr.on('data',d=>{log+=String(d)});const exited=new Promise(r=>child.once('exit',(code,signal)=>r({code,signal})));
let browser;const results=[];
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 const start=Date.now();while(!log.includes('Game ready at '+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-start>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const [version,branch,viewport,touch] of [[NEW,'board',{width:1368,height:900},false],[NEW,'shop',{width:390,height:844},true],[NEW,'all',{width:1024,height:768},false],[OLD,'all',{width:1024,height:768},false]]){
  const {model,pending,expected,spell,target,choice}=fixture(version,branch),context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const press=async locator=>{await locator.scrollIntoViewIfNeeded();if(touch)await locator.tap();else await locator.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  await page.addInitScript(({key,model})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(model));},{key,model});
  const res=await page.goto(GAME_URL,{waitUntil:'domcontentloaded'});assert.equal(res.status(),200);assert.ok(res.headers()['x-hstone-local-launch']);
  const hand=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="tavern-spell-card-"]');await hand.waitFor({timeout:30000});
  if(version===NEW){assert.match(await hand.getAttribute('aria-label'),/森林秘宝.*触发两次/);await hand.scrollIntoViewIfNeeded();await page.waitForFunction(id=>{const img=document.querySelector('[data-card-instance-id="'+id+'"] .card-art img');return img?.complete&&img.naturalWidth>0&&img.getAttribute('src')?.includes('BG31_886');},spell.instanceId,{timeout:30000});}
  await press(hand);const cast=page.getByTestId('cast-selected-tavern-spell');await cast.waitFor({timeout:15000});await press(cast);
  const dialog=page.getByTestId(version===NEW?'forest-bounty-dialog':'time-management-dialog');await dialog.waitFor({timeout:30000});
  await page.waitForFunction(({key,interactionId})=>JSON.parse(localStorage.getItem(key))?.pendingInteraction?.interactionId===interactionId,{key,interactionId:pending.pendingInteraction.interactionId},{timeout:15000});
  assert.deepEqual((await saved()).pendingInteraction,pending.pendingInteraction);
  await page.reload({waitUntil:'domcontentloaded'});await dialog.waitFor({timeout:30000});assert.deepEqual((await saved()).pendingInteraction,pending.pendingInteraction);
  let control;
  if(version===NEW){
    const optionIds=await dialog.locator('[data-testid^="forest-bounty-target-"]').evaluateAll(xs=>xs.map(x=>x.getAttribute('data-testid').slice('forest-bounty-target-'.length)));
    assert.deepEqual(optionIds,pending.pendingInteraction.optionIds.slice(1).map(id=>id.slice('forestBountyTarget:'.length)));
    assert.equal(await dialog.getByTestId('forest-bounty-all').count(),1);assert.match(await dialog.innerText(),/\+8\/\+7，触发两次/);
    const body=await dialog.locator('.forest-bounty-modal').boundingBox();assert.ok(body&&body.y>=-2&&body.y+body.height<=viewport.height+2&&body.x>=-2&&body.x+body.width<=viewport.width+2);
    control=target?dialog.getByTestId('forest-bounty-target-'+target.instanceId):dialog.getByTestId('forest-bounty-all');
  }else {assert.equal(await page.getByTestId('forest-bounty-dialog').count(),0);control=dialog.getByTestId('time-management-now');}
  await press(control);await dialog.waitFor({state:'hidden',timeout:30000});await page.waitForFunction(({key,id})=>{const s=JSON.parse(localStorage.getItem(key));return s?.pendingInteraction===null&&s?.players[0]?.lastTavernSpellDefinitionId===id},{key,id:spell.definitionId},{timeout:15000});
  const actual=await saved();assert.equal(actual.contentVersion,version);assert.deepEqual(actual.players[0],expected.players[0]);assert.ok(normalizePersistedGameState(structuredClone(actual)));
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('[data-unit-instance-id="'+actual.players[0].board[0].instanceId+'"]').first().waitFor({timeout:30000});assert.deepEqual((await saved()).players[0],actual.players[0]);assert.equal(await page.evaluate(()=>location.origin),'http://localhost:3000');assert.deepEqual(errors,[]);
  results.push({version,branch,viewport,touch,choice,targetCount:pending.pendingInteraction.optionIds.length,actualNativeParity:true,reloadedPending:true,reloadedResult:true,cardArt:version===NEW?'decoded BG31_886':'legacy unchanged',errors});console.error('verified',viewport.width,version,branch);await context.close();
 }
 console.log(JSON.stringify({origin:GAME_URL,results},null,2));
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill('SIGTERM');await exited;}
