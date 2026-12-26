/** Read the fixed 260747 XML-derived evidence and current mixed pool. This
 * does not fetch data or turn every historic printed ID into a live offer. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {tavernSpellDefinitionsForSeason} from "../lib/game/tavern-spells.ts";
import {S15_V157_ROSTER_VERSION,squirkyCanImproveSpell} from "../lib/game/s15-rotation-v157.ts";
const source=JSON.parse(readFileSync(new URL("../docs/card-pool-research/2026-12-27-v157-squirky-card-evidence.json",import.meta.url),"utf8"));
const definitions=tavernSpellDefinitionsForSeason("frostlamp-v2",S15_V157_ROSTER_VERSION);
assert.equal(definitions.length,source.localV156SpellAudit.length);
const exceptions=[];let eligible=0;
for(const def of definitions){
  const row=source.localV156SpellAudit.find(c=>c.id===def.id);
  assert.ok(row);assert.equal(def.cardId,row.cardId);assert.equal(def.effect,row.effect);
  const allowed=squirkyCanImproveSpell(def);
  eligible+=Number(allowed);
  if(allowed!==row.client4254)exceptions.push({id:def.id,allowed,client4254:row.client4254});
}
assert.equal(eligible,40);
assert.deepEqual(exceptions,[{id:"frostlamp-kindling",allowed:true,client4254:false}]);
console.log(JSON.stringify({localSpells:definitions.length,eligible,tagged:eligible-exceptions.length,exceptions},null,2));
