import test from "node:test";
import assert from "node:assert/strict";
import { classifyBrvmSnapshotFreshness } from "../src/domain/brvm-snapshot-freshness.mjs";

const now = Date.parse("2026-12-21T19:00:00Z");
const policy = { now, currentThroughMs: 15 * 60_000, staleAfterMs: 24 * 60 * 60_000 };

test("classifies a recent snapshot as current without verifying it", () => {
  const result = classifyBrvmSnapshotFreshness({
    ...policy,
    observedAt: "2026-12-21T18:50:00Z"
  });
  assert.equal(result.status, "current");
  assert.equal(result.eligibleForLiveDisplay, false);
  assert.equal(result.verificationStatus, "unverified");
});

test("classifies a delayed snapshot separately from a current snapshot", () => {
  const result = classifyBrvmSnapshotFreshness({
    ...policy,
    observedAt: "2026-12-21T18:00:00Z"
  });
  assert.equal(result.status, "delayed");
  assert.equal(result.verificationUnaffected, true);
});

test("classifies snapshots beyond the configured stale threshold", () => {
  const result = classifyBrvmSnapshotFreshness({
    ...policy,
    observedAt: "2026-12-20T18:00:00Z"
  });
  assert.equal(result.status, "stale");
});

test("rejects future observations instead of treating them as current", () => {
  assert.throws(
    () => classifyBrvmSnapshotFreshness({
      ...policy,
      observedAt: "2026-12-21T19:00:01Z"
    }),
    /snapshot_observed_in_future/
  );
});

test("rejects inconsistent freshness thresholds", () => {
  assert.throws(
    () => classifyBrvmSnapshotFreshness({
      ...policy,
      currentThroughMs: 100,
      staleAfterMs: 50,
      observedAt: "2026-12-21T18:59:00Z"
    }),
    /snapshot_freshness_thresholds_invalid/
  );
});
