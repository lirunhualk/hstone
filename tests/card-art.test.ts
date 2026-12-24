import assert from "node:assert/strict";
import test from "node:test";

import {cardArtSources,currentCardArtLoad,advanceCardArtLoad,retryCardArtLoad,markCardArtLoaded,
  CARD_ART_ORIGIN,CARD_ART_RETRY_DELAY_MS,CARD_ART_SOURCE_TIMEOUT_MS} from "../lib/game/card-art.ts";
import {normalArtCardId,registeredGameplayArtCardIds} from "../lib/game/card-art-catalog.ts";
import {minionDefinitionsForSeason,LIVE_ROSTER_VERSION} from "../lib/game/content.ts";
import {tavernSpellDefinitionsForSeason} from "../lib/game/tavern-spells.ts";

test("new minions and tavern spells use two genuine image resolutions on Pages and never missing local paths",()=>{
  for(const cardId of ["BG36_730","BG36_880","BG37_005"]){
    const sources=cardArtSources({cardId,kind:"portrait",pagesBasePath:"/hstone"});
    assert.deepEqual(sources.slice(0,2),[`${CARD_ART_ORIGIN}/256x/${cardId}.webp`,`${CARD_ART_ORIGIN}/512x/${cardId}.webp`]);
    assert.ok(sources.every(url=>url.startsWith("https://")));
    assert.equal(new Set(sources).size,sources.length);
    const retry=cardArtSources({cardId,kind:"portrait",pagesBasePath:"",retry:true});
    assert.equal(retry[0],`${CARD_ART_ORIGIN}/512x/${cardId}.webp`);
  }
});

test("verified normal/golden pairs use normal art only, never a normal full render with wrong stats",()=>{
  const golden="BG27_514_Gt";
  const normal=normalArtCardId(golden);
  assert.equal(normal,"BG27_514t");
  assert.equal(normalArtCardId("BG36_730_G"),"BG36_730");
  assert.equal(normalArtCardId("BG37_173_G"),"BG37_173");
  assert.equal(normalArtCardId("BG30_123_Gt2"),"BG30_123t2");
  assert.equal(normalArtCardId("nonexistent_G"),undefined);
  for(const kind of ["portrait","detail"] as const){
    const sources=cardArtSources({cardId:golden,kind,pagesBasePath:"/hstone",normalCardId:normal});
    assert.ok(sources.includes(`${CARD_ART_ORIGIN}/256x/${normal}.webp`));
    assert.ok(sources.includes(`${CARD_ART_ORIGIN}/512x/${normal}.webp`));
    assert.ok(!sources.some(s=>s.includes("render")&&s.endsWith("/"+normal+".png")));
  }
});

test("local cache stays first for normal cards and charm renderer keeps canonical alias",()=>{
  assert.equal(cardArtSources({cardId:"BG36_730",kind:"portrait"})[0],"/card-art/portraits/BG36_730.webp");
  assert.equal(cardArtSources({cardId:"BG36_880",kind:"detail"})[0],"/card-art/renders/zhCN/BG36_880.png");
  assert.ok(cardArtSources({cardId:"BG_CFM_315t",kind:"detail",pagesBasePath:"/hstone"})
    .includes(`${CARD_ART_ORIGIN}/render/latest/zhCN/512x/CFM_315t.png`));
  assert.deepEqual(cardArtSources({cardId:"../unsafe",kind:"portrait"}),[]);
});

test("error advances once per source, exhausted loader retries once and new card has independent identity",()=>{
  const first=currentCardArtLoad(undefined,"BG36_730:portrait");
  const second=advanceCardArtLoad(undefined,first)!;
  assert.equal(second.index,1);
  assert.deepEqual(advanceCardArtLoad(second,first),second);
  const advanced=advanceCardArtLoad(second,second)!;
  assert.equal(advanced.index,2);
  assert.ok(CARD_ART_RETRY_DELAY_MS>0);
  const retry=retryCardArtLoad(advanced,advanced)!;
  assert.deepEqual(retry,{identity:first.identity,index:0,attempt:1,loaded:false});
  assert.deepEqual(retryCardArtLoad(retry,retry),retry);
  assert.deepEqual(advanceCardArtLoad(retry,advanced),retry);
  assert.deepEqual(currentCardArtLoad(retry,"BG36_880:portrait"),{identity:"BG36_880:portrait",index:0,attempt:0,loaded:false});
});

test("cache catalog covers current and historical registered real minion and spell art, including the user's examples",()=>{
  const ids=registeredGameplayArtCardIds(),catalog=new Set(ids);
  assert.equal(catalog.size,ids.length);
  for(const id of ["BG36_730","BG36_730_G","BG37_173","BG37_173_G","BG36_704","BG36_704_G","BG31_871","BG31_871_G","BG36_880","BG36_731","BG37_320","BG37_900","BG36_624","BG32_337","BG20_GEM","TB_BaconShop_Triples_01","BG30_123_Gt2"])assert.ok(catalog.has(id),id);
  for(const d of [...minionDefinitionsForSeason(undefined,LIVE_ROSTER_VERSION),...minionDefinitionsForSeason("frostlamp-v2",LIVE_ROSTER_VERSION)]){
    for(const id of [d.cardId,d.goldenCardId])if(id&&/^[A-Za-z0-9_]+$/.test(id))assert.ok(catalog.has(id),id);
  }
  for(const d of tavernSpellDefinitionsForSeason("frostlamp-v2",LIVE_ROSTER_VERSION))if(/^[A-Za-z0-9_]+$/.test(d.cardId))assert.ok(catalog.has(d.cardId),d.cardId);
  assert.ok(!catalog.has("frostlamp-snow-courier"),"bundled original art is separate");
  assert.ok(!catalog.has("BG37_900e"),"internal enchantment is not drawn as a card");
});


test("visible request timeout shares error transition; decoded art and changed card identities resist late callbacks",()=>{
  assert.ok(CARD_ART_SOURCE_TIMEOUT_MS>=1_000&&CARD_ART_SOURCE_TIMEOUT_MS<=10_000);
  const first=currentCardArtLoad(undefined,"BG36_730:portrait");
  const second=advanceCardArtLoad(undefined,first)!; // visible timeout
  assert.equal(second.index,1);
  assert.deepEqual(advanceCardArtLoad(second,first),second); // delayed old error
  assert.deepEqual(markCardArtLoaded(second,first),second); // delayed old success
  const decoded=markCardArtLoaded(second,second)!;
  assert.equal(decoded.loaded,true);
  assert.deepEqual(advanceCardArtLoad(decoded,second),decoded); // racing timeout after decode
  assert.deepEqual(retryCardArtLoad(decoded,second),decoded);
  const newCard=currentCardArtLoad(undefined,"BG36_880:portrait");
  assert.deepEqual(markCardArtLoaded(newCard,first),newCard);
  assert.deepEqual(advanceCardArtLoad(newCard,first),newCard);
  assert.deepEqual(retryCardArtLoad(newCard,first),newCard);
});
