import type { MinionDefinition } from "./types.ts";

/** Official S15 / build 260747: one paid, targeted Ritual activation. */
export const S15_V141_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v141";
export const S15_SCARETAKER_ID="s15-BG37_871";
export const S15_V141_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {id:S15_SCARETAKER_ID,cardId:"BG37_871",goldenCardId:"BG37_871_G",
    name:"惊悚管理员",tier:4,tribe:"undead",tribes:["undead"],attack:5,health:4,
    description:"发动（1）：对另一个亡灵施放邪恶仪式。",
    goldenDescription:"发动（1）：对另一个亡灵施放邪恶仪式，触发两次。",
    activate:{kind:"castUnholyRitual",cost:1},effectSupport:"complete",collectible:true},
]);
