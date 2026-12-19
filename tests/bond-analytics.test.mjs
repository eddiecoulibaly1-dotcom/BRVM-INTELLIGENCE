import test from "node:test";
import assert from "node:assert/strict";
import { calculateFixedRateBondAnalytics } from "../src/domain/bond-analytics.mjs";

test("prices a par bond when coupon equals explicitly supplied yield", () => {
  const result = calculateFixedRateBondAnalytics({
    faceValueXof: 100000, couponRatePercent: 5, marketYieldPercent: 5,
    periodsPerYear: 1, periodsToMaturity: 5,
  });
  assert.ok(Math.abs(result.priceXof - 100000) < 1e-7);
  assert.equal(result.status, "calculated_from_explicit_inputs");
});

test("price falls when explicit market yield rises above coupon", () => {
  const lowYield = calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 5, marketYieldPercent: 4, periodsToMaturity: 5 });
  const highYield = calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 5, marketYieldPercent: 6, periodsToMaturity: 5 });
  assert.ok(highYield.priceXof < lowYield.priceXof);
});

test("reports positive duration and DV01 for a positive-yield bond", () => {
  const result = calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 5, marketYieldPercent: 6, periodsToMaturity: 5 });
  assert.ok(result.macaulayDurationYears > 0);
  assert.ok(result.modifiedDurationYears > 0);
  assert.ok(result.dv01Xof > 0);
});

test("requires an explicit market yield and rejects invalid assumptions", () => {
  assert.throws(() => calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 5, periodsToMaturity: 5 }), /market_yield/);
  assert.throws(() => calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 5, marketYieldPercent: -1, periodsToMaturity: 5 }), /market_yield/);
  assert.throws(() => calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 5, marketYieldPercent: 5, periodsToMaturity: 0 }), /periods_to_maturity/);
});

test("supports semiannual coupons with period-based maturity", () => {
  const result = calculateFixedRateBondAnalytics({ faceValueXof: 100000, couponRatePercent: 6, marketYieldPercent: 6, periodsPerYear: 2, periodsToMaturity: 10 });
  assert.ok(Math.abs(result.priceXof - 100000) < 1e-7);
  assert.equal(result.couponPerPeriodXof, 3000);
});
