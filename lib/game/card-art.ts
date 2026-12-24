/** The web build deliberately excludes locally cached Blizzard card binaries.
 * Resolve only image URLs; never change the CardID used by game rules. */
export type CardArtKind = "portrait" | "detail";

export const CARD_ART_ORIGIN = "https://art.hearthstonejson.com/v1";
export const CARD_ART_RETRY_DELAY_MS = 1_500;
/** Bound a visible request that never fires load or error; offscreen lazy
 * images do not consume this budget. */
export const CARD_ART_SOURCE_TIMEOUT_MS = 5_000;
export const CARD_ART_ID_PATTERN = /^[A-Za-z0-9_]+$/u;

export const RENDER_CARD_ID_FALLBACKS: Readonly<Record<string,string>> = Object.freeze({
  BG_CFM_315t: "CFM_315t",
  BG_CFM_316t: "CFM_316t",
  BG_CS2_065: "CS2_065",
  BG_EX1_534t: "EX1_534t",
  BG_EX1_556t: "skele21",
  BG_LOE_077: "LOE_077",
});

export function remotePortraitUrls(cardId:string):string[]{
  const id=encodeURIComponent(cardId);
  return [256,512].map(size=>`${CARD_ART_ORIGIN}/${size}x/${id}.webp`);
}
export function remoteRenderUrls(cardId:string):string[]{
  const id=encodeURIComponent(RENDER_CARD_ID_FALLBACKS[cardId]??cardId);
  return ["zhCN","enUS"].map(locale=>`${CARD_ART_ORIGIN}/render/latest/${locale}/512x/${id}.png`);
}

export interface CardArtSourceOptions {
  readonly cardId:string;
  readonly kind:CardArtKind;
  /** Defined (even empty) when the static Pages build intentionally omits caches. */
  readonly pagesBasePath?:string;
  /** Only set from an actual registered normal/golden pair, never guessed by name. */
  readonly normalCardId?:string;
  readonly retry?:boolean;
}

/** Full renders are optional; recent cards may have portraits but no localized
 * render. For compact card faces prefer the genuine portrait in either size,
 * then a confirmed normal/golden art match, then an exact full render. */
export function cardArtSources({cardId,kind,pagesBasePath,normalCardId,retry=false}:CardArtSourceOptions):string[]{
  if(!CARD_ART_ID_PATTERN.test(cardId))return [];
  const id=encodeURIComponent(cardId);
  const localPortrait=`/card-art/portraits/${id}.webp`;
  const localRender=`/card-art/renders/zhCN/${id}.png`;
  const local=pagesBasePath===undefined&&!retry;
  const portrait=remotePortraitUrls(cardId);
  const render=remoteRenderUrls(cardId);
  if(retry)portrait.reverse();
  const normal=normalCardId&&normalCardId!==cardId&&CARD_ART_ID_PATTERN.test(normalCardId)
    ? [...(local?[`/card-art/portraits/${encodeURIComponent(normalCardId)}.webp`]:[]),...remotePortraitUrls(normalCardId)]
    : [];
  const prefersRemote=cardId.includes("_MagicItem_");
  const portraits=local&&!prefersRemote?[localPortrait,...portrait]:[...portrait,...(local?[localPortrait]:[])];
  const renders=local&&!prefersRemote?[localRender,...render]:[...render,...(local?[localRender]:[])];
  // A golden card must never fall back to a normal full-card render with
  // incorrect written stats. Its normal illustration, however, is safe.
  const ordered=retry?[...portraits,...normal,...renders]
    : kind==="detail"?[...renders,...portraits,...normal]:[...portraits,...normal,...renders];
  return [...new Set(ordered)];
}

export type CardArtLoadState={
  readonly identity:string;
  readonly index:number;
  readonly attempt:0|1;
  readonly loaded:boolean;
};
export function currentCardArtLoad(previous:CardArtLoadState|undefined,identity:string):CardArtLoadState{
  return previous?.identity===identity?previous:{identity,index:0,attempt:0,loaded:false};
}
function matchingPendingLoad(previous:CardArtLoadState|undefined,expected:CardArtLoadState):CardArtLoadState|undefined{
  if(previous&&previous.identity!==expected.identity)return undefined;
  const current=currentCardArtLoad(previous,expected.identity);
  return current.index===expected.index&&current.attempt===expected.attempt&&!current.loaded
    ?current:undefined;
}
export function markCardArtLoaded(previous:CardArtLoadState|undefined,expected:CardArtLoadState):CardArtLoadState|undefined{
  const current=matchingPendingLoad(previous,expected);
  return current?{...current,loaded:true}:previous;
}
export function advanceCardArtLoad(previous:CardArtLoadState|undefined,expected:CardArtLoadState):CardArtLoadState|undefined{
  const current=matchingPendingLoad(previous,expected);
  // Error and timeout share the same guarded transition. Neither may skip
  // a later source, change a new identity, or discard an already decoded image.
  return current?{...current,index:current.index+1}:previous;
}
export function retryCardArtLoad(previous:CardArtLoadState|undefined,expected:CardArtLoadState):CardArtLoadState|undefined{
  const current=matchingPendingLoad(previous,expected);
  return current?.attempt===0?{...current,index:0,attempt:1}:previous;
}
