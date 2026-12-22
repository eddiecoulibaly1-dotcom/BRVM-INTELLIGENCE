import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBrvmMarketSessionSnapshot } from "../src/domain/brvm-market-session-snapshot.mjs";

const valid = () => ({
  observedAt: "2026-12-22T09:19:00Z",
  sessionStatus: "open",
  delayMinutes: 15,
  indices: {
    "BRVM-C": { level: 476.55, dailyChangePercent: 0 },
    "BRVM-30": { level: 231.54, dailyChangePercent: 0 },
    "BRVM-PRES": { level: 179.38, dailyChangePercent: 0 }
  },
  activity: { turnoverXof: 0, equityCapitalizationXof: 18687773467623, bondCapitalizationXof: 13567295795492 },
  source: { url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote", label: "Page officielle BRVM" }
});

test("marks an open-session snapshot as indicative, never closing-price eligible", () => {
  const result = normalizeBrvmMarketSessionSnapshot(valid());
  assert.equal(result.valuationStatus, "intraday-indicative");
  assert.equal(result.closingPriceEligible, false);
  assert.equal(result.currency, "XOF");
});

test("preserves zero turnover as an observed value, not missing data", () => {
  assert.equal(normalizeBrvmMarketSessionSnapshot(valid()).activity.turnoverXof, 0);
});

test("preserves unavailable turnover as null", () => {
  const input = valid(); input.activity.turnoverXof = null;
  assert.equal(normalizeBrvmMarketSessionSnapshot(input).activity.turnoverXof, null);
});

test("accepts a closed-session page but does not certify a closing quote", () => {
  const input = valid(); input.sessionStatus = "closed";
  const result = normalizeBrvmMarketSessionSnapshot(input);
  assert.equal(result.valuationStatus, "session-page-observation");
  assert.equal(result.closingPriceEligible, false);
});

test("rejects timestamps without an explicit timezone", () => {
  const input = valid(); input.observedAt = "2026-12-22T09:19:00";
  assert.throws(() => normalizeBrvmMarketSessionSnapshot(input), /timezone/);
});

test("rejects unapproved source hosts and non-HTTPS URLs", () => {
  const input = valid(); input.source.url = "https://example.com/market";
  assert.throws(() => normalizeBrvmMarketSessionSnapshot(input), /approved HTTPS/);
  input.source.url = "http://www.brvm.org/market";
  assert.throws(() => normalizeBrvmMarketSessionSnapshot(input), /approved HTTPS/);
});

test("rejects invalid and negative numeric values", () => {
  const input = valid(); input.indices["BRVM-C"].level = -1;
  assert.throws(() => normalizeBrvmMarketSessionSnapshot(input), /non-negative/);
});

test("rejects missing required indices", () => {
  const input = valid(); delete input.indices["BRVM-30"];
  assert.throws(() => normalizeBrvmMarketSessionSnapshot(input), /missing index/);
});
