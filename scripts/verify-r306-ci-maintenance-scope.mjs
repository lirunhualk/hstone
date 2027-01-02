import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
const parent="f172d37d74eb3433d449c57999519323203aabe0";
const expected=["docs/ai-experiments/r306/README.md","docs/ai-experiments/r306/parent-compaction-proof.json","scripts/compact-validation-workflow.py","scripts/verify-r306-ci-maintenance-scope.mjs"];
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:8*1024*1024}).trim();
assert.equal(git("rev-parse","HEAD^"),parent);
assert.deepEqual(git("diff","--name-only",parent,"HEAD").split("\n").filter(Boolean),expected);
assert.equal(git("diff","--name-only",parent,"HEAD","--","app","lib","public","package.json","package-lock.json",".github/workflows","scripts/ai-seed-ledger.ts","tests"),"");
console.log("R306_CI_MAINTENANCE_SCOPE_OK exactly four non-runtime paths; no app, rule, AI, save, seed, package, test or deployment workflow changes");
