/** Frozen natural full-board replacement audit. No policy intervention. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow,type AiSquirkyShopWindow} from "../lib/game/engine.ts";
import {S15_V157_ROSTER_VERSION,S15_SQUIRKY_ID} from "../lib/game/s15-rotation-v157.ts";
import {AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
const P={startSeed:102940001,seeds:64,maxPhases:80,lateRound:9,lateTier:4,minHealthArmor:15,minMissedSeatRounds:12,minProfiles:4,version:S15_V157_ROSTER_VERSION} as const;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
const files=["lib/game/engine.ts","scripts/diagnose-ai-squirky-full-board.ts","lib/game/s15-rotation-v157.ts"];
const sources=()=>Object.fromEntries(files.map(p=>[p,sha(readFileSync(p))]));
type Row=Pick<AiRecruitFlowRow,"round"|"seat"|"profile"|"purchases"|"sales"|"activations"|"squirkyCasts"|"squirkyShopWindows">&{endBoardIds:string[]};
type Game={seed:number;complete:boolean;phases:number;parity:number;murloc:boolean;formalTurns:number;lateTurns:number;trajectorySha256:string;rows:Row[]};
type Pair={seed:number;seat:string;profile:string;round:number;sourceId:string;spellId:string;strict:boolean;sourceBought:boolean;spellBought:boolean;sourceFirst:boolean;sourceRetained:boolean;activated:boolean;cast:boolean;bestSoldId:string|null;bestGain:number|null;growthLoss:number|null;rawStatLoss:number|null;nativeCertified:boolean;actualBestSold:boolean;fullBoard:boolean;jointGold:boolean;simpleTarget:boolean;safeReplacement:boolean};
function pairScreen(w:AiSquirkyShopWindow,s:AiSquirkyShopWindow["sources"][number],t:AiSquirkyShopWindow["spells"][number],round:number){
  const f=s.fullBoard,best=f?.options.reduce<(typeof f.options)[number]|undefined>((best,o)=>!best||o.gain>best.gain?o:best,undefined);
  const fullBoard=round>=P.lateRound&&w.tier>=P.lateTier&&w.boardSize===7;
  const jointGold=fullBoard&&s.canBuy&&s.currency==="gold"&&s.cost!==null&&t.canBuy&&t.currency==="gold"&&t.cost!==null&&s.cost+t.cost<=w.gold;
  const simpleTarget=jointGold&&t.safeSimpleTargetIds.length>0;
  const rawStatLoss=f&&best?best.soldStats-f.acquiredStats:null;
  const safeReplacement=Boolean(simpleTarget&&f&&best&&!f.golden&&!best.golden&&best.gain>=0&&best.growthLoss<=0&&!best.recurring&&!best.saleTrigger&&
    !best.keywordCount&&!best.hasAttachments&&!best.hasCombatRole&&rawStatLoss!==null&&rawStatLoss<=6&&t.safeSimpleTargetIds.some(id=>id!==best.soldId));
  const nativeCertified=Boolean(f&&best&&best.gain>=f.margin);
  const strict=Boolean(safeReplacement&&f&&best&&!nativeCertified&&best.gain+6*f.statWeight>=f.margin&&
    w.health+w.armor>=P.minHealthArmor&&w.handSize<=8&&!w.ownedSourceIds.length&&!w.heldStatIds.length&&!w.protectedShopId&&!w.affordableTripleIds.length&&s.copies===0&&s.rawPlayDamage===0);
  return {fullBoard,jointGold,simpleTarget,safeReplacement,nativeCertified,strict,bestSoldId:best?.soldId??null,bestGain:best?.gain??null,
    growthLoss:best?.growthLoss??null,rawStatLoss};
}
function summarize(games:Game[]){
  check(games.length===P.seeds,"game count");
  const pairs=new Map<string,Pair>(),exposures=new Set<string>(),lateExposures=new Set<string>();
  let purchases=0,activations=0,casts=0,lateActivations=0,lateCasts=0;
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.complete&&g.phases===g.parity&&g.phases<=P.maxPhases&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"trajectory");
    for(const r of g.rows){
      check(r.seat!=="player-0","formal seats only");
      purchases+=r.purchases.filter(p=>p.definitionId===S15_SQUIRKY_ID).length;
      activations+=(r.activations??[]).filter(a=>a.sourceDefinitionId===S15_SQUIRKY_ID).length;
      casts+=(r.squirkyCasts??[]).length;
      if(r.round>=P.lateRound){lateActivations+=(r.activations??[]).filter(a=>a.sourceDefinitionId===S15_SQUIRKY_ID).length;lateCasts+=(r.squirkyCasts??[]).length;}
      for(const w of r.squirkyShopWindows??[]){
        check(g.murloc&&w.sources.length>0&&w.purchasesBefore<=r.purchases.length,"actual shop exposure");
        const key=[g.seed,r.seat,r.round].join("/");
        exposures.add(key);if(r.round>=P.lateRound&&w.tier>=P.lateTier)lateExposures.add(key);
        for(const s of w.sources)for(const t of w.spells){
          const pairKey=[key,s.id,t.id].join("/");
          const screen=pairScreen(w,s,t,r.round),strict=screen.strict;
          const prior=pairs.get(pairKey);
          if(prior?.strict||prior&&!strict&&(Number(prior.safeReplacement)*4+Number(prior.simpleTarget)*3+Number(prior.jointGold)*2+Number(prior.fullBoard)>=Number(screen.safeReplacement)*4+Number(screen.simpleTarget)*3+Number(screen.jointGold)*2+Number(screen.fullBoard)))continue; // retain first strict observation, otherwise deepest screen, stable first tie
          const receipts=r.purchases.slice(w.purchasesBefore);
          const si=receipts.findIndex(p=>p.kind==="minion"&&p.instanceId===s.id&&p.definitionId===S15_SQUIRKY_ID);
          const ti=receipts.findIndex(p=>p.kind==="tavernSpell"&&p.instanceId===t.id&&p.definitionId===t.definitionId);
          const activated=(r.activations??[]).some(a=>a.sourceId===s.id&&a.targetId===t.id&&a.sourceDefinitionId===S15_SQUIRKY_ID&&a.goldCost===0);
          const cast=activated&&(r.squirkyCasts??[]).some(c=>c.physicalHeldId===t.id&&c.bonus>0&&c.historyAfter===c.historyBefore+1);
          pairs.set(pairKey,{seed:g.seed,seat:r.seat,profile:r.profile,round:r.round,sourceId:s.id,spellId:t.id,...screen,actualBestSold:screen.bestSoldId!==null&&r.sales.some(x=>x.instanceId===screen.bestSoldId),
            sourceBought:si>=0,spellBought:ti>=0,sourceFirst:si>=0&&ti>si,sourceRetained:r.endBoardIds.includes(s.id),activated,cast});
        }
      }
    }
  }
  const all=[...pairs.values()],strict=all.filter(p=>p.strict);
  const count=(ps:Pair[])=>({pairs:ps.length,seatRounds:new Set(ps.map(p=>[p.seed,p.seat,p.round].join("/"))).size,
    games:new Set(ps.map(p=>p.seed)).size,profiles:[...new Set(ps.map(p=>p.profile))].sort()});
  const settled=strict.filter(p=>p.sourceFirst&&p.sourceRetained&&p.activated&&p.cast);
  const missed=strict.filter(p=>!p.activated||!p.cast);
  const miss=count(missed);
  return {policy:AI_POLICY_VERSION,protocol:P,pool:aiLateGamePoolIdentity("frostlamp",P.version),games:games.length,
    phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),murlocGames:games.filter(g=>g.murloc).length,
    formalTurns:games.reduce((n,g)=>n+g.formalTurns,0),lateTurns:games.reduce((n,g)=>n+g.lateTurns,0),
    sourceExposedSeatRounds:exposures.size,lateSourceExposedSeatRounds:lateExposures.size,purchases,activations,casts,lateActivations,lateCasts,
    visiblePairs:count(all),fullBoardLatePairs:count(all.filter(p=>p.fullBoard)),fullBoardJointGoldPairs:count(all.filter(p=>p.jointGold)),fullBoardSimpleTargetPairs:count(all.filter(p=>p.simpleTarget)),fullBoardSafeReplacementPairs:count(all.filter(p=>p.safeReplacement)),fullBoardNativeCertifiedPairs:count(all.filter(p=>p.simpleTarget&&p.nativeCertified)),fullBoardBestSold:count(all.filter(p=>p.simpleTarget&&p.actualBestSold)),strictPairs:count(strict),strictSourceBought:count(strict.filter(p=>p.sourceBought)),
    strictSpellBought:count(strict.filter(p=>p.spellBought)),strictBothBought:count(strict.filter(p=>p.sourceBought&&p.spellBought)),
    strictSourceFirst:count(strict.filter(p=>p.sourceFirst)),strictActivated:count(strict.filter(p=>p.activated)),strictSettled:count(settled),
    strictMissed:miss,candidateEvidenceSufficient:miss.seatRounds>=P.minMissedSeatRounds&&miss.profiles.length>=P.minProfiles,
    promotion:false,strictRows:strict,scope:"Actual full-board post-hand/post-upgrade shop decisions. Native highest formation-gain replacement, retained legal simple target, no identified recurring/combat-role/keyword/attachment/golden or sale-trigger loss, no projected persistent raw stat loss beyond one actual normal enhancement (6 total), nonnegative native held-replacement gain. Purchase margin gap within 6*statWeight is a screening proxy only; no actual counterfactual sale or guaranteed post-purchase quote. Excludes owned source/held stat spell, protected offer, triples, health payments and future rolls. No promotion."};
}
const a=process.argv.slice(2);
if(a[0]==="--freeze"){
  console.log(JSON.stringify({baseCommit:"bb6298dd6852ca35cb0a2c55ef6617a4588d5778",protocol:P,sources:sources(),
    pool:aiLateGamePoolIdentity("frostlamp",P.version),hypothesis:"Require at least 12 distinct R9+ strict missed full-board seat-rounds across 4 profiles before considering narrow current-shop acquisition margin candidate in a future round. No policy tuning or promotion."},null,2));
}else if(a[0]==="--verify"){
  const gz=readFileSync(a[1]),raw=gunzipSync(gz),r=JSON.parse(readFileSync(a[2],"utf8"));
  check(sha(gz)===r.gzipSha256&&sha(raw)===r.rawSha256,"archive");
  check(digest(summarize(JSON.parse(raw.toString())))===digest(r.summary),"summary");console.log("verified without rerun");
}else{
  check(a.length===4,"protocol journal archive report");
  const proto=readFileSync(a[0]),p=JSON.parse(proto.toString());
  check(digest(p.protocol)===digest(P)&&digest(p.sources)===digest(sources())&&digest(p.pool)===digest(aiLateGamePoolIdentity("frostlamp",P.version)),"frozen drift");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(a[1],"",{flag:"wx"});const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,formalTurns=0,lateTurns=0;
    const murloc=state.activeTribes.includes("murloc"),rows:Row[]=[],trajectory=createHash("sha256");
    while(state.phase!=="gameOver"&&phases<P.maxPhases){
      const flow:AiRecruitFlowRow[]=[];
      const next=advanceHeadlessGameWithRecruitFlowDiagnostics(state,r=>flow.push(r),false,false,undefined,undefined,undefined,undefined,undefined,false,undefined,false,undefined,undefined,false,true);
      const hash=digest(next);check(hash===digest(advanceHeadlessGame(state)),"observer drift "+seed+"/"+phases);
      const expected=state.phase==="recruit"?state.players.filter(p=>p.alive).map(p=>p.id).sort():[];
      check(digest(flow.map(r=>r.seat).sort())===digest(expected),"seat coverage");
      for(const r of flow.filter(r=>r.seat!=="player-0")){
        formalTurns++;if(r.round>=P.lateRound&&r.before.tier>=P.lateTier)lateTurns++;
        check(r.squirkyShopWindows!==undefined,"missing observation");
        if(r.squirkyShopWindows.length||r.purchases.some(p=>p.definitionId===S15_SQUIRKY_ID)||r.activations?.some(a=>a.sourceDefinitionId===S15_SQUIRKY_ID)||r.squirkyCasts?.length)
          rows.push({round:r.round,seat:r.seat,profile:r.profile,purchases:r.purchases,sales:r.sales,activations:r.activations,squirkyCasts:r.squirkyCasts,
            squirkyShopWindows:r.squirkyShopWindows,endBoardIds:r.afterEndTurn.board.map(c=>c.instanceId)});
      }
      trajectory.update(hash);state=next;phases++;
    }
    const g={seed,complete:state.phase==="gameOver",phases,parity:phases,murloc,formalTurns,lateTurns,trajectorySha256:trajectory.digest("hex"),rows};
    check(g.complete,"truncated "+seed);games.push(g);appendFileSync(a[1],JSON.stringify(g)+"\n");console.error(seed,phases,rows.length);
  }
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(a[2],gz);
  writeFileSync(a[3],JSON.stringify({protocolSha256:sha(proto),sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games)},null,2)+"\n");
}
