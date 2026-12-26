# R154 — Native health-priced recruitment and late terminal resources (v156)

**Decision: no AI promotion, no gameplay or card-pool change.** Formal AI v6 and actual v156 rules remain unchanged. The strict late exposures do not clear the predeclared gate for either branch.

## Protocol and evidence

- Deployed baseline `ce76ca2ddf2a5d323d24f8fd32bb8fb57f316c52`; same pool hash `f021220ebd2d952fda1989412008f4454b60ace740bd245e37186befdb921db2`.
- Freeze before natural launch: [protocol](2026-12-27-health-resource-v1-protocol.json), SHA256 `8627cf5e8b416d731c8e3d399baea60a4ef258892e68fbd1a0589ab94ff32df3`. Exactly 48 new natural games, seeds 102910001–102910048; retired in the ledger, not available for candidate selection or future holdout. All 1,726 observed phases match the uninstrumented deployed engine by exact serialized state SHA256, including initial and terminal state. No hypothetical shop roll or opponent-private feature is used.
- Actual native payment hook records physically charged resource, including raw damage history and board target changes immediately after damage, separately from visible quotes. A positive charge is not necessarily net health lost. Quote records are current visible decisions only; they do not assert subsequent purchases or successful shop rolls.
- At round 9+ a strict terminal opportunity requires zero gold, a full board, free hand space, an unprotected and unfrozen shop, live Rewinder, no active Dream pulse, native survival and an actual current affordable quote; the refresh must retain a finite charge and expose immediate board growth. Hasty Excavation requires the actual native floor rejection, and its physical offer is excluded if later bought by the same seat. The two branches independently require **12 distinct seat-turns, 8 games, 4 profiles, and 8 distinct physical offer/source lifetimes**. Repeated observations of one source across rounds are not independent physical lifetimes.
- The three controlled native fixtures pass: zero-gold actual stop vs real human refresh, actual paid refresh with rewind and Pain growth, and low-HP Hasty floor rejection vs healthy actual payment. The observer does not affect the plain game in these fixtures.
- Evidence artifacts: [raw](2026-12-27-health-resource-v1-raw.jsonl.gz), [report](2026-12-27-health-resource-v1-report.json), [offline independent aggregation](../../scripts/summarize-ai-health-resource.py). The raw uncompressed SHA256 is `b3c46bf957447bd7498986e8d80c6b1010c82dd444a62d01ecfe4a677f06e894`. The original executed runner is retained as [gzip source](2026-12-27-health-resource-v1-executed-source.ts.gz), SHA256 after decompression `ead66edf01d2bf799cedc2a590f35e1225782fb94b67e9b8e70e86ca17b058bc`. The checked-in runner differs only by a type annotation for `rows` added after launch to satisfy TypeScript. Node type-stripped output is identical after whitespace normalization. The original frozen protocol was not rewritten and the seeds were not repeated.

## Results

48 completed games (27 Demon-enabled); 4,793 formal-AI recruit turns, of which 2,725 are in Demon-enabled games and 1,213 at round 9+ within those games. 439 seat-turn rows had relevant health quotes or charges. The actual payment hook recorded 402 positive charges: 99 refresh, 299 spell, 4 minion. Each positive receipt's actual history delta matches the charged amount and matches its native purchase or refresh record. These are not 402 independent games.

| Native charged resource | Actual charges | Round 9+ charges | Zero net health + armor cost | On-board Pain target events / cumulative attack and health gain |
| --- | ---: | ---: | ---: | --- |
| Prince Malchezaar `s15-BG26_524` | 99 | 51 | 22 | 18 / +18, +36 |
| Hasty Excavation `tavern-spell-hasty-excavation` | 204 | 70 | 13 | 21 / +69, +138 |

The Hasty paid amount totals 607 health (discounts can reduce the printed three), so the actual receipt rather than printed cost is the denominator. Pain's actual target gain is not assumed to occur on every charge. The other 99 actual payment receipts include health-priced purchases due to native circumstances, not solely the two focal cards.

| Strict terminal resource | Distinct late seat-turns | Games | Profiles | Physical lifetimes | Gate |
| --- | ---: | ---: | ---: | ---: | --- |
| Hasty | 1 | 1 | 1 | 1 | fail |
| Finite health refresh | 3 | 2 | 2 | 2 | fail |

The refresh source in seed 102910033 reappears on rounds 10 and 14: same physical life, not two independent sources. A single narrow missed payment is not evidence that converting to a new scoring rule improves placement across seven profiles. Do not loosen a gate after seeing these results. If a later independent sample motivates a candidate, require actual legal sequence and independent same-pool seven-profile OOS promotion evidence; otherwise pursue a more widely exposed mechanism.

## Sources and verification

Official [37.2 season preview](https://hearthstone.blizzard.com/en-us/news/24316976/an-early-look-at-patch-372-battlegrounds-season-15-2v2-tavern-brawl-and-more) confirms Pain Promoter's damage-linked growth. [37.2.2 official notes](https://hearthstone.blizzard.com/en-us/news/24323167) (Dec 10) describe a holiday balance-change pause; no newly verified rotation in this audit. Bilibili search surfaced current season material and [mixed-date search results](https://search.bilibili.com/zh-Hans/all?keyword=%E9%85%92%E9%A6%86%E6%88%98%E6%97%97%E6%81%B6%E9%AD%94%E9%98%B5%E5%AE%B9%E5%88%86%E6%9E%90), but no verified direct current Demon-specific video/action timestamp for the health-payment branch; not used as action labels or card-rule proof.

Full local `npm run check`: 3,392 passing, zero failing, lint zero errors (five existing warnings), typecheck and production build passed. No new content rules or UI behavior changed.
