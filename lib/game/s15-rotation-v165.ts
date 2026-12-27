import {hasV166Rules} from "./s15-rotation-v166.ts";
/** Build 260747 Elemental of Surprise is generated-only, not an ordinary pool print. */
export const S15_V165_ROSTER_VERSION="battlegrounds-36.0.3-247416-s15-mix-v165";
export const S15_GENERATED_SURPRISE_ID="BG26_175";
export function hasV165Rules(version:unknown):boolean{return version===S15_V165_ROSTER_VERSION||hasV166Rules(version);}
