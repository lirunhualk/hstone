/** Frozen Murloc-positive conditional full-board audit. No policy intervention. */
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,appendFileSync} from "node:fs";
import {gzipSync,gunzipSync} from "node:zlib";
import {advanceHeadlessGame,advanceHeadlessGameWithRecruitFlowDiagnostics,type AiRecruitFlowRow,type AiSquirkyShopWindow} from "../lib/game/engine.ts";
import {S15_V157_ROSTER_VERSION,S15_SQUIRKY_ID} from "../lib/game/s15-rotation-v157.ts";
import {AI_POLICY_VERSION} from "../lib/game/ai.ts";
import {assertAiBenchmarkSeedAccess} from "./ai-seed-ledger.ts";
import {aiLateGamePoolIdentity,createAiLateGameBenchmarkGame} from "./benchmark-ai-late-game.ts";
import {hashedCandidateSeeds,BALANCED_TRIBES,summarizeTribes,type InitialTribeRow} from "./select-balanced-tribe-seeds.ts";
const P={blockStart:102950001,blockSize:10000,candidateCount:256,salt:"squirky-full-board-conditional-r158-20261227-v1",seeds:48,maxPhases:80,lateRound:9,lateTier:4,minHealthArmor:15,minMissedSeatRounds:12,minProfiles:4,version:S15_V157_ROSTER_VERSION} as const;
const sha=(v:string|Buffer)=>createHash("sha256").update(v).digest("hex");
const digest=(v:unknown)=>sha(JSON.stringify(v));
function check(v:unknown,m:string):asserts v{if(!v)throw Error(m);}
const files=["lib/game/engine.ts","scripts/diagnose-ai-squirky-conditional.ts","scripts/select-balanced-tribe-seeds.ts","lib/game/s15-rotation-v157.ts"];
const sources=()=>Object.fromEntries(files.map(p=>[p,sha(readFileSync(p))]));
const otherTribes=BALANCED_TRIBES.filter(t=>t!=="murloc");
const otherPairs=otherTribes.flatMap((a,i)=>otherTribes.slice(i+1).map(b=>[a,b] as const));
function chooseConditional(rows:InitialTribeRow[]){
  const candidates=rows.filter(r=>r.activeTribes.includes("murloc")&&r.activeTribes.length===5&&new Set(r.activeTribes).size===5&&
    r.activeTribes.every(t=>(BALANCED_TRIBES as readonly string[]).includes(t)));
  const selected:InitialTribeRow[]=[],counts=new Map<string,number>(),pairs=new Map<string,number>();
  check(candidates.length>=P.seeds,"insufficient Murloc candidates");
  for(let k=1;k<=P.seeds;k++){
    let bi=-1,bm=Infinity,bp=Infinity;
    for(const [i,r] of candidates.entries()){
      const m=otherTribes.reduce((n,t)=>n+(9*((counts.get(t)??0)+Number(r.activeTribes.includes(t)))-4*k)**2,0);
      const p=otherPairs.reduce((n,[a,b])=>n+(6*((pairs.get(a+"|"+b)??0)+Number(r.activeTribes.includes(a)&&r.activeTribes.includes(b)))-k)**2,0);
      if(m<bm||m===bm&&p<bp){bi=i;bm=m;bp=p;}
    }
    const [r]=candidates.splice(bi,1);selected.push(r);
    for(const t of otherTribes)if(r.activeTribes.includes(t))counts.set(t,(counts.get(t)??0)+1);
    for(const [a,b] of otherPairs)if(r.activeTribes.includes(a)&&r.activeTribes.includes(b))pairs.set(a+"|"+b,(pairs.get(a+"|"+b)??0)+1);
  }
  check(otherTribes.every(t=>Math.abs((counts.get(t)??0)-4*P.seeds/9)<=2),"conditional marginal balance failed; no outcome games");
  return selected;
}
function manifest(){
  const candidates=hashedCandidateSeeds(P).map(seed=>{
    assertAiBenchmarkSeedAccess({startSeed:seed,seeds:1});
    const s=createAiLateGameBenchmarkGame("frostlamp",seed,P.version);
    return {seed,activeTribes:[...s.activeTribes]};
  });
  const selected=chooseConditional(candidates);
  return {protocol:"conditional-murloc-initial-tribes-v1",onlyInitialPublicTribes:true,playedGames:0,
    spec:P,candidateRows:candidates,selected,candidateSummary:summarizeTribes(candidates),selectedSummary:summarizeTribes(selected)};
}
type Manifest=ReturnType<typeof manifest>;
function readManifest(path:string){
  const bytes=readFileSync(path),m=JSON.parse(bytes.toString()) as Manifest;
  check(m.protocol==="conditional-murloc-initial-tribes-v1"&&m.onlyInitialPublicTribes&&m.playedGames===0&&digest(m.spec)===digest(P),"manifest spec");
  check(m.candidateRows.length===P.candidateCount&&new Set(m.candidateRows.map(r=>r.seed)).size===P.candidateCount&&
    m.candidateRows.every(r=>r.seed>=P.blockStart&&r.seed<P.blockStart+P.blockSize),"manifest candidate envelope");
  check(digest(chooseConditional(m.candidateRows))===digest(m.selected)&&digest(summarizeTribes(m.selected))===digest(m.selectedSummary),"manifest selection");
  return {m,sha:sha(bytes)};
}

type Row=Pick<AiRecruitFlowRow,"round"|"seat"|"profile"|"purchases"|"sales"|"activations"|"squirkyCasts"|"squirkyShopWindows">&{endBoardIds:string[]};
type Game={seed:number;complete:boolean;phases:number;parity:number;murloc:boolean;activeTribes:InitialTribeRow["activeTribes"];formalTurns:number;lateTurns:number;trajectorySha256:string;rows:Row[]};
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
function summarize(games:Game[],m:Manifest){
  check(games.length===P.seeds,"game count");
  const pairs=new Map<string,Pair>(),exposures=new Set<string>(),lateExposures=new Set<string>();
  let purchases=0,activations=0,casts=0,lateActivations=0,lateCasts=0;
  for(const [i,g] of games.entries()){
    check(g.seed===m.selected[i].seed&&digest(g.activeTribes)===digest(m.selected[i].activeTribes)&&g.murloc&&g.complete&&g.phases===g.parity&&g.phases<=P.maxPhases&&/^[a-f0-9]{64}$/.test(g.trajectorySha256),"trajectory");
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
  return {policy:AI_POLICY_VERSION,protocol:P,conditionalTribeCoverage:m.selectedSummary,pool:aiLateGamePoolIdentity("frostlamp",P.version),games:games.length,
    phases:games.reduce((n,g)=>n+g.phases,0),parity:games.reduce((n,g)=>n+g.parity,0),murlocGames:games.filter(g=>g.murloc).length,
    formalTurns:games.reduce((n,g)=>n+g.formalTurns,0),lateTurns:games.reduce((n,g)=>n+g.lateTurns,0),
    sourceExposedSeatRounds:exposures.size,lateSourceExposedSeatRounds:lateExposures.size,purchases,activations,casts,lateActivations,lateCasts,
    visiblePairs:count(all),fullBoardLatePairs:count(all.filter(p=>p.fullBoard)),fullBoardJointGoldPairs:count(all.filter(p=>p.jointGold)),fullBoardSimpleTargetPairs:count(all.filter(p=>p.simpleTarget)),fullBoardSafeReplacementPairs:count(all.filter(p=>p.safeReplacement)),fullBoardNativeCertifiedPairs:count(all.filter(p=>p.simpleTarget&&p.nativeCertified)),fullBoardBestSold:count(all.filter(p=>p.simpleTarget&&p.actualBestSold)),strictPairs:count(strict),strictSourceBought:count(strict.filter(p=>p.sourceBought)),
    strictSpellBought:count(strict.filter(p=>p.spellBought)),strictBothBought:count(strict.filter(p=>p.sourceBought&&p.spellBought)),
    strictSourceFirst:count(strict.filter(p=>p.sourceFirst)),strictActivated:count(strict.filter(p=>p.activated)),strictSettled:count(settled),
    strictMissed:miss,candidateEvidenceSufficient:miss.seatRounds>=P.minMissedSeatRounds&&miss.profiles.length>=P.minProfiles,
    promotion:false,strictRows:strict,scope:"Actual full-board post-hand/post-upgrade shop decisions. Native highest formation-gain replacement, retained legal simple target, no identified recurring/combat-role/keyword/attachment/golden or sale-trigger loss, no projected persistent raw stat loss beyond one actual normal enhancement (6 total), nonnegative native held-replacement gain. Purchase margin gap within 6*statWeight is a screening proxy only; no actual counterfactual sale or guaranteed post-purchase quote. Excludes owned source/held stat spell, protected offer, triples, health payments and future rolls. No promotion. Conditional Murloc lobbies only; no general rank inference."};
}
const a=process.argv.slice(2);
if(a[0]==="--manifest"){
  console.log(JSON.stringify(manifest(),null,2));
}else if(a[0]==="--freeze"){
  const {m,sha:manifestSha256}=readManifest(a[1]);
  check(digest(manifest())===digest(m),"initial manifest reproduction");
  console.log(JSON.stringify({baseCommit:"87ed7f8ce8306753a3bb3ca0a2b2067380a8b568",protocol:P,sources:sources(),manifestSha256,
    pool:aiLateGamePoolIdentity("frostlamp",P.version),hypothesis:"Same R157 full-board screen; target 48 preselected Murloc lobbies with other tribe diversity, initialization-only. >=12 strict missed seat-rounds across 4 profiles; if gate fails, close candidate family. No policy tuning or promotion."},null,2));
}else if(a[0]==="--verify"){
  const {m,sha:manifestSha256}=readManifest(a[1]),proto=readFileSync(a[2]),p=JSON.parse(proto.toString());
  const gz=readFileSync(a[3]),raw=gunzipSync(gz),r=JSON.parse(readFileSync(a[4],"utf8"));
  check(manifestSha256===r.manifestSha256&&p.manifestSha256===manifestSha256&&sha(proto)===r.protocolSha256,"frozen manifest and protocol");
  check(sha(gz)===r.gzipSha256&&sha(raw)===r.rawSha256,"archive");
  check(digest(summarize(JSON.parse(raw.toString()),m))===digest(r.summary),"summary");console.log("verified without rerun");
}else{
  check(a.length===5,"manifest protocol journal archive report");
  const {m,sha:manifestSha256}=readManifest(a[0]),proto=readFileSync(a[1]),p=JSON.parse(proto.toString());
  check(digest(p.protocol)===digest(P)&&digest(p.sources)===digest(sources())&&p.manifestSha256===manifestSha256&&
    digest(p.pool)===digest(aiLateGamePoolIdentity("frostlamp",P.version)),"frozen drift");
  check(digest(manifest())===digest(m),"initial manifest reproduction");
  assertAiBenchmarkSeedAccess({startSeed:P.blockStart,seeds:P.blockSize});
  writeFileSync(a[2],"",{flag:"wx"});const games:Game[]=[];
  for(const selected of m.selected){
    const seed=selected.seed;
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0,formalTurns=0,lateTurns=0;
    const activeTribes=[...state.activeTribes],murloc=activeTribes.includes("murloc"),rows:Row[]=[],trajectory=createHash("sha256");
    check(murloc&&digest(activeTribes)===digest(selected.activeTribes),"active tribe mismatch");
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
    const g={seed,complete:state.phase==="gameOver",phases,parity:phases,murloc,activeTribes,formalTurns,lateTurns,trajectorySha256:trajectory.digest("hex"),rows};
    check(g.complete,"truncated "+seed);games.push(g);appendFileSync(a[2],JSON.stringify(g)+"\n");console.error(seed,phases,rows.length);
  }
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});writeFileSync(a[3],gz);
  writeFileSync(a[4],JSON.stringify({protocolSha256:sha(proto),manifestSha256,sources:sources(),rawSha256:sha(raw),gzipSha256:sha(gz),summary:summarize(games,m)},null,2)+"\n");
}
