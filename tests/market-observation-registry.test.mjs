import test from "node:test";
import assert from "node:assert/strict";
import { validateMarketObservation, reconcileMarketObservations } from "../src/domain/market-observation-registry.mjs";

const base = Object.freeze({
  instrumentId: "ONTBF",
  instrumentType: "equity",
  metric: "closing_price",
  value: 2750,
  unit: "XOF",
  observedAt: "2026-12-18",
  publishedAt: "2026-12-18",
  status: "verified_document",
  source: { name: "BRVM BOC", url: "https://www.brvm.org/bulletin.pdf" }
});

test("accepts a sourced, dated market observation", () => {
  assert.deepEqual(validateMarketObservation(base), { valid: true, errors: [] });
});

test("rejects impossible dates, insecure sources and publication before observation", () => {
  assert.ok(validateMarketObservation({ ...base, observedAt: "2026-02-30" }).errors.includes("observed_date_invalid"));
  assert.ok(validateMarketObservation({ ...base, source: { ...base.source, url: "http://example.test" } }).errors.includes("source_https_required"));
  assert.ok(validateMarketObservation({ ...base, publishedAt: "2026-12-17" }).errors.includes("publication_before_observation"));
});

test("preserves contradictory source values and requires manual review", () => {
  const result = reconcileMarketObservations([
    base,
    { ...base, value: 2765, source: { name: "BRVM web leaderboard", url: "https://www.brvm.org/market" } }
  ]);
  assert.equal(result.acceptedCount, 2);
  assert.equal(result.conflictCount, 1);
  assert.deepEqual(result.records[0].values, [2750, 2765]);
  assert.equal(result.records[0].resolution, "manual_review_required");
});

test("does not silently admit invalid observations into reconciliation", () => {
  const result = reconcileMarketObservations([base, { ...base, value: -1 }]);
  assert.equal(result.acceptedCount, 1);
  assert.equal(result.rejectedCount, 1);
  assert.equal(result.records[0].conflict, false);
});

test("requires an explicit metric before an observation can be grouped", () => {
  const result = validateMarketObservation({ ...base, metric: " " });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("metric_required"));
  const reconciled = reconcileMarketObservations([{ ...base, metric: "" }]);
  assert.equal(reconciled.acceptedCount, 0);
  assert.equal(reconciled.rejectedCount, 1);
});

test("does not compare values expressed in different units", () => {
  const result = reconcileMarketObservations([
    base,
    { ...base, value: 2.75, unit: "XOF_thousands", source: { name: "Derived display", url: "https://example.org/derived" } }
  ]);
  assert.equal(result.records.length, 2);
  assert.equal(result.conflictCount, 0);
});
