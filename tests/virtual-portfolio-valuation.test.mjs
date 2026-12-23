import test from "node:test";
import assert from "node:assert/strict";
import { valueVirtualPortfolio } from "../src/domain/virtual-portfolio-valuation.mjs";

const now = Date.parse("2026-12-23T16:00:00Z");
const ledger = {
  valid: true,
  currency: "XOF",
  cashXof: 494600,
  positions: [{ instrumentId: "TEST", quantity: 6 }]
};
const quote = (overrides = {}) => ({
  instrumentId: "TEST",
  instrumentType: "equity",
  value: 1200,
  currency: "XOF",
  observedAt: "2026-12-23T15:50:00Z",
  source: { name: "Source de test", url: "https://example.org/market" },
  verificationStatus: "verified",
  ...overrides
});

test("values cash and positions from a fresh verified XOF observation", () => {
  const result = valueVirtualPortfolio({ ledger, observations: [quote()], now, maxAgeMs: 30 * 60 * 1000 });
  assert.equal(result.valid, true);
  assert.equal(result.pricedPositionsValueXof, 7200);
  assert.equal(result.totalPortfolioValueXof, 501800);
  assert.equal(result.valuationComplete, true);
});

test("does not value a position from an unverified observation", () => {
  const result = valueVirtualPortfolio({
    ledger, observations: [quote({ verificationStatus: "unverified" })], now, maxAgeMs: 30 * 60 * 1000
  });
  assert.equal(result.totalPortfolioValueXof, null);
  assert.equal(result.positions[0].marketValueXof, null);
  assert.equal(result.status, "partial_valuation_missing_prices");
});

test("does not substitute stale observations", () => {
  const result = valueVirtualPortfolio({
    ledger, observations: [quote({ observedAt: "2026-12-20T15:50:00Z" })], now, maxAgeMs: 30 * 60 * 1000
  });
  assert.equal(result.valuationComplete, false);
  assert.equal(result.totalPortfolioValueXof, null);
});

test("rejects malformed ledger and missing freshness policy", () => {
  assert.equal(valueVirtualPortfolio({ ledger: { ...ledger, valid: false }, observations: [], now, maxAgeMs: 1 }).valid, false);
  assert.equal(valueVirtualPortfolio({ ledger, observations: [], now }).valid, false);
});

test("ignores observations in another currency and selects the newest admissible quote", () => {
  const result = valueVirtualPortfolio({
    ledger,
    observations: [
      quote({ value: 1000, observedAt: "2026-12-23T15:40:00Z" }),
      quote({ value: 1250, observedAt: "2026-12-23T15:55:00Z", currency: "EUR" }),
      quote({ value: 1100, observedAt: "2026-12-23T15:55:00Z" })
    ],
    now, maxAgeMs: 30 * 60 * 1000
  });
  assert.equal(result.positions[0].unitPriceXof, 1100);
  assert.equal(result.totalPortfolioValueXof, 501200);
});
