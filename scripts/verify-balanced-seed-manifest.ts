/** Verify a locked initialization-only manifest before creating any play arms.
 * A consumed/sealed envelope remains inaccessible through this entrypoint.
 */
import {createHash} from "node:crypto";
import {LIVE_ROSTER_VERSION,type PlayableRosterVersion} from "../lib/game/content.ts";
import {selectBalancedTribeSeeds} from "./select-balanced-tribe-seeds.ts";
export function verifyBalancedSeedManifest(json:string,expectedSha256:string,rosterVersion:PlayableRosterVersion=LIVE_ROSTER_VERSION){
  if(!/^[a-f0-9]{64}$/u.test(expectedSha256)||createHash("sha256").update(json).digest("hex")!==expectedSha256)
    throw new Error("balanced manifest SHA256 mismatch");
  const manifest=JSON.parse(json);
  const req=manifest?.request;
  if(manifest?.protocol!=="hstone-initial-tribe-v1"||manifest?.onlyInitialPublicTribes!==true||manifest?.playedGames!==0||
    manifest?.rules?.rosterVersion!==rosterVersion||!req||typeof req.salt!=="string"||
    !Number.isSafeInteger(req.candidateCount)||req.candidateCount<1||req.candidateCount>4096||
    !Number.isSafeInteger(req.selectCount)||req.selectCount<2||req.selectCount>512||req.selectCount>req.candidateCount){
    throw new Error("invalid manifest protocol, source roster, or bounded request");
  }
  // Repeat only initialization of a fresh envelope; no recruit/combat or
  // privately observed shop/hero/hand features affect the selection.
  // The selector enforces ledger access for the entire block and candidates.
  const current=selectBalancedTribeSeeds({blockStart:req.blockStart,blockSize:req.blockSize,salt:req.salt,candidateCount:req.candidateCount,selectCount:req.selectCount,rosterVersion});
  if(JSON.stringify(manifest)!==JSON.stringify(current))throw new Error("balanced manifest does not reproduce exactly");
  return {schedule:current.selected.map(r=>r.seed),manifestSha256:expectedSha256,rules:current.rules};
}
