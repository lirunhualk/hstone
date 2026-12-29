/** Isolated Linux headless integration. External browser test packages only:
 * HSTONE_BROWSER_TEST_MODULE_ROOT=/path/to/disposable/npm-prefix
 * node --experimental-strip-types scripts/verify-local-launcher-browser.mjs
 * Refuses to run if the real localhost:3000 is occupied. Does not access the
 * user's browser profile, and never changes the original game address. */
import {createRequire} from "node:module";
import {fileURLToPath,pathToFileURL} from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
import http from "node:http";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {createHash} from "node:crypto";
const root=fileURLToPath(new URL("../",import.meta.url));
const moduleRoot=process.env.HSTONE_BROWSER_TEST_MODULE_ROOT;
assert.ok(moduleRoot,"Provide a disposable npm prefix with playwright-core and @sparticuz/chromium");
const require=createRequire(path.join(path.resolve(moduleRoot),"package.json"));
const {chromium:playwright}=require("playwright-core");
const {default:chromium}=await import(pathToFileURL(require.resolve("@sparticuz/chromium")).href);
const repoModule=(p)=>import(pathToFileURL(path.join(root,p)).href);
const {createGame,gameReducer}=await repoModule("lib/game/engine.ts");
const {FROSTLAMP_SEASON_ID,FROSTLAMP_V174_GUIDE_ID,FROSTLAMP_V174_NAVIGATOR_ID}=await repoModule("lib/game/frostlamp-season.ts");
const {S15_V174_ROSTER_VERSION}=await repoModule("lib/game/s15-rotation-v174.ts");
const {S15_V173_ROSTER_VERSION}=await repoModule("lib/game/s15-rotation-v173.ts");
const {normalizePersistedGameState}=await repoModule("lib/game/save.ts");
const {ACTIVE_GAME_SAVE_KEY:key}=await repoModule("lib/game/client-save-storage.ts");
const {GAME_URL,portOccupied,occupiedLoopbackPort}=await repoModule("scripts/start-game.mjs");
const sha=s=>createHash("sha256").update(s).digest("hex");
const fixtures=[];
for(const [version,viewport,guide,navigator] of [
 [S15_V174_ROSTER_VERSION,{width:1368,height:900},FROSTLAMP_V174_GUIDE_ID,FROSTLAMP_V174_NAVIGATOR_ID],
 [S15_V173_ROSTER_VERSION,{width:1024,height:768},"frostlamp-lantern-guide","frostlamp-night-navigator"],
]){
 let state=createGame(0x17456,undefined,FROSTLAMP_SEASON_ID,version);
 state.round=10;state.systemEventId=null;state.lobbySystemsEnabled=false;
 for(const p of state.players){p.heroPowerId=null;p.trinketIds=[];}
 for(const definitionId of [guide,navigator,"frostlamp-lodge-warden"]){
   const p=state.players[0];p.shop=[];p.gold=30;p.tavernTier=6;
   for(const k of Object.keys(state.pool))state.pool[k]=0;
   state.pool[definitionId]=1;
   state=gameReducer(state,{type:"REFRESH_SHOP"});
   assert.equal(state.players[0].shop[0]?.definitionId,definitionId);
   state=gameReducer(state,{type:"BUY_MINION",shopIndex:0});
   const c=state.players[0].hand.find(c=>c.definitionId===definitionId);
   state=gameReducer(state,{type:"PLAY_HAND_CARD",cardInstanceId:c.instanceId});
 }
 assert.ok(normalizePersistedGameState(structuredClone(state)));
 fixtures.push({version,viewport,state,guide:state.players[0].board[0].instanceId,navigator:state.players[0].board[1].instanceId});
}
function launcher() {
 const child=spawn(process.execPath,["scripts/start-game.mjs","--no-browser"],{cwd:root,stdio:["ignore","pipe","pipe"]});
 let log="";
 child.stdout.on("data",d=>{log+=String(d);});child.stderr.on("data",d=>{log+=String(d);});
 const exited=new Promise(resolve=>child.once("exit",(code,signal)=>resolve({code,signal})));
 return {child,exited,log:()=>log};
}
async function waitReady(task){
 const start=Date.now();
 while(Date.now()-start<125000){
   if(task.log().includes("Game ready at "+GAME_URL))return Date.now()-start;
   if(task.child.exitCode!==null||task.child.signalCode!==null)throw Error("launcher exited: "+task.log());
   await new Promise(r=>setTimeout(r,150));
 }
 throw Error("timed out: "+task.log());
}
assert.equal(await occupiedLoopbackPort(),null,"Port 3000 in use; do not disturb a running game");
const browser=await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
const result={origin:GAME_URL,entry:"actual local Vinext launcher --no-browser",seededPriorToColdStart:true,fixtures:[]};
let dummy,game;
try{
 dummy=http.createServer((_req,res)=>{res.writeHead(200,{"content-type":"text/html"});res.end("<html><body>unrelated service</body></html>");});
 dummy.listen(3000,"127.0.0.1");await once(dummy,"listening");
 for(const f of fixtures){
   const context=await browser.newContext({viewport:f.viewport});
   const page=await context.newPage();
   await page.goto(GAME_URL,{waitUntil:"domcontentloaded"});
   const info=await page.evaluate(({key,state})=>{localStorage.setItem(key,JSON.stringify(state));return {origin:location.origin,bytes:localStorage.getItem(key)};},{key,state:f.state});
   assert.equal(info.origin,"http://localhost:3000");
   f.rawHash=sha(info.bytes);f.context=context;f.page=page;
 }
 const occupied=launcher();const rejected=await occupied.exited;
 assert.equal(rejected.code,1);assert.ok(occupied.log().includes("Port 3000 is already occupied"));
 assert.ok(!occupied.log().includes("Game ready at"));assert.equal(await portOccupied("127.0.0.1"),true);
 result.occupiedOther200={exitCode:rejected.code,stillRunning:true,ready:false};
 dummy.closeAllConnections();await new Promise(r=>dummy.close(r));dummy=null;
 assert.equal(await portOccupied("127.0.0.1"),false);
 game=launcher();result.readyMilliseconds=await waitReady(game);
 for(const f of fixtures){
   const page=f.page,errors=[];page.on("pageerror",e=>errors.push(String(e)));
   const response=await page.goto(GAME_URL,{waitUntil:"domcontentloaded",timeout:30000});
   assert.equal(response.status(),200);
   assert.ok(response.headers()["x-hstone-local-launch"]);
   assert.equal(await page.locator('body[data-hstone-app="battlegrounds-solo-local"]').count(),1);
   await page.getByText("提灯引路人",{exact:true}).first().waitFor({timeout:25000});
   const guide=page.locator('[data-card-instance-id="'+f.guide+'"]');
   const guideHandle=await guide.count()?guide.first():page.getByText("提灯引路人",{exact:true}).first();
   await guideHandle.click();
   await page.getByText(new RegExp(f.version.endsWith("v174")?"其他中立随从各获得":"攻击力低于本随从")).first().waitFor({timeout:10000});
   const nav=page.locator('[data-card-instance-id="'+f.navigator+'"]');
   const navHandle=await nav.count()?nav.first():page.getByText("长夜领航官",{exact:true}).first();
   await navHandle.click();
   await page.getByText(new RegExp(f.version.endsWith("v174")?"使你的中立随从获得\\+4/\\+4":"使你的随从获得\\+1/\\+1")).first().waitFor({timeout:10000});
   const saved=await page.evaluate(key=>({origin:location.origin,raw:localStorage.getItem(key)}),key);
   assert.equal(saved.origin,"http://localhost:3000");
   const restored=JSON.parse(saved.raw);
   assert.equal(restored.contentVersion,f.version);
   assert.equal(restored.players[0].board[0].instanceId,f.guide);
   assert.equal(restored.players[0].board[1].instanceId,f.navigator);
   assert.equal(restored.round,10);
   const expected=normalizePersistedGameState(structuredClone(f.state));
   const actual=normalizePersistedGameState(structuredClone(restored));
   assert.ok(expected&&actual);
   const differences=[];
   const compare=(a,b,path="")=>{
     if(a===b)return;
     if(a===null||b===null||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b)){differences.push(path);return;}
     for(const name of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[name],b[name],path+"."+name);
   };
   compare(expected,actual);
   assert.deepEqual(differences,[], "normalized saved gameplay state differs");
   await page.waitForFunction(()=>[...document.images].filter(i=>i.src.includes("frostlamp-lantern-guide.webp")||i.src.includes("frostlamp-night-navigator.webp")).length>=2&&[...document.images].filter(i=>i.src.includes("frostlamp-lantern-guide.webp")||i.src.includes("frostlamp-night-navigator.webp")).every(i=>i.complete&&i.naturalWidth>0));
   assert.deepEqual(errors,[]);
   result.fixtures.push({version:f.version,viewport:f.viewport,origin:saved.origin,round:10,cardIdsPreserved:true,normalizedStateIdentical:true,description:true,art:true,seedBeforeServer:true,rawUnchanged:sha(saved.raw)===f.rawHash,errors});
 }
 const second=launcher();const denied=await second.exited;
 assert.equal(denied.code,1);assert.ok(second.log().includes("Port 3000 is already occupied"));assert.equal(await portOccupied("127.0.0.1"),true);
 result.secondLaunch={exitCode:denied.code,originalStillListening:true,noAlternative:true};
 game.child.kill("SIGINT");const stopped=await game.exited;
 assert.equal(stopped.code,0);
 assert.equal(await portOccupied("127.0.0.1"),false);
 result.ctrlC={exitCode:stopped.code,portReleased:true};
 game=null;
 console.log(JSON.stringify(result,null,2));
}finally{
 if(dummy){dummy.closeAllConnections();dummy.close();}
 if(game){console.error(game.log());game.child.kill("SIGTERM");await game.exited;}
 await browser.close();
}
