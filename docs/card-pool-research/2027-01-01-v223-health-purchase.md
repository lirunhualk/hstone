# v223: Health purchase Lesser Trinket prices (R262)

## Fixed evidence and scope

Only two already implemented, current-pool, demon-associated Lesser Trinkets:
- 朝圣小鬼标签 / Pilgrimp Sticker (BG32_MagicItem_821): 2 → 3 Gold.
- 集市标签 / Bazaar Sticker (BG32_MagicItem_822): 0 → 2 Gold.

Fixed 247416 and 260747 English and Simplified Chinese HearthstoneJSON identities and exact texts are in the evidence file. The effects are unchanged in both languages. The exact newer cost is supported by the print snapshot, not an independently located specific Blizzard patch. The actual existing admission, payment currency/discount precedence, nonlethal Health purchase, armor-first damage, successful-counter-only progress, next-turn reset, free replacement alias and ordinary inventory are unchanged. Older saved versions keep their previous fee; only v223 and later inherit these fee changes. Formal AI remains v6.

## Independent controls

Four groups passed: exact versioned price-only definition diff and unchanged pools across original seasons; legal charge and no grant on insufficient Gold on all eight controlled physical seats; original positive Health charge (including Armor), refusal at insufficient Health and full hand, literal Gold vs Health quote and real next-turn reset; native Mystery Cube free replacement (not a paid purchase) and actual eligible Health payment. The original first control run failed because the post-refresh test assumed every Tavern Spell was normally Gold-priced: a native intrinsically Health-priced spell is not. Restricting the control fixture to the ordinary Fortify spell corrected the fixture, not the rules. All four passed with the original native health-purchase regression and TypeScript. Browser model preparation likewise observed a starter free discount on the spell and cleared that controlled fixture's free/discount credits before verifying actual positive 1 Health; Demon is 3 Health. Browser acceptance requires 12 actual contexts (both cards, v222/v223, 1368/1024/390), with genuine choice, positive Health purchase, state/ARIA and title progress, actual next turn, artwork, four complete serialized reloads each. No simulated browser claims.

## Frozen independent natural block, no replay

Manifest SHA 7aec45b5e30ec8641c944000f85f8e0ac501734b74aa8832388354fe6c652062. Entire interval 104150001–104152000 consumed (CI 53000999730). 20 new games / 738 phases and 4 old games / 128 phases; all terminal, no truncation, 866 exact native observer parity and save validations, old trajectories exact original v222 parent. Raw SHA fd41e646c7550c94c0d3808e222efe8b97a34ba4ad3e6ab28f19823f51b93fa7; report SHA d96d9ab2d2971980c2f6bcb815c4fe2eff50ea0a4e456c861ec867d198a2d387; gzip SHA 0b8526fdffc31348d1e0245e7d9d96fbc51d5d7a920749b734a844afb7dd0a5e. Exact native and independent archive verification, no re-sampling.

| Version | Card | Affordable | Chosen | Actual acquired | Acquisition Gold | Original Health purchases | Quoted Health | Net Health+Armor |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| v223 | Pilgrimp | 4 | 1 | 1 (free) | 0 | 2 | 4 | 4 |
| v223 | Bazaar | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| v222 | Pilgrimp | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| v222 | Bazaar | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

The new Pilgrimp acquisition was an actual free source on the deathrattle profile. Two genuine positive Health purchases consumed the per-turn counter, with no Gold debit. No naturally measured paid trinket acquisition or Bazaar selection; paid fee behavior is controlled evidence, not claimed natural outcome. Actual receipt at the native Health payment point and successful counter increment is not exclusive causal attribution when other effects would also price a card in Health. The zero-quote/actual net payment/restore cases are separate; none occurred in this sample. No future/hidden information, selection by result, retuning, OOS claim or AI policy upgrade.
