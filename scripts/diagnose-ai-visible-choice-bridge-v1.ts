/** Engineering coverage only: actual v124 held/shop choices; no rank claim. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { AiTrainingEnvironment, type AiTrainingLegalAction } from "../lib/game/ai-training-environment.ts";
import { advanceHeadlessGame, type GameState } from "../lib/game/engine.ts";
import { S15_V124_ROSTER_VERSION } from "../lib/game/s15-rotation-v124.ts";
import { AI_POLICY_VERSION, getAiStrategyProfile } from "../lib/game/ai.ts";
import { aiLateGamePoolIdentity, createAiLateGameBenchmarkGame } from "./benchmark-ai-late-game.ts";
import { assertAiBenchmarkSeedAccess } from "./ai-seed-ledger.ts";
import { assertPublicCorpusValue } from "./diagnose-ai-local-planner-prefix-v1.ts";

const P = Object.freeze({version:S15_V124_ROSTER_VERSION,startSeed:101910001,seeds:12,
  seats:[1,2,3,4,5,6,7], minRound:9,minTier:4,maxRounds:40,maxChoices:8,
  spellIds:["tavern-spell-new-sprout","tavern-spell-search-the-past","tavern-spell-planar-telescope","tavern-spell-time-management"]});
type Obs=ReturnType<AiTrainingEnvironment["observe"]>;
type Act=Readonly<AiTrainingLegalAction>;
type Card={kind:string;definitionId:string};
const eligible=(c:Card|null|undefined)=>!!c&&(c.kind==="tripleReward"||(c.kind==="tavernSpell"&&P.spellIds.includes(c.definitionId)));
const hash=(value:string|Buffer)=>createHash("sha256").update(value).digest("hex");
const digest=(value:unknown)=>hash(JSON.stringify(value));
function check(value:unknown,message:string):asserts value {if(!value)throw Error(message);}
type Choice={before:Obs;action:Act;after:Obs;randomnessConsumed:boolean};
type Case={seat:number;profile:string;round:number;tier:number;spell:string;origin:"held"|"shop";initial:Obs;purchase:Act|null;
  cast:Act;postCast:Obs;choices:Choice[];stop:string;failure:string|null;parity:boolean;phaseCompleted:boolean;phaseDivergent:boolean};
type Game={seed:number;complete:boolean;phases:number;cases:Case[];notExposed:number[]};
function cardFor(obs:Obs,action:Act){
  const ref=action.source;if(!ref)return null;
  if(ref.zone==="hand")return obs.own.hand[ref.index];
  if(ref.zone==="spellShop")return obs.own.spellShop;
  if(ref.zone==="additionalSpellShop")return obs.own.additionalSpellShop[ref.index];
  return null;
}
function heldCast(env:AiTrainingEnvironment,id?:string):Act|undefined{
  const obs=env.observe();
  return env.plannerLegalActions().find(a=>{
    const card=cardFor(obs,a);
    return a.source?.zone==="hand"&&eligible(card)&&(id===undefined||card?.definitionId===id)&&
      (a.type==="CAST_TAVERN_SPELL"||a.type==="PLAY_HAND_CARD");
  });
}
function evaluate(state:GameState,next:GameState,seat:number):Case|null{
  const env=AiTrainingEnvironment.fromHeadlessState(state,seat),initial=env.observe();
  if(initial.own.pendingInteraction)return null;
  let cast=heldCast(env),purchase:Act|null=null;
  let origin:"held"|"shop"="held";
  let id=cast?cardFor(initial,cast)!.definitionId:"";
  if(!cast){
    purchase=env.plannerLegalActions().find(a=>a.type==="BUY_TAVERN_SPELL"&&eligible(cardFor(initial,a)))??null;
    if(!purchase)return null;
    origin="shop";id=cardFor(initial,purchase)!.definitionId;
    // Actual purchase is committed before the subsequent cast is observed.
  }
  const legacy=env.fork();legacy.completeLegacyRecruitTurn();
  const parity=digest(legacy.snapshotForBenchmark())===digest(next);
  check(parity,"untouched staged legacy parity");
  if(purchase){check(env.step(purchase.token,{includeLegalActions:false}).accepted,"committed purchase");cast=heldCast(env,id);}
  check(cast,"purchased card not castable");
  const applied=env.step(cast.token,{includeLegalActions:false});
  check(applied.accepted,"committed cast rejected");
  const row:Case={seat,profile:getAiStrategyProfile(state.players[seat].id).id,round:initial.public.round,tier:initial.own.tavernTier,spell:id,origin,initial,purchase,cast,
    postCast:applied.observation,choices:[],stop:"noPending",failure:null,parity,phaseCompleted:false,phaseDivergent:false};
  try {
    for(let i=0;i<P.maxChoices;i++){
      const before=env.observe();
      if(!before.own.pendingInteraction)break;
      const choice=env.resolveVisibleRecruitChoice();
      if(!choice){row.stop="unsupported";break;}
      check(choice.accepted&&choice.action?.type==="RESOLVE_INTERACTION","choice rejected");
      row.choices.push({before,action:choice.action,after:choice.observation,randomnessConsumed:choice.randomnessConsumed});
      row.stop="resolved";
    }
    if(env.observe().own.pendingInteraction){
      if(row.stop!=="unsupported")row.stop="choiceCap";
      return row; // Do not complete legacy across unresolved choices.
    }
    env.completeLegacyRecruitTurn();
    row.phaseCompleted=true;row.phaseDivergent=digest(env.snapshotForBenchmark())!==digest(next);
  } catch(error) {row.failure=String(error);}
  return row;
}
function verify(games:Game[]){
  check(games.length===P.seeds,"game count");
  for(const [i,g] of games.entries()){
    check(g.seed===P.startSeed+i&&g.complete,"baseline completion");
    check(JSON.stringify([...g.cases.map(c=>c.seat),...g.notExposed].sort())===JSON.stringify(P.seats),"seat denominators");
    for(const c of g.cases){
      check(c.parity&&c.round>=P.minRound&&c.tier>=P.minTier,"eligibility/parity");
      assertPublicCorpusValue(c.initial);assertPublicCorpusValue(c.cast);assertPublicCorpusValue(c.postCast);
      if(c.purchase)assertPublicCorpusValue(c.purchase);
      let before=c.postCast;
      for(const step of c.choices){
        assertPublicCorpusValue(step);
        check(digest(before)===digest(step.before),"choice discontinuity");
        check(!!step.before.own.pendingInteraction&&step.action.type==="RESOLVE_INTERACTION"&&step.action.choiceIndex!==null,"unrevealed choice");
        before=step.after;
      }
      if(c.phaseCompleted)check(!before.own.pendingInteraction,"completed unresolved");
    }
  }
}
function summarize(games:Game[]){
  const rows=games.flatMap(g=>g.cases),choices=rows.flatMap(c=>c.choices);
  const counts=(values:string[])=>Object.fromEntries([...new Set(values)].sort().map(k=>[k,values.filter(v=>v===k).length]));
  return {protocol:P,policy:AI_POLICY_VERSION,pool:aiLateGamePoolIdentity("frostlamp",P.version),
    baselineCompleted:games.length,baselinePhases:games.reduce((n,g)=>n+g.phases,0),scheduled:games.length*P.seats.length,
    exposed:rows.length,notExposed:games.reduce((n,g)=>n+g.notExposed.length,0),parity:rows.filter(r=>r.parity).length,
    origin:counts(rows.map(r=>r.origin)),spells:counts(rows.map(r=>r.spell)),stops:counts(rows.map(r=>r.stop)),
    pendingKinds:counts(rows.flatMap(r=>r.postCast.own.pendingInteraction?[r.postCast.own.pendingInteraction.kind]:[])),
    actualChoices:choices.length,choiceKinds:counts(choices.map(c=>c.before.own.pendingInteraction!.kind)),
    randomChoices:choices.filter(c=>c.randomnessConsumed).length,phaseCompleted:rows.filter(r=>r.phaseCompleted).length,
    phaseDivergent:rows.filter(r=>r.phaseDivergent).length,failures:rows.filter(r=>r.failure).length,
    byProfile:Object.fromEntries(P.seats.map(seat=>[getAiStrategyProfile("player-"+seat).id,{scheduled:games.length,exposed:rows.filter(r=>r.seat===seat).length,settled:rows.filter(r=>r.seat===seat&&r.stop==="resolved"&&r.phaseCompleted).length}])),
    formalPromotion:false,rankComparison:false};
}
function sources(){return Object.fromEntries(["./diagnose-ai-visible-choice-bridge-v1.ts","../lib/game/engine.ts","../lib/game/ai-training-environment.ts"].map(path=>[path,hash(readFileSync(new URL(path,import.meta.url)))]));}
const args=process.argv.slice(2);
if(args[0]==="--freeze")console.log(JSON.stringify({baseCommit:"4eb0f59290d2580ac70ece4e458352682b501959",protocol:P,sources:sources(),scope:"One first naturally eligible held or affordable shop choice per physical seat; held preferred in legal mask order; complete one phase only. No rank or strength gate."},null,2));
else if(args[0]==="--verify"){
  const gz=readFileSync(args[1]),raw=gunzipSync(gz),report=JSON.parse(readFileSync(args[2],"utf8")),games=JSON.parse(raw.toString()) as Game[];
  verify(games);check(hash(gz)===report.gzipSha256&&hash(raw)===report.rawSha256,"archive hashes");
  check(JSON.stringify(summarize(games))===JSON.stringify(report.summary),"summary");console.log("verified archive without rerun");
}else {
  check(args.length===4,"protocol journal archive report");
  const protocol=readFileSync(args[0]),p=JSON.parse(protocol.toString());
  check(JSON.stringify(P)===JSON.stringify(p.protocol)&&JSON.stringify(sources())===JSON.stringify(p.sources),"frozen protocol/source");
  assertAiBenchmarkSeedAccess({startSeed:P.startSeed,seeds:P.seeds});
  writeFileSync(args[1],"",{flag:"wx"});
  const games:Game[]=[];
  for(let seed=P.startSeed;seed<P.startSeed+P.seeds;seed++){
    let state=createAiLateGameBenchmarkGame("frostlamp",seed,P.version),phases=0;
    const cases:Case[]=[];
    while(state.phase!=="gameOver"&&state.round<=P.maxRounds){
      const next=advanceHeadlessGame(state);phases++;
      if(state.phase==="recruit"&&state.round>=P.minRound)for(const seat of P.seats){
        const player=state.players[seat];
        if(cases.some(c=>c.seat===seat)||!player.alive||player.tavernTier<P.minTier||
          ![...player.hand,player.spellShop,...player.additionalSpellShop].some(eligible))continue;
        const result=evaluate(state,next,seat);if(result)cases.push(result);
      }
      state=next;
    }
    const game={seed,complete:state.phase==="gameOver",phases,cases,notExposed:P.seats.filter(seat=>!cases.some(c=>c.seat===seat))};
    games.push(game);appendFileSync(args[1],JSON.stringify(game)+"\n");console.error(seed,cases.length,cases.map(c=>c.stop).join(","));
  }
  verify(games);
  const raw=Buffer.from(JSON.stringify(games)),gz=gzipSync(raw,{level:9});
  writeFileSync(args[2],gz);writeFileSync(args[3],JSON.stringify({protocolSha256:hash(protocol),sources:sources(),rawSha256:hash(raw),gzipSha256:hash(gz),summary:summarize(games)},null,2)+"\n");
}
