import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import {spawn} from "node:child_process";
import {normalizePersistedGameState} from "../lib/game/save.ts";
import {ACTIVE_GAME_SAVE_KEY as key} from "../lib/game/client-save-storage.ts";
import {GAME_URL,occupiedLoopbackPort} from "./start-game.mjs";
import {fixture,versions,clean} from "./r286-evolving-save-fixture.mjs";
const root=fileURLToPath(new URL("../",import.meta.url)),prefix=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;assert.ok(prefix);
const require=createRequire(path.join(path.resolve(prefix),"package.json"));const {chromium:playwright}=require("playwright-core"),{default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const sha=x=>createHash("sha256").update(x).digest("hex");
const restore=s=>{const n=normalizePersistedGameState(clean(s));assert.ok(n);return n;};
const models=versions.flatMap(v=>[false,true].map(g=>fixture(v,g)));
assert.equal(await occupiedLoopbackPort(),null,"Do not disturb an existing local service");
const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});let log="";child.stdout.on("data",d=>log+=String(d));child.stderr.on("data",d=>log+=String(d));const exited=new Promise(r=>child.once("exit",(code,signal)=>r({code,signal})));
let browser;
try{
 browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});const started=Date.now();while(!log.includes("Game ready at "+GAME_URL)){if(child.exitCode!==null||child.signalCode!==null||Date.now()-started>125000)throw Error(log);await new Promise(r=>setTimeout(r,150));}
 for(const viewport of [{width:1368,height:900},{width:1024,height:768},{width:390,height:844}]){
 const touch=viewport.width===390;
 async function open(model){const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:"reduce"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(({key,model})=>{window.__r286SaveWrites=[];const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const r=original.call(this,k,v);if(this===localStorage&&k===key)window.__r286SaveWrites.push(String(v));return r;};if(localStorage.getItem(key)===null)original.call(localStorage,key,JSON.stringify(model));},{key,model});
  const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200);assert.ok(response.headers()["x-hstone-local-launch"]);await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});
  const press=async l=>{await l.waitFor({timeout:30000});await l.scrollIntoViewIfNeeded();if(touch)await l.tap();else await l.click();};
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  async function noRecovery(){assert.equal(await page.evaluate(k=>Object.keys(localStorage).filter(x=>x.startsWith(k+".recovery.")).length,key),0);}
  const exact=async (expected,normalizing=false)=>{const want=normalizing?restore(expected):clean(expected);assert.ok(want);
   await page.waitForFunction(({key,expected})=>{const canon=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort().map(k=>[k,v[k]])):v);const raw=localStorage.getItem(key);return !!raw&&canon(JSON.parse(raw))===canon(expected)&&window.__r286SaveWrites.some(v=>canon(JSON.parse(v))===canon(expected));},{key,expected:want},{timeout:30000});
   assert.deepEqual(await saved(),want);await noRecovery();return want;};
  const reload=async expected=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator('[data-testid="game-shell"][data-loaded="true"]').waitFor({timeout:30000});const n=await exact(expected,true);assert.ok(await page.evaluate(()=>window.__r286SaveWrites.length)>0);const label=page.locator(".brand small"),roundPattern=new RegExp("第\\s*"+n.round+"\\s*回合");assert.match(await label.textContent(),roundPattern);assert.equal(await page.getByTestId("game-shell").getAttribute("data-roster-version"),n.contentVersion);if(viewport.width===1368){assert.ok(await label.isVisible());assert.match(await label.innerText(),roundPattern);}return n;};
  async function ready(){await page.getByTestId("recruit-feedback").waitFor({state:"hidden",timeout:25000});}
  async function closeDetails(){if(!touch)return;const panel=page.locator(".info-panel");if((await panel.getAttribute("data-open"))==="true"){const close=panel.getByRole("button",{name:"关闭详情面板"});await page.waitForFunction(()=>{const e=document.querySelector('.info-panel [aria-label="关闭详情面板"]');if(!e)return false;const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!hit&&e.contains(hit);},null,{timeout:15000});await press(close);await page.locator('.info-panel[data-open="false"]').waitFor();await page.waitForFunction(()=>{const p=document.querySelector('.info-panel[data-open="false"]');return p&&getComputedStyle(p).pointerEvents==="none"&&getComputedStyle(p).opacity==="0";},null,{timeout:15000});}}
  return {context,page,errors,press,saved,noRecovery,exact,reload,ready,closeDetails};
 }

 for(const f of models){
  for(const {tier,spell,model,rawAfter,after,received} of f.sequence.filter(x=>x.tier===2||x.tier===6)){
   const ctx=await open(model),{context,page,press,exact,reload,ready,closeDetails,errors}=ctx;
   await exact(model);await reload(model);
   const held=page.locator('[data-card-instance-id="'+spell.instanceId+'"][data-testid^="spellcraft-card-"]');await held.waitFor({timeout:30000});await press(held);
   const selected=page.getByTestId("cast-selected-spellcraft");await selected.waitFor({timeout:30000});assert.ok(await selected.isEnabled());assert.ok((await page.locator(".info-panel").innerText()).includes(spell.description));
   const beforeShot=sha(await page.screenshot({type:"jpeg",quality:72}));
   await press(selected);await exact(rawAfter);assert.deepEqual(restore(rawAfter),after);await page.getByTestId("skip-spell-cast-presentation").waitFor({state:"hidden",timeout:30000});await ready();await closeDetails();
   const restored=await reload(after);assert.equal(restored.contentVersion,f.v);assert.ok(!restored.players[0].hand.some(c=>c.instanceId===spell.instanceId));for(const c of received)assert.ok(restored.players[0].hand.some(x=>x.instanceId===c.id&&x.definitionId===c.definitionId&&x.tier===tier&&x.poolCopies===1));
   assert.equal(await page.evaluate(()=>location.origin),"http://localhost:3000");assert.deepEqual(errors,[]);console.log("R286_EVOLVING_SAVE "+JSON.stringify({width:viewport.width,v:f.v,golden:f.golden,tier,round:restored.round,received,exactReloads:2,writes:await page.evaluate(()=>window.__r286SaveWrites.length),recoveryKeys:0,beforeShot,afterShot:sha(await page.screenshot({type:"jpeg",quality:72}))}));await context.close();
  }
  const {model,spell}=f.sequence[1],bad=clean(model),badSpell=bad.players[0].hand.find(c=>c.instanceId===spell.instanceId);
  if(f.golden)badSpell.rewardTier=99;else badSpell.description="伪造描述";
  const ctx=await open(bad),raw=JSON.stringify(bad);await ctx.page.waitForFunction(({key,raw})=>localStorage.getItem(key+ ".recovery.0")===raw&&localStorage.getItem(key)===raw,{key,raw},{timeout:30000});assert.equal(await ctx.page.evaluate(()=>window.__r286SaveWrites.length),0);assert.match(await ctx.page.getByTestId("game-shell").getAttribute("data-roster-version"),/v52$/);assert.match(await ctx.page.locator(".brand small").textContent(),/第\s*1\s*回合/);assert.deepEqual(ctx.errors,[]);console.log("R286_EVOLVING_REJECT "+JSON.stringify({width:viewport.width,v:f.v,golden:f.golden,wrong:f.golden?"tier99":"description",activeWrites:0,rawSha:sha(raw),recoverySha:sha(raw)}));await ctx.context.close();
 }
 }
}finally{if(browser)await browser.close();if(child.exitCode===null&&child.signalCode===null)child.kill("SIGTERM");await exited;}
