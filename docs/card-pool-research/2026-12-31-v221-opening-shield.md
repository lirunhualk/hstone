# v221: opening Divine Shield Trinket price sync

Fixed 247416 and 260747 HearthstoneJSON enUS/zhCN records and exact source hashes are preserved in the evidence JSON. Both are implemented, currently active in the existing mixed-mode pool. Historical [Blizzard 30.2 patch notes](https://hearthstone.blizzard.com/en-us/news/24122902) establish Holy Mallet's edge-shield rule; current specific fee patch was not independently located, so the latest prices are attributed solely to the fixed bilingual 260747 printed records.

| Card | v220 and earlier | v221 | Existing native effect |
|---|---:|---:|---|
| 神圣重槌 (BG30_MagicItem_902, Lesser) | 1 | 0 | Start of combat, grant physical leftmost and rightmost Divine Shield (one distinct target for a singleton). |
| 防护戒指 (BG35_MagicItem_711, Greater) | 3 | 2 | Start of combat, randomly grant up to four distinct living friendly Pirates Divine Shield. |

No other Trinket, ordinary pool, identity, hero, AI v6 policy, save schema or effect changes. Old saves retain their price. Detached native observers record true offers, acquisitions and exact combat opening targets including existing shields, special retained keywords and ghost status without changing game decisions or consumption.

## Fixed controls and natural evidence

Five frozen native test groups passed; actual eight physical controlled seat choices, price and insufficiency, exact old/new ordinary pools and all other definitions; singleton/edge Mallet, Ring max four distinct living eligible Pirates including true dual-type, excludes non-Pirate, ordinary shields combat-local, actual Greater Souvenir two copies, actual Lesser Mystery Cube free alias. First prelaunch Cube fixture lacked a Dragon and failed eligibility; actual dual Dragon/Pirate BG27_005 corrected it before any natural samples, without changing production or assertions. Types pass. Separate supplemental actual ghost control added after the frozen run because sample had no ghost openings: both versions and both trinkets paid/acquired natively, then eliminated before real ghost fight; exactly two actual valid shield events and full ghost board unchanged, no retention. This separate test does not modify frozen original five tests or their hashes.

Unconditional frozen 104130001–104132000 natural sample ran once on standard CI 52983195619. All 24 completed game over: 20 new, 738 phases; four old, 150 phases. 888 native observer parity/valid save checks, all old phases equal exact frozen parent. No replay or sample filtering. Raw SHA fea6ef73aa6a7c6491c56648a77025443a0750ff0b07cd87672ece8399915122, independent and original replay-free archival verifiers passed.

New Mallet: 9 affordable offers, 9 chosen and acquired with native free-source zero charge; 92 actual opening invocations, 184 eligible targets, 157 actual new shields and 3 existing native special retention occurrences. Five formal profiles (economy/triple/tempo/powerLevel/deathrattle). New Ring: 5 affordable offers, one selected/acquired, native source free (do not interpret as positive paid acquisition); 11 actual openings, 33 eligible targets, 33 new shields, no retention. One formal profile (triple). Old sample: Ring one affordable unselected offer, no Mallet exposure, no opening invocations. No ghost opening naturally observed. Exact controlled positive payment/old rate and ghost behavior are distinct evidence, not a natural choice or policy-strength claim. Formal AI v6 remains unchanged. Original R259 interrupted14 and completed24 remain separately preserved, both intervals retired; new interval also retired.

## Full release validation

Real old/new two trinkets × three widths, genuine choice/confirmation, actual card art and displayed fee, actual opening combat shield event targets and continue, same-origin exact whole-state reloads. All 60 previous real contexts and existing native/lint/typecheck/build, exact historical source proofs and replay-free journals must pass before normal non-force main and Pages.
