import test from "node:test";
import assert from "node:assert/strict";
import { calculateFixedRateBondAnalytics } from "../src/domain/bond-analytics.mjs";

const valid = {
  faceValueXof: 100000,
  couponRatePercent: 6,
  marketYieldPercent: 7,
  periodsPerYear: 2,
  periodsToMaturity: 10,
};

test("calculates finite price and risk measures from explicit inputs", () => {
  const result = calculateFixedRateBondAnalytics(valid);
  for (const key of ["priceXof", "couponPerPeriodXof", "macaulayDurationYears", "modifiedDurationYears", "dv01Xof"]) {
    assert.ok(Number.isFinite(result[key]) && result[key] >= 0, key);
  }
  assert.equal(result.status, "calculated_from_explicit_inputs");
});

test("rejects missing or non-object inputs", () => {
  assert.throws(() => calculateFixedRateBondAnalytics(null), /bond_input_required/);
  assert.throws(() => calculateFixedRateBondAnalytics([]), /bond_input_required/);
});

test("rejects periods beyond the supported 100-year monthly horizon", () => {
  assert.throws(() => calculateFixedRateBondAnalytics({ ...valid, periodsToMaturity: 1201 }), /exceeds_1200/);
});

test("rejects arithmetic overflow in coupon cash flows", () => {
  assert.throws(() => calculateFixedRateBondAnalytics({
    ...valid, faceValueXof: Number.MAX_VALUE, couponRatePercent: 99,
  }), /coupon_not_finite/);
});

test("rejects arithmetic overflow in discounted price", () => {
  assert.throws(() => calculateFixedRateBondAnalytics({
    ...valid, faceValueXof: Number.MAX_VALUE, couponRatePercent: 0, marketYieldPercent: 0,
  }), /price_must_be_positive_finite/);
});

test("rejects invalid maturity counts", () => {
  assert.throws(() => calculateFixedRateBondAnalytics({ ...valid, periodsToMaturity: 0 }), /positive_integer/);
  assert.throws(() => calculateFixedRateBondAnalytics({ ...valid, periodsToMaturity: 1.5 }), /positive_integer/);
});
