/** Asset identity is separate from gameplay identity. Every registered
 * versioned card, including cards introduced after the base snapshot, is
 * eligible for the local, untracked artwork cache. */
import {MINION_BY_ID} from "./content.ts";
import {registeredTavernSpellDefinitions} from "./tavern-spells.ts";
import {registeredSpellcraftDefinitions} from "./spellcraft.ts";
import {CARD_ART_ID_PATTERN} from "./card-art.ts";

type RegisteredCardArt={cardId:string;goldenCardId?:string};
export const CORE_SPELL_CARD_IDS=["BG20_GEM","BG28_521t","TB_BaconShop_Triples_01"] as const;
const CHOICE_ART_PAIRS:readonly RegisteredCardArt[]=[
  {cardId:"BG30_123t",goldenCardId:"BG30_123_Gt"},
  {cardId:"BG30_123t2",goldenCardId:"BG30_123_Gt2"},
  {cardId:"BG32_237t",goldenCardId:"BG32_237_Gt"},
  {cardId:"BG32_237t2",goldenCardId:"BG32_237_Gt2"},
  {cardId:"BG27_084t",goldenCardId:"BG27_084_Gt"},
  {cardId:"BG27_084t2",goldenCardId:"BG27_084_Gt2"},
];
const definitions:readonly RegisteredCardArt[]=[
  ...Object.values(MINION_BY_ID),...registeredTavernSpellDefinitions(),...registeredSpellcraftDefinitions(),
  ...CORE_SPELL_CARD_IDS.map(cardId=>({cardId})),...CHOICE_ART_PAIRS,
];
// A helper definition used only to store a learned Deathrattle. It is not
// an actual playable card, so it cannot have a portrait on the art CDN.
const INTERNAL_ARTLESS_IDS=new Set(["BG37_900e"]);
const normalByGolden=new Map<string,string>();
for(const d of definitions){
  if(d.goldenCardId&&d.goldenCardId!==d.cardId)normalByGolden.set(d.goldenCardId,d.cardId);
}
export function normalArtCardId(cardId:string):string|undefined{
  return normalByGolden.get(cardId);
}
export function registeredGameplayArtCardIds():string[]{
  return [...new Set(definitions.flatMap(d=>[d.cardId,d.goldenCardId])
    .filter((id):id is string=>typeof id==="string"&&CARD_ART_ID_PATTERN.test(id)&&!INTERNAL_ARTLESS_IDS.has(id)))].sort();
}
