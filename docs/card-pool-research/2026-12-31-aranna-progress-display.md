# R256 — Aranna's real attack progress, not a fixed “14 remaining”

Direct player report: 恶魔猎手训练 keeps reporting 14 remaining after friendly attacks. Fixed 247416/260747 en-US and zh-CN both specify 14 friendly attacks and the first minion bought per turn free; no mechanical update is indicated.

Reproduced on exact v219 parent e7c239df4fefc986893c57bc78ae9c8e71cbd8dc: actual offered Aranna hero selected (controlled fixture seed 153088, not a benchmark), real minion purchase/play, two genuine full combat event streams containing seven friendly and seven opposing attacks each. The persisted authoritative counter decremented 14 → 7 → 0 and the next recruit's first purchase quote was zero. The stale static skill description still contained “还剩14个！” at both states because the existing dynamic hero progress switch omitted this effect.

Only presentation changes:
- retain the printed threshold and first-buy rule, remove the static remaining suffix;
- render actual remaining friendly attacks from `arannaAttacks`, or available/used from `arannaFreeBuyUsed`;
- show the concise progress in the existing bounded passive HUD row at desktop and compact widths; retain the complete threshold, rule and progress in accessible name, hover title and lobby detail. No new CSS, wider UI mechanism, version bump, AI, save or combat changes.
- exact inverse scope proof compares the entire source against the parent, and the original R251 lock proof is retained on the exact prior checkout.

Current v219 and historical v218 native controls passed: actual hero offer/choice, friendly vs opposing attacks, zero-clamp, save serialization/reload, actual first zero-gold purchase then normal cost, and next-turn reset. No missing counters or old saves are fabricated or reinitialized. An uninterrupted real browser fixture consumes four actual battles (14 → 7 → 4 → 2 → 0), then actual free/paid purchases and next-turn reset, with genuine reloads and actual readable status/title/ARIA checks at three viewports for both versions. The browser is initialized once with a controlled symmetric board; no midgame reseeding, future RNG alteration or fake battle events. No natural evaluation seeds consumed and no AI-strength claim.

The first local scope verifier encountered an ENOBUFS when reading the existing 2MB engine Git object; only its read buffer was increased, all byte equality checks retained. The actual old and new fixed source and full verification gates are retained.
