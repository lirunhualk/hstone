/** Exact inverse scope: R267 changes only the play-lock predicate and one
 * existing recruit feedback label. Native rules/save, timings and queue stay
 * byte-identical to the released parent. No browser or state is simulated. */
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const parent="79246f3eb25a15c6f224e9d7cb7de3f8ec8a3102",app="app/GameClient.tsx";
const old=f=>execFileSync("git",["show",parent+":"+f],{encoding:"utf8",maxBuffer:8*1024*1024}),now=f=>readFileSync(f,"utf8");
const oldPredicate=`  const recruitPlayBlocksInteraction =
    activeRecruitPresentation?.events.some(
      (event) =>
        event.kind === "cardMove" && event.motion === "hand-to-board",
    ) ?? false;`;
const newPredicate=`  // A pending hand play may start between a touchend and its click while
  // an earlier purchase still heads the queue. Keep the existing play lock
  // continuous from enqueue through completion, not just at the active head.
  const recruitPlayBlocksInteraction = recruitPresentationQueue.some(
    (presentation) =>
      presentation.events.some(
        (event) =>
          event.kind === "cardMove" && event.motion === "hand-to-board",
      ),
  );
  const queuedRecruitPlayPending =
    recruitPlayBlocksInteraction &&
    !activeRecruitPresentation?.events.some(
      (event) =>
        event.kind === "cardMove" && event.motion === "hand-to-board",
    );`;
const oldFeedback=`          <span>{activeRecruitPresentation.announcement}</span>
        </div>`;
const newFeedback=`          <span>{activeRecruitPresentation.announcement}</span>
          {queuedRecruitPlayPending && (
            <span data-testid="queued-play-wait">入场动画排队中，稍候</span>
          )}
        </div>`;
const before=old(app),after=now(app);assert.equal(before.split(oldPredicate).length,2);assert.equal(before.split(oldFeedback).length,2);assert.equal(after,before.replace(oldPredicate,newPredicate).replace(oldFeedback,newFeedback));assert.equal(after.replace(newPredicate,oldPredicate).replace(newFeedback,oldFeedback),before);
for(const f of ["app/game.css","lib/game/recruit-presentation.ts","lib/game/engine.ts","lib/game/ai.ts","lib/game/save.ts","lib/game/content.ts","lib/game/hero-powers.ts","scripts/verify-gallywix-savings-browser.mjs"])assert.equal(now(f),old(f),f);
console.log("R267_QUEUED_PLAY_ONLY_EXACT_INVERSE_OK", {parent,unchangedNative:true,unchangedTimersAndQueue:true,unchangedHistoricalGallywix:true});

const evidence=JSON.parse(now("docs/queued-play-lock-browser-qa-2027-01-01.json")),sha=x=>createHash("sha256").update(x).digest("hex");
assert.equal(evidence.parentCommit,parent);assert.equal(evidence.parentAppSha256,sha(before));assert.equal(evidence.candidateAppSha256,sha(after));
const versions=["v226","v225"],contexts=[1368,1024,390].flatMap(w=>versions.map(v=>[w,v]));
for(const mode of ["parent","candidate"]){const group=evidence[mode];assert.match(group.rawLogSha256,/^[a-f0-9]{64}$/);assert.deepEqual(group.rows.map(r=>[r.width,r.version.split("-").at(-1)]),contexts);
 for(const r of group.rows){assert.equal(r.firstFeedback.action,"shop-to-hand");assert.equal(r.firstFeedback.grid,false);assert.equal(r.secondFeedback.action,"shop-to-hand");assert.equal(r.secondFeedback.grid,false);assert.equal(r.queued.action,"shop-to-hand");assert.ok(r.queued.queue>=2);assert.equal(r.queued.grid,mode==="candidate");assert.equal(r.queued.hand,mode==="candidate");assert.equal(r.active.action,"hand-to-board");assert.equal(r.active.grid,true);assert.equal(r.settled.queue,0);assert.equal(r.settled.grid,false);assert.ok(r.trace.find(x=>x.action==="hand-to-board").t>r.queued.t);
  if(mode==="candidate"){assert.equal(r.queued.queuedText,"入场动画排队中，稍候");assert.ok(r.trace.filter(x=>x.queue>0).every(x=>x.grid&&x.hand));const clicks=r.attemptEvents.filter(x=>x.type==="click");assert.equal(clicks.length,3);assert.ok(clicks.every(x=>x.trusted&&x.grid&&x.testId==="game-shell"));assert.equal(r.actualBuyCount,3);assert.equal(r.actualPlayCount,2);assert.equal(r.actualSellCount,1);assert.equal(r.sellFeedback.action,"board-to-bob");assert.equal(r.sellFeedback.grid,false);assert.equal(r.exactReload,true);assert.match(r.blockedShot,/^[a-f0-9]{64}$/);}
 }
}
console.log("R267_REAL_PARENT_AND_CANDIDATE_ARCHIVE_OK", {parentContexts:6,candidateContexts:6,blockedTrustedClicks:18});
