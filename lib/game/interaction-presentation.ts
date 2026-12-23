import {getMinionDefinition} from "./content.ts";
import {isBotanistChoiceDefinitionId} from "./s15-rotation-v71.ts";
import type { PendingInteraction } from "./types.ts";

/**
 * Full-screen choice panels own their input, while board-target interactions
 * deliberately keep legal minion buttons operable for mouse, keyboard and
 * touch.
 */
export function interactionRequiresModalBackdrop(
  interaction: PendingInteraction | null,
): boolean {
  return (
    interaction !== null &&
    interaction.kind !== "target" &&
    interaction.kind !== "magnetizeTarget"
  );
}

/** Choice tokens keep their CardIDs; displayed amounts follow the saved source print. */
export function botanistChoiceAmounts(definitionId:unknown,multiplier:1|2):{attack:number;health:number}|null{
  if(!isBotanistChoiceDefinitionId(definitionId))return null;
  const effect=getMinionDefinition(definitionId).onPlayChoice;
  return effect?.kind==="tavernSpellBuff"?{attack:effect.attack*multiplier,health:effect.health*multiplier}:null;
}
