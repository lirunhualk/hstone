import type { MinionDefinition } from "./types.ts";

/** Official S15 / build 260747: one target destroyed, not sold. */
export const S15_V142_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v142";
export const S15_GRAVEYARD_SKULKER_ID="s15-BG37_870";
export const S15_V142_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_GRAVEYARD_SKULKER_ID,cardId:"BG37_870",goldenCardId:"BG37_870_G",
    name:"墓地潜伏者",tier:3,tribe:"undead",tribes:["undead"],attack:5,health:5,
    description:"发动（0）：消灭一个其他友方亡灵以获得2枚铸币。",
    goldenDescription:"发动（0）：消灭一个其他友方亡灵以获得4枚铸币。",
    activate:{kind:"destroyUndeadForGold",cost:0},effectSupport:"complete",collectible:true},
]);
