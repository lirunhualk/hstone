# R299: Blessing Portrait / Greater Quilligraphy Set retirement

The 36.4.2 [Blizzard patch](https://hearthstone.blizzard.com/en-us/news/24296231)
explicitly removes the Lesser Blessing Portrait. The 37.0.2
[Blizzard patch](https://hearthstone.blizzard.com/en-us/news/24307311)
explicitly removes the Greater Quilligraphy Set. No subsequent return was
found in the official 37.2 / 37.2.2 notices. The fixed 260747 bilingual
records retain their definitions with the exact IDs and tiers
`BG32_MagicItem_894` (Lesser) and `BG30_MagicItem_410t2` (Greater);
definition existence is not evidence of return to the eligible pool.
The historical local prices are 0 and 1 gold; the fixed print still shows
2 and 0, respectively. We do not retroactively adopt those numbers for
retired definitions or old games. The separate Lesser Quilligraphy Set
`BG30_MagicItem_410` keeps its existing eligibility and behavior.

Version v248 filters only these two canonical Trinket IDs at the existing
version-aware eligibility boundary. The registered cards, historical
v247 and older rules, ordinary minion/spell pools, all effect resolution,
the formal AI v6, Pages release workflow and strict saved state rules
are preserved. New forged pending/owned/alias references therefore fail
through the existing validator and native eligibility rules; legal old
pending and owned references still restore.

The current AI freeze hypothesis was examined before any sample: native
`bestShopIndex` already ranks ordinary full-board candidates by the
actual `aiReplacementPlan`, returning negative infinity when unavailable.
The initially suggested impossible top-versus-usable-subrank window was
abandoned with zero seed consumption; no policy change or strength claim.

## Actual controls

A controlled seed 2 genuinely has Murlocs and Quilboars in the initial
lobby. All purchased fixture bodies use native refresh/buy/play and
physical stock is returned before clearing the shop. In the exact v247
parent the historical Blessing appears in ordinary Lesser and Orb slot 1,
Cube and Unknown slot 10. Quilligraphy appears in ordinary Greater,
Trip, Clock and Unknown Greater slot 9. Each genuine choice resolves and
restores; the old alias tier rules remain: Cube only Lesser,
Souvenir and Trip only Greater.

A real old Blessing is acquired and cast on a Murloc: the three board,
one shop and one held Murloc each gain +2/+2, all nonmatching bodies
remain unchanged, and the next turn grants a different physical spell.
A real old Quilligraphy purchase resolves one actual Avenge(4) and
increases persistent Blood Gem stats 1/1 to 2/2. The same old Trip
alias works. Full-hand denial and strict new forged selection/ownership
are independently controlled. Six final native tests and 82 old-plus-new
focused tests passed. The initial old alias fixture incorrectly tried
to create Greater-only aliases for a Lesser target; its native rejection
is archived, corrected using the actual tier constraints. Two pre-freeze
TypeScript narrowing failures and the subsequent successful typecheck
are preserved. All corrections preceded the frozen natural run.

## Frozen protocol

The protocol contains the exact source hashes, manifest and native test
receipt. The whole block 104530001–104532000 was allocated to one fixed
24-game natural audit (20 new and 4 historical), independent of the
controlled fixtures and all earlier studies. No resampling, selection or
post-outcome change. The native observer reports actual ordinary/Orb
offers and phase-boundary ownership/pending; it is not universal event
provenance and does not infer actual payment from an offer or a choice.
Each phase checks whole state against uninstrumented native progression,
strict normalized historical save evidence and, for historical runs,
the exact frozen parent. No hidden future observations enter the policy.

### Actual natural result

24/24 games completed, with 858/858 exact phase parity and supported
save checks. In the new 20 games (708 phases), all 318 actual recorded
offers across seven formal profiles excluded both retired IDs; no owned
or pending retired ID appeared at a phase boundary. In the historical
four games (150 phases), the exact prior engine matched every phase;
there were 63 actual offers, with one affordable but unselected
Blessing Portrait and zero Quilligraphy offers. Neither was acquired
naturally in this small historical sample. This supports the actual pool
and compatibility checks, not an AI strength comparison. Controlled
legal acquisition and triggered effects are distinct from natural
exposure.

Both offline archive verifiers passed without replay. Complete raw
SHA-256 526114353003f44b52dd7e896d76c2c468b4128332eca15f2fa430310efaac4a;
gzip SHA-256 620ab26a45cf91cf4124a6d2698aaa8f0b1829917d1e5fb9641e9f1917b4ca54;
report SHA-256 2859e6ed2615bb834396ce0277134a9867702797b87f6e32fc2029334ab4af9a.

Independent real browser verification completed all 12 combinations of
two card tiers, previous/current version, and 1368/1024/390 widths.
Actual old Blessing purchases cost zero, real targeted spell casts
affected exactly three matching board bodies, one shop body, and one
held body, with the next turn's fresh gift. Actual old Greater
Quilligraphy cost one gold, triggered one Avenge(4), and retained
permanent +1/+1 Blood Gem improvement. The six new scenes offered and
acquired legal replacements at one or two gold and no retired card.
There were 39 exact whole-state reloads, 24 observed writes, and genuine
touch targets and combat continuation. The original screenshot hashes
and all 12 rows are retained in local-browser.log.txt.
