import {S15_V253_ROSTER_VERSION} from "../lib/game/s15-rotation-v253.ts";
import {S15_V246_ROSTER_VERSION} from "../lib/game/s15-rotation-v246.ts";
import {S15_V245_ROSTER_VERSION} from "../lib/game/s15-rotation-v245.ts";
import {S15_V244_ROSTER_VERSION} from "../lib/game/s15-rotation-v244.ts";
import {S15_V242_ROSTER_VERSION} from "../lib/game/s15-rotation-v242.ts";
import {S15_V241_ROSTER_VERSION} from "../lib/game/s15-rotation-v241.ts";
import {S15_V240_ROSTER_VERSION} from "../lib/game/s15-rotation-v240.ts";
import {S15_V236_ROSTER_VERSION} from "../lib/game/s15-rotation-v236.ts";
import {S15_V218_ROSTER_VERSION} from "../lib/game/s15-rotation-v218.ts";
import {S15_V217_ROSTER_VERSION} from "../lib/game/s15-rotation-v217.ts";
import {S15_V195_ROSTER_VERSION} from "../lib/game/s15-rotation-v195.ts";
import {S15_V193_ROSTER_VERSION} from "../lib/game/s15-rotation-v193.ts";
import {S15_V194_ROSTER_VERSION} from "../lib/game/s15-rotation-v194.ts";
import {S15_V192_ROSTER_VERSION} from "../lib/game/s15-rotation-v192.ts";
import {S15_V191_ROSTER_VERSION} from "../lib/game/s15-rotation-v191.ts";
import {S15_V190_ROSTER_VERSION} from "../lib/game/s15-rotation-v190.ts";
import {S15_V189_ROSTER_VERSION} from "../lib/game/s15-rotation-v189.ts";
import {S15_V188_ROSTER_VERSION} from "../lib/game/s15-rotation-v188.ts";
import {S15_V187_ROSTER_VERSION} from "../lib/game/s15-rotation-v187.ts";
import {S15_V185_ROSTER_VERSION} from "../lib/game/s15-rotation-v185.ts";
import {S15_V186_ROSTER_VERSION} from "../lib/game/s15-rotation-v186.ts";
import {S15_V184_ROSTER_VERSION} from "../lib/game/s15-rotation-v184.ts";
import {S15_V183_ROSTER_VERSION} from "../lib/game/s15-rotation-v183.ts";
import {S15_V182_ROSTER_VERSION} from "../lib/game/s15-rotation-v182.ts";
import {S15_V181_ROSTER_VERSION} from "../lib/game/s15-rotation-v181.ts";
import {S15_V180_ROSTER_VERSION} from "../lib/game/s15-rotation-v180.ts";
import {S15_V179_ROSTER_VERSION} from "../lib/game/s15-rotation-v179.ts";
import {S15_V178_ROSTER_VERSION} from "../lib/game/s15-rotation-v178.ts";
import {S15_V177_ROSTER_VERSION} from "../lib/game/s15-rotation-v177.ts";
import {S15_V175_ROSTER_VERSION} from "../lib/game/s15-rotation-v175.ts";
import {S15_V176_ROSTER_VERSION} from "../lib/game/s15-rotation-v176.ts";
import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {
  S15_DEITIES,beginDeityCombat,recordDeityCombatDeath,confirmDeitySummon,resolveNZothReturnToSleep,isS15DeityPrint,
  type DeityDeathReceipt,type DeityAwakeningProgress,type S15DeityKey,
} from "../lib/game/aberration-deity-foundation.ts";
import {LIVE_ROSTER_VERSION,minionDefinitionsForSeason} from "../lib/game/content.ts";
import {S15_V173_ROSTER_VERSION} from "../lib/game/s15-rotation-v173.ts";
import {FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID} from "../lib/game/frostlamp-season.ts";
import {aiLateGamePoolIdentity} from "../scripts/benchmark-ai-late-game.ts";

const death=(sequence:number,position=0,extra:Partial<DeityDeathReceipt>={}):DeityDeathReceipt=>({
  sequence,position,ownerId:"player-1",instanceId:"minion-1",cardId:"BG36_113",isAberration:true,...extra,
});
const sacrifice=(p:DeityAwakeningProgress,start:number,count:number)=>Array.from({length:count},(_,i)=>death(start+i,i%7)).reduce(recordDeityCombatDeath,p);
const awaken=(p:DeityAwakeningProgress,id:string)=>{assert.ok(p.request);return confirmDeitySummon(p,{...p.request,instanceId:id});};

test("fixed current source verifies all three deity print links, thresholds, stats, and non-ordinary eligibility",()=>{
  const source=JSON.parse(readFileSync(new URL("../docs/card-pool-research/2026-12-28-aberration-foundation-evidence.json",import.meta.url),"utf8"));
  assert.equal(source.build,260747);
  assert.equal(source.ordinary.length,22);assert.equal(source.tier7.length,1);assert.equal(source.duosOnly.length,2);
  assert.deepEqual([1,2,3,4,5,6].map(t=>source.ordinary.filter((x:{normal:{tier:number}})=>x.normal.tier===t).length),[2,3,4,6,5,2]);
  for(const row of source.deities){
    const d=S15_DEITIES[row.key as S15DeityKey];assert.equal(d.cardId,row.normal.id);assert.equal(d.goldenCardId,row.golden.id);
    assert.equal(d.deathsRequired,row.threshold);assert.equal(d.tier,row.normal.tier);assert.equal(d.tier,row.golden.tier);
    assert.deepEqual([d.normalAttack,d.normalHealth,d.goldenAttack,d.goldenHealth],[row.normal.attack,row.normal.health,row.golden.attack,row.golden.health]);
    assert.equal(row.normal.ordinaryPool,false);assert.equal(row.golden.ordinaryPool,false);
    assert.ok(isS15DeityPrint(row.normal.id)&&isS15DeityPrint(row.golden.id));
  }
  assert.equal(source.tier7[0].normal.tier,7);assert.ok(source.duosOnly.every((x:{normal:{duosOnly:boolean}})=>x.normal.duosOnly));
  assert.ok(!isS15DeityPrint("BG36_113"));
});

test("C'Thun and Y'Shaarj require four actual friendly deaths; duplicates and enemy/non-Aberration deaths never count",()=>{
  for(const deity of ["cthun","yshaarj"] as const)for(const golden of [false,true]){
    let p=beginDeityCombat("player-1",deity,golden);
    const pristine=structuredClone(p);
    p=recordDeityCombatDeath(p,death(1,1,{ownerId:"player-2"}));assert.equal(p.sacrifices,0);
    p=recordDeityCombatDeath(p,death(2,2,{isAberration:false,cardId:"goldrinn"}));assert.equal(p.sacrifices,0);
    p=recordDeityCombatDeath(p,death(3,3,{cardId:"BGFYM_009"}));assert.equal(p.sacrifices,0);
    p=recordDeityCombatDeath(p,death(4,4));assert.equal(p.sacrifices,1);
    assert.equal(recordDeityCombatDeath(p,death(4,4)),p);
    assert.equal(recordDeityCombatDeath(p,death(3,3)),p);
    // Reborn can die with the same physical ID but a fresh native receipt.
    p=recordDeityCombatDeath(p,death(5,2));p=recordDeityCombatDeath(p,death(6,4));
    assert.equal(p.phase,"sleeping");assert.equal(p.sacrifices,3);
    const previous=p;p=recordDeityCombatDeath(p,death(7,5));assert.equal(previous.phase,"sleeping");assert.equal(previous.sacrifices,3);
    assert.deepEqual(p.request,{cycle:0,deathSequence:7,position:5,cardId:golden?S15_DEITIES[deity].goldenCardId:S15_DEITIES[deity].cardId});
    assert.equal(p.phase,"summon-pending");assert.equal(pristine.sacrifices,0);
    p=recordDeityCombatDeath(p,death(8,1));assert.equal(p.request?.position,5);assert.equal(p.sacrifices,4);
  }
});

test("exact native summon acknowledgement required, no implicit insertion or failed-overflow consumption",()=>{
  const sleeping=beginDeityCombat("player-1","cthun"),pending=sacrifice(sleeping,1,4);
  assert.ok(pending.request);assert.equal(pending.active,null);assert.equal(pending.phase,"summon-pending");
  const receipt={...pending.request,instanceId:"deity-live"};
  for(const forged of [{...receipt,cycle:1},{...receipt,position:6},{...receipt,deathSequence:0},{...receipt,instanceId:""},{...receipt,cardId:"BGFYM_009"}]){
    assert.equal(confirmDeitySummon(pending,forged),pending);
  }
  const awake=confirmDeitySummon(pending,receipt);
  assert.equal(awake.phase,"awake");assert.deepEqual(awake.active,{instanceId:"deity-live",cardId:"BGFYM_000"});assert.equal(awake.request,null);
  assert.equal(confirmDeitySummon(awake,receipt),awake);assert.equal(pending.phase,"summon-pending");
  const dead=recordDeityCombatDeath(awake,death(8,3,{instanceId:"deity-live",cardId:"BGFYM_000"}));
  assert.equal(dead.phase,"dead");assert.equal(resolveNZothReturnToSleep(dead,{instanceId:"deity-live",deathSequence:8}),dead);
});

test("normal and golden N'Zoth reawaken repeatedly only after actual return-to-sleep Deathrattle and three new friendly sacrifices",()=>{
  for(const golden of [false,true]){
    let p=beginDeityCombat("player-1","nzoth",golden);
    const expectedPrint=golden?"BGFYM_009_G":"BGFYM_009";
    p=sacrifice(p,1,2);assert.equal(p.phase,"sleeping");
    p=recordDeityCombatDeath(p,death(3,6));assert.equal(p.request?.cardId,expectedPrint);assert.equal(p.request?.position,6);
    p=awaken(p,"n1");assert.equal(p.cycle,0);
    p=recordDeityCombatDeath(p,death(4,0,{instanceId:"other-nzoth",cardId:expectedPrint}));assert.equal(p.phase,"awake");
    p=recordDeityCombatDeath(p,death(5,1,{instanceId:"n1",cardId:expectedPrint}));assert.equal(p.phase,"dead");
    // Suppressed/not-yet-resolved Deathrattle must not restart the counter.
    p=recordDeityCombatDeath(p,death(6,1));assert.equal(p.phase,"dead");
    assert.equal(resolveNZothReturnToSleep(p,{instanceId:"other-nzoth",deathSequence:5}),p);
    assert.equal(resolveNZothReturnToSleep(p,{instanceId:"n1",deathSequence:4}),p);
    p=resolveNZothReturnToSleep(p,{instanceId:"n1",deathSequence:5});assert.equal(p.phase,"sleeping");assert.equal(p.cycle,1);assert.equal(p.sacrifices,0);
    assert.equal(resolveNZothReturnToSleep(p,{instanceId:"n1",deathSequence:5}),p);
    p=recordDeityCombatDeath(p,death(7,2,{cardId:"BGFYM_011_G"}));assert.equal(p.sacrifices,0);
    p=sacrifice(p,8,2);assert.equal(p.phase,"sleeping");
    p=recordDeityCombatDeath(p,death(10,4));assert.deepEqual(p.request,{cycle:1,deathSequence:10,position:4,cardId:expectedPrint});
    p=awaken(p,"n2");p=recordDeityCombatDeath(p,death(11,4,{instanceId:"n2",cardId:expectedPrint}));
    p=resolveNZothReturnToSleep(p,{instanceId:"n2",deathSequence:11});assert.equal(p.cycle,2);
    p=sacrifice(p,12,3);assert.equal(p.phase,"summon-pending");assert.equal(p.request?.cycle,2);
  }
});

test("combat starts reset progress, invalid receipt bounds reject, and v174 does not enable Aberrations and frozen v173 identity remains exact",()=>{
  const p=beginDeityCombat("player-1","nzoth");const pending=sacrifice(p,1,3);
  assert.equal(pending.phase,"summon-pending");assert.deepEqual(beginDeityCombat("player-1","nzoth"),p);
  for(const bad of [death(-1),death(1,-1),death(1,7),death(1,0,{instanceId:""}),death(1.5)])assert.throws(()=>recordDeityCombatDeath(p,bad),/Invalid combat death receipt/);
  const all=JSON.parse(readFileSync(new URL("../docs/card-pool-research/2026-12-28-aberration-foundation-evidence.json",import.meta.url),"utf8"));
  const ids=new Set([...all.ordinary,...all.tier7,...all.duosOnly,...all.deities].flatMap(x=>[x.normal.id,x.golden.id]));
  assert.equal(LIVE_ROSTER_VERSION,S15_V253_ROSTER_VERSION);
  for(const season of [undefined,FROSTLAMP_SEASON_ID,FROSTLAMP_V1_SEASON_ID]){
    assert.ok(!minionDefinitionsForSeason(season,LIVE_ROSTER_VERSION).some(x=>ids.has(x.cardId??x.id)||ids.has(x.id)));
  }
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V175_ROSTER_VERSION).poolHash,"1e38340a4912040beaa8713c62f89807b4814fdb71c562ceef798f1a31d5a560");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V176_ROSTER_VERSION).poolHash,"91063d0ef5f73f116a37205528387ad19ddb8817cd27a8541409ee65e83d6294");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V177_ROSTER_VERSION).poolHash,"0d7835bef7c231e33ea9e4ca2b0972b30bf27fb5308c97771910d23f2fe7e8e6");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V178_ROSTER_VERSION).poolHash,"3f48bb185522e23ceef6959a663d735f09eb1f669567e92c0c712166c91cdf21");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V179_ROSTER_VERSION).poolHash,"bd230bde4034652b3c79f18b561a0403186ef499165c6fc66458839144692458");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V180_ROSTER_VERSION).poolHash,"d57d0151bb52ffac6e13375d499b096ea3908bcfb06e07bb7494f50834eee300");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V181_ROSTER_VERSION).poolHash,"5200fba6b182316e03e39b4f9a5d8a30a0376300b0c4b671ad563614eb60d96a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V182_ROSTER_VERSION).poolHash,"5200fba6b182316e03e39b4f9a5d8a30a0376300b0c4b671ad563614eb60d96a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V183_ROSTER_VERSION).poolHash,"5200fba6b182316e03e39b4f9a5d8a30a0376300b0c4b671ad563614eb60d96a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V184_ROSTER_VERSION).poolHash,"5200fba6b182316e03e39b4f9a5d8a30a0376300b0c4b671ad563614eb60d96a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V185_ROSTER_VERSION).poolHash,"5200fba6b182316e03e39b4f9a5d8a30a0376300b0c4b671ad563614eb60d96a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V186_ROSTER_VERSION).poolHash,"09754e9b3e1b94a3aa03240b48e889600ffce77c8c04cd001aa3ceff1df03bc8");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V187_ROSTER_VERSION).poolHash,"fa4d012d566226c7d3ceb287d61995bac782fc734a69574db0ef69811de0e3bf");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V188_ROSTER_VERSION).poolHash,"fa4d012d566226c7d3ceb287d61995bac782fc734a69574db0ef69811de0e3bf");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V189_ROSTER_VERSION).poolHash,"6784e963eee24258c5476f3e8c5528ae2fdc458802175d49d14d1099717689d8");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V190_ROSTER_VERSION).poolHash,"c1a537071446f21b8c8780b3b2954d821f36702518aac06f766bb1cfba0c9693");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V191_ROSTER_VERSION).poolHash,"3da60a98dbe05c132593cf6125a312fd684e79896ce1257ac1e3b8711d7def82");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V192_ROSTER_VERSION).poolHash,"51fb604ae965b5bdef20414e6ad234675755efaa923f50ad55fc7c480efef1d0");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V193_ROSTER_VERSION).poolHash,"cd135785dbd729e9211b822eb260cb3216665f5203c6590ea3ac9e55a4fcdf5a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V194_ROSTER_VERSION).poolHash,"cd135785dbd729e9211b822eb260cb3216665f5203c6590ea3ac9e55a4fcdf5a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V195_ROSTER_VERSION).poolHash,"cd135785dbd729e9211b822eb260cb3216665f5203c6590ea3ac9e55a4fcdf5a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V217_ROSTER_VERSION).poolHash,"cd135785dbd729e9211b822eb260cb3216665f5203c6590ea3ac9e55a4fcdf5a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V218_ROSTER_VERSION).poolHash,"d967f3555543af65fdea14a78678e968e99662871d47ed36c0d2e690eaa8024a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V236_ROSTER_VERSION).poolHash,"ad4f0567d8c9b627a8b22376deff8110c301aa3afa7f67cbaf273eaddc4f5c5c");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V240_ROSTER_VERSION).poolHash,"ad4f0567d8c9b627a8b22376deff8110c301aa3afa7f67cbaf273eaddc4f5c5c");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V241_ROSTER_VERSION).poolHash,"7fda821de6705f1d374452a4d18c73c32e6314749d942957923e5cf0224d0719");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V242_ROSTER_VERSION).poolHash,"b23313457f68682f9cd82db9543e5bd6cac36fda25066d8e4fd006ffb2e5963a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V244_ROSTER_VERSION).poolHash,"b23313457f68682f9cd82db9543e5bd6cac36fda25066d8e4fd006ffb2e5963a");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V245_ROSTER_VERSION).poolHash,"eb76ac046f3d3647e78e04e613dfedc63091bd767d0422f4e6bb12efcf1acc8f");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V246_ROSTER_VERSION).poolHash,"eb76ac046f3d3647e78e04e613dfedc63091bd767d0422f4e6bb12efcf1acc8f");
  assert.equal(aiLateGamePoolIdentity("frostlamp",LIVE_ROSTER_VERSION).poolHash,"eb76ac046f3d3647e78e04e613dfedc63091bd767d0422f4e6bb12efcf1acc8f");
  assert.equal(aiLateGamePoolIdentity("frostlamp",S15_V173_ROSTER_VERSION).poolHash,"337bddf4017266fb5e7284c0e242cc2b9fa2122dd0b0e0b9561c2d82ecb9c7c9");
});
