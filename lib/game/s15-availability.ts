/** Live service-side availability overlay, not a rewrite of the pinned client
 * flags or of any saved match roster. The international list is not proof of
 * China-specific service parity; conservatively defer these incoming prints.
 */
export const S15_SERVICE_AVAILABILITY = Object.freeze({
  checkedDate: "2026-12-23",
  effectivePatch: "37.2.2",
  source: "https://us.forums.blizzard.com/en/hearthstone/t/bans-what-and-where/151289/1",
  chinaParityVerified: false,
  bans: Object.freeze([
    Object.freeze({ pool: "ordinary", cardId: "BG37_321", dbfId: 136106,
      goldenCardId: "BG37_321_G", name: "Cunning Chameleon", since: "2026-12-11" }),
    Object.freeze({ pool: "timewarp", cardId: "BG37_Giant_233", dbfId: 136304,
      goldenCardId: "BG37_Giant_233_G", name: "Timewarped Looter", since: "2026-12-11" }),
  ] as const),
});

/** For newly migrated S15 candidates; never use to invalidate an old save. */
export function isS15MigrationCandidateAvailable(cardId: string, pool: "ordinary" | "timewarp"): boolean {
  return !S15_SERVICE_AVAILABILITY.bans.some(ban =>
    ban.pool === pool && (ban.cardId === cardId || ban.goldenCardId === cardId));
}
