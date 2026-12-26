import { S15_V143_ROSTER_VERSION } from "./s15-rotation-v143.ts";

/** Same card pool as v143; natural Mission triples retain unfinished progress. */
export const S15_V144_ROSTER_VERSION = "battlegrounds-36.0.3-247416-s15-mix-v144";

/** v144 inherits all v143 card and combat rules except the new Mission rule. */
export function hasV143Rules(version: unknown): boolean {
  return version === S15_V143_ROSTER_VERSION || version === S15_V144_ROSTER_VERSION;
}
