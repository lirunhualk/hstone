/** Adjacent growth and Choose One spell growth, fixed client build 260747. */
export const S15_V71_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v71";
export const S15_SYLVAR_ID = "s15-BG32_235";
export const S15_BOTANIST_ID = "s15-BG32_237";
export function isBotanistChoiceDefinitionId(value:unknown):value is "BG32_237"|typeof S15_BOTANIST_ID{
  return value==="BG32_237"||value===S15_BOTANIST_ID;
}
