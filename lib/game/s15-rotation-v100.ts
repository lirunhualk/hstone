import type { MinionDefinition } from "./types.ts";
export const S15_V100_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v100";
export const S15_TRAPPED_CLAPPER_ID="s15-BG36_730";
export const S15_V100_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_TRAPPED_CLAPPER_ID,cardId:"BG36_730",goldenCardId:"BG36_730_G",name:"受困的钟舌恶魔",
    tier:3,tribe:"demon",tribes:["demon"],attack:2,health:2,printedMechanics:["DEATHRATTLE"],
    description:"亡语：在你的下3次刷新中各添加一个恶魔饲料。",
    goldenDescription:"亡语：在你的下3次刷新中各添加两个恶魔饲料。",
    deathrattle:[{kind:"queueDemonFodder",refreshes:3,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
