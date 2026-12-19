import test from "node:test";
import assert from "node:assert/strict";
import { BRVM_MARKET_TOTALS_2026_12_18, validateBrvmMarketTotals } from "../src/domain/brvm-market-totals.mjs";

test("retains official market-wide totals with their source and date", () => {
  const snapshot = BRVM_MARKET_TOTALS_2026_12_18;
  assert.equal(snapshot.observedDate, "2026-12-18");
  assert.equal(snapshot.bulletinNumber, 242);
  assert.equal(snapshot.transactionValueXof, 7993175419);
  assert.equal(snapshot.equityCapitalizationXof, 18701007074659);
  assert.equal(snapshot.bondCapitalizationXof, 13506901794386);
  assert.deepEqual(validateBrvmMarketTotals(snapshot), { valid: true, errors: [] });
});

test("rejects altered dates, untrusted source hosts and non-integer amounts", () => {
  const base = BRVM_MARKET_TOTALS_2026_12_18;
  const invalid = { ...base, observedDate: "2026-12-19", source: { ...base.source, url: "https://example.com/boc.pdf" }, transactionValueXof: 1.5 };
  const result = validateBrvmMarketTotals(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("source_date_mismatch"));
  assert.ok(result.errors.includes("official_source_required"));
  assert.ok(result.errors.includes("transactionValueXof_invalid"));
});

test("never permits a documentary snapshot to claim a live feed", () => {
  const invalid = { ...BRVM_MARKET_TOTALS_2026_12_18, liveFeedConnected: true };
  assert.ok(validateBrvmMarketTotals(invalid).errors.includes("live_feed_must_remain_disconnected"));
});


test("accepts the exact ISO calendar date and rejects impossible dates", () => {
  const base = BRVM_MARKET_TOTALS_2026_12_18;
  assert.equal(validateBrvmMarketTotals(base).valid, true);
  assert.ok(validateBrvmMarketTotals({ ...base, observedDate: "2026-02-30" }).errors.includes("invalid_observed_date"));
});
