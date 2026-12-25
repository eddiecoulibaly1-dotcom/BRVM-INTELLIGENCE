import test from "node:test";
import assert from "node:assert/strict";
import { BRVM_INDEX_HISTORY, getBrvmIndexHistory } from "../src/domain/brvm-index-history.mjs";

test("stores only dated official bulletin snapshots with provenance", () => {
  assert.equal(BRVM_INDEX_HISTORY.length, 5);
  assert.ok(BRVM_INDEX_HISTORY.every((item) =>
    item.status === "verified_document_snapshot" &&
    item.liveFeedConnected === false &&
    /^https:\/\//.test(item.sourceUrl) &&
    /^2026-12-\d{2}$/.test(item.observedDate)
  ));
});

test("keeps the three index series aligned to published observations", () => {
  for (const snapshot of BRVM_INDEX_HISTORY) {
    assert.deepEqual(snapshot.indices.map((item) => item.code), ["BRVM-C", "BRVM-30", "BRVM-PRES"]);
    assert.ok(snapshot.indices.every((item) =>
      Number.isFinite(item.close) && item.close > 0 &&
      Number.isFinite(item.dailyChangePct) &&
      Number.isFinite(item.annualChangePct)
    ));
  }
});

test("returns chronological observations for one index without inventing missing sessions", () => {
  const history = getBrvmIndexHistory("BRVM-C");
  assert.deepEqual(history.map((item) => item.observedDate), [
    "2026-12-04", "2026-12-11", "2026-12-14", "2026-12-16", "2026-12-18",
  ]);
  assert.equal(history.at(-1).close, 476.88);
  assert.ok(history.every((item) => item.liveFeedConnected === false));
});

test("rejects an empty or invalid index selector and returns no fabricated series", () => {
  assert.throws(() => getBrvmIndexHistory(""), /index_code_required/);
  assert.throws(() => getBrvmIndexHistory(null), /index_code_required/);
  assert.deepEqual(getBrvmIndexHistory("UNKNOWN"), []);
});

test("does not allow mutation of the frozen history fixture", () => {
  assert.equal(Object.isFrozen(BRVM_INDEX_HISTORY), true);
  assert.equal(Object.isFrozen(BRVM_INDEX_HISTORY[0].indices[0]), true);
});
