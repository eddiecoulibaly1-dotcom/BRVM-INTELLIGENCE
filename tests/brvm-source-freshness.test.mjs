import test from "node:test";
import assert from "node:assert/strict";
import { classifySourceFreshness } from "../src/domain/brvm-source-freshness.mjs";

test("classifies a recent observation as fresh", () => {
  assert.equal(classifySourceFreshness({
    observedAt: "2026-12-22T19:00:00Z",
    collectedAt: "2026-12-22T19:10:00Z"
  }).status, "fresh");
});

test("classifies an old observation as stale", () => {
  assert.equal(classifySourceFreshness({
    observedAt: "2026-12-20T19:00:00Z",
    collectedAt: "2026-12-22T19:10:00Z"
  }).status, "stale");
});

test("does not treat a missing timestamp as zero age", () => {
  const result = classifySourceFreshness({ observedAt: null, collectedAt: "2026-12-22T19:10:00Z" });
  assert.equal(result.status, "unknown");
  assert.equal(result.ageMs, null);
});

test("rejects future observations as invalid", () => {
  assert.equal(classifySourceFreshness({
    observedAt: "2026-12-22T20:00:00Z",
    collectedAt: "2026-12-22T19:10:00Z"
  }).status, "invalid");
});

test("requires timezone-aware timestamps", () => {
  assert.equal(classifySourceFreshness({
    observedAt: "2026-12-22T19:00:00",
    collectedAt: "2026-12-22T19:10:00Z"
  }).status, "unknown");
});

test("accepts explicit ISO timezone offsets", () => {
  assert.equal(classifySourceFreshness({
    observedAt: "2026-12-22T19:00:00+00:00",
    collectedAt: "2026-12-22T19:10:00+00:00"
  }).status, "fresh");
});
