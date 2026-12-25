import assert from "node:assert/strict";
import test from "node:test";
import {startStratum,boardSource} from "../scripts/diagnose-ai-high-tier-starts-v1.ts";

test("decision-start strata are disjoint and do not infer from end tier",()=>{
  assert.equal(startStratum(8,4),null);
  assert.equal(startStratum(9,4),"R9-11 T4");
  assert.equal(startStratum(11,4),"R9-11 T4");
  assert.equal(startStratum(11,5),null);
  assert.equal(startStratum(12,4),null);
  assert.equal(startStratum(12,5),"R12+ T5");
  assert.equal(startStratum(12,6),"R12+ T6");
  assert.equal(startStratum(15,7),null);
});
test("high-tier acquisition records only exact physical identity and actual transaction",()=>{
  const shop=new Set(["a","visible-but-unbought"]),hand=new Set(["b"]),bought=new Set(["a","c"]);
  assert.equal(boardSource("a",shop,hand,bought),"opening-shop-purchase");
  assert.equal(boardSource("b",shop,hand,bought),"opening-hand");
  assert.equal(boardSource("c",shop,hand,bought),"later-purchase");
  assert.equal(boardSource("visible-but-unbought",shop,hand,bought),"unattributed");
  assert.equal(boardSource("transformed",shop,hand,bought),"unattributed");
});
