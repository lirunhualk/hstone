# v144 – natural Mission triple progress retention

## Rule evidence and scope

The Hearthstone Battlegrounds Team [S15 Developer Insights, 2026-11-23](https://us.forums.blizzard.com/en/hearthstone/t/developer-insights-battlegrounds-season-15/168633) explicitly says that Mission rewards are one-time, require the minion to be in play, and a natural Triple resets completed Missions while retaining partial progress. The previous local engine gave a newly created Golden card an empty Mission counter even for unfinished progress. That contradicts the published rule; v120/v122 regression tests had encoded the historical behavior.

- v144 makes the new rule active for future normal games, with exactly the same minion and Tavern spell roster, retirements, fixed build 260747 and Tier-7 pool as v143. Historical v143 and earlier saves remain version-pinned; no lost historical progress is reconstructed or fabricated.
- All eight implemented quantitative Mission kinds retain the greatest unfinished progress from matching consumed prints. This is a conservative local aggregation choice because official text does not specify combining several partially progressed originals, and overlapping board events often increment each copy simultaneously. Previously completed copies cannot contribute to a fresh completed Golden Mission. The reward is not issued just because the Golden card is created in hand.
- The two binary Mission kinds (end-turn attack threshold and survive combat) need no progress counter. Natural triple opens a new Mission, while ordinary in-place Golden conversion retains the physical instance and completion state.
- Existing buy ordering remains: eligible Artisan board sources observe the successful third-copy purchase before combination; rewards already earned on this purchase are still owed. After playing the Golden card, it observes later legal purchases and pays the Golden reward once. Combat partials continue on their original persistent counter. Player and AI use the same natural triple reducer. No AI policy changes.
- Legacy cards without a typed Mission definition are not silently relabelled as new S15 prints. This is not a claim of complete official S15 card-pool migration.

The current official [37.2.2 notes](https://hearthstone.blizzard.com/en-us/news/24323167) / [China notes](https://hs.blizzard.cn/news/24323167/index.html) remain the latest balance notes found in this check. No new live print is being asserted. The pinned EN HearthstoneJSON build 260747 ETag matches latest at the time of check. Bilibili observations from earlier rounds do not determine game rules.

Implementation uses `hasV143Rules` for inherited v143 rule/pool/validation branches, with a separate exact v144 rule gate. Future rotations must include both v144 inherited rules and the Mission retention rule explicitly; old versions must remain reproducible. A future refactor should replace growing version disjunctions with a version capability registry under deterministic compatibility tests.

## Verification protocol (frozen before execution)

- Actual buy/hand/board/reload tests for each of eight quantitative missions, comparing historical v143 with v144; overlap, completed+unfinished, all-completed, visible remaining counter, legal hand capacity, no early payouts.
- Actual Artisan pays two discoveries after the next eligible purchase; Crawler Golden final death awards +20 Undead army Attack only once; AI natural buy/triple uses shared reducer; in-place Golden preserves both partial and completed status. Cannoneer and Free Travel Winner binary tests run for both historical and v144.
- Compare all three modes' initial state, roster, spell definitions, eligibility and Tier-7 definitions; full checks and Pages build; isolated browser UI purchase/reload/play for each of v143/v144 at desktop and smaller viewport.
- Fresh paired natural full-lobby smoke: seeds **102730001–102730016**, exact same versions/roster except the changed rule and no AI change. Cap 80 phases per run; report all runs, normalized equality prefix, final hashes and any first visible difference; never interpret rankings as AI strength evidence. Golden ownership snapshots alone do not identify true triples. Original v143 source independently checked for first two same-run baselines.

## Natural smoke results

[Machine-readable evidence](2026-12-26-v144-smoke.json): 16/16 complete paired games (32 total); 558 phases in each version; **558/558 normalized phases identical**, no first divergence. Seven golden Mission instances were visible in v144 ownership snapshots, but none demonstrated a new rule-dependent divergence. The two source-baseline v143 games matched their original R136 trajectory hashes exactly. This negative natural coverage is why controlled native reducer/AI and browser tests are necessary; it is not a strength result or an estimate of the frequency of unfinished triples.

Pool SHA-256 (unchanged) `a336ffc31a1fb23bd9a49195f8f90db2f43afdb2c0b1a8283fc0bbeb6bbe4f0b`. Pinned and latest HJSON ETags agree for both EN (`53d7d00b5c2cdfa1c0aa42debe4d4478-2`) and zhCN (`2030b4fa8e3869450949ce9caf76f1eb-2`); no newly observed data build. All 16 seeds are retired, next unallocated block starts at 102740001.

[Browser evidence](2026-12-26-v144-browser.json): static Pages export in Chromium 158, desktop 1368×912 and smaller 1024×768. Actual shop purchase with two owned copies at 13/15 creates Golden in hand immediately. In new v144 it shows two deaths left and retains 13/15 through reload and play; old v143 preserves its historical reset behavior. All four isolated sessions completed with no page errors. Card art was stubbed intentionally for focused UI testing; no live user storage was read or modified.

Full verification: 3,271/3,271 tests passed, asset guard passed, ESLint zero errors (five pre-existing warnings), TypeScript, Vinext build, Pages static build and all four browser checks passed.
