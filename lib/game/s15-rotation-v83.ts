import type { MinionDefinition } from "./types.ts";

/** Effective build 260747: two separate Mech combat/recruit observers. */
export const S15_V83_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v83";
export const S15_MECHAGNOME_INTERPRETER_ID = "s15-BG31_177";
export const S15_DEFENSE_MECHANISM_ID = "s15-BG37_182";
export const S15_V83_ADDITIONS = Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_MECHAGNOME_INTERPRETER_ID, cardId:"BG31_177", goldenCardId:"BG31_177_G",
    name:"机械侏儒解译者",tier:2,tribe:"mech",tribes:["mech"],attack:3,health:1,
    printedMechanics:["TRIGGER_VISUAL"],
    description:"每当你使用或磁力吸附一个机械时，使其获得+3/+1。",
    goldenDescription:"每当你使用或磁力吸附一个机械时，使其获得+6/+2。",
    afterMechPlayedOrMagnetized:{attack:3,health:1},
    effectSupport:"complete",collectible:true,
  },
  {
    id:S15_DEFENSE_MECHANISM_ID,cardId:"BG37_182",goldenCardId:"BG37_182_G",
    name:"防御机械体",tier:5,tribe:"mech",tribes:["mech"],attack:3,health:10,taunt:true,
    printedMechanics:["TAUNT","TRIGGER_VISUAL"],
    description:"嘲讽。每当本随从被攻击，使一个不同的友方随从获得圣盾。",
    goldenDescription:"嘲讽。每当本随从被攻击，使2个不同的友方随从获得圣盾。",
    whenAttackedGrantOtherShield:1,
    effectSupport:"complete",collectible:true,
  },
]);
