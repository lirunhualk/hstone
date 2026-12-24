import type { MinionDefinition, TavernSpellDefinition } from "./types.ts";
export const S15_V96_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v96";
export const S15_RESCUE_BOT_ID="s15-BG36_854";
export const S15_REPAIR_JOB_ID="s15-BG36_624";
export const S15_REPAIR_JOB:TavernSpellDefinition=Object.freeze<TavernSpellDefinition>({
  id:S15_REPAIR_JOB_ID,cardId:"BG36_624",name:"维修作业",tier:3,cost:2,
  description:"使一个随从获得+4/+8。",effect:"repairJob",target:"anyMinion",effectSupport:"complete",
});
export const S15_V96_ADDITIONS=Object.freeze<readonly MinionDefinition[]>([
  {
    id:S15_RESCUE_BOT_ID,cardId:"BG36_854",goldenCardId:"BG36_854_G",name:"救援机器人",
    tier:4,tribe:"mech",tribes:["mech"],attack:4,health:1,taunt:true,
    printedMechanics:["TAUNT","BATTLECRY","DEATHRATTLE"],
    description:"嘲讽。战吼，亡语：获取一张维修作业。",
    goldenDescription:"嘲讽。战吼，亡语：获取2张维修作业。",
    battlecry:[{kind:"gainTavernSpell",definitionId:S15_REPAIR_JOB_ID,count:1,goldenMode:"doubleCount"}],
    deathrattle:[{kind:"gainTavernSpell",definitionId:S15_REPAIR_JOB_ID,count:1,goldenMode:"doubleCount"}],
    effectSupport:"complete",collectible:true,
  },
]);
