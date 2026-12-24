/** Online availability probe; deliberately not a deterministic CI gate.
 * Uses only HEAD and a bounded worker pool. The local test suite checks
 * catalog membership and retry state independently of CDN availability. */
import {registeredGameplayArtCardIds,normalArtCardId} from "../lib/game/card-art-catalog.ts";
import {cardArtSources} from "../lib/game/card-art.ts";

const known=new Set(registeredGameplayArtCardIds());
const requested=process.argv.flatMap((arg,i)=>arg==="--card-id"?[process.argv[i+1]]:[]);
if(requested.some(id=>!known.has(id)))throw Error("Unknown --card-id");
const cardIds=requested.length?[...new Set(requested)]:[...known];
const good=probe=>probe.status===200&&probe.type.startsWith("image/");
async function probe(url){
  try{
    const res=await fetch(url,{method:"HEAD",signal:AbortSignal.timeout(10_000),headers:{"User-Agent":"hstone-local-fan-game/1.0"}});
    return {url,status:res.status,type:res.headers.get("content-type")??""};
  }catch{return {url,status:0,type:""};}
}
const rows=Array(cardIds.length);let cursor=0;
async function worker(){
  while(cursor<cardIds.length){
    const index=cursor++,cardId=cardIds[index],normal=normalArtCardId(cardId);
    const attempts=[];
    // The exact same browser candidate sequence, one bounded retry.
    for(const retry of [false,true]){
      if(attempts.some(good))break;
      if(retry)await new Promise(resolve=>setTimeout(resolve,1500));
      for(const url of cardArtSources({cardId,kind:"portrait",pagesBasePath:"",normalCardId:normal,retry})){
        const result=await probe(url);attempts.push(result);if(good(result))break;
      }
    }
    rows[index]={cardId,normalCardId:normal??cardId,attempts,available:attempts.some(good)};
  }
}
await Promise.all(Array.from({length:Math.min(4,cardIds.length)},worker));
const summary={checked:rows.length,firstSource:rows.filter(r=>good(r.attempts[0])).length,
  resolved:rows.filter(r=>r.available).length,unresolved:rows.filter(r=>!r.available).map(r=>r.cardId)};
console.log(JSON.stringify({protocol:"registered-card-art-head-v1",summary,rows},null,2));
if(summary.unresolved.length)process.exitCode=1;
