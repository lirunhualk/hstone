/** Local Vault interaction correction; identical v174 ordinary card roster. */
import {hasV176Rules} from "./s15-rotation-v176.ts";
export const S15_V175_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v175";
export function hasV175Rules(version:unknown):boolean{return version===S15_V175_ROSTER_VERSION||hasV176Rules(version);}
export const VAULT_SYSTEM_EVENT_ID="system-event-vault";
export const VAULT_PENDING_ROUND_COUNTER="vaultPendingDiscoverRound";
