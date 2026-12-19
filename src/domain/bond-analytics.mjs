/**
 * Deterministic fixed-rate bond analytics.
 * Inputs must come from a verified instrument and an explicitly supplied market yield.
 * This module does not fetch quotes and never supplies a default yield.
 */
function positiveFinite(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name}_must_be_positive_finite`);
  }
}
function rate(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value >= 100) {
    throw new RangeError(`${name}_must_be_between_0_and_100`);
  }
}
function frequency(value) {
  if (!Number.isInteger(value) || value < 1 || value > 12) throw new RangeError("frequency_must_be_integer_1_to_12");
}
export function calculateFixedRateBondAnalytics(input) {
  const { faceValueXof, couponRatePercent, marketYieldPercent, periodsPerYear = 1, periodsToMaturity } = input ?? {};
  positiveFinite(faceValueXof, "face_value");
  rate(couponRatePercent, "coupon_rate");
  rate(marketYieldPercent, "market_yield");
  frequency(periodsPerYear);
  if (!Number.isInteger(periodsToMaturity) || periodsToMaturity < 1) throw new RangeError("periods_to_maturity_must_be_positive_integer");
  const periodicYield = marketYieldPercent / 100 / periodsPerYear;
  const coupon = faceValueXof * couponRatePercent / 100 / periodsPerYear;
  const cashFlows = Array.from({ length: periodsToMaturity }, (_, index) => ({
    period: index + 1,
    amountXof: coupon + (index === periodsToMaturity - 1 ? faceValueXof : 0),
  }));
  const discounted = cashFlows.map(flow => ({
    ...flow,
    presentValueXof: flow.amountXof / Math.pow(1 + periodicYield, flow.period),
  }));
  const priceXof = discounted.reduce((sum, flow) => sum + flow.presentValueXof, 0);
  const weightedPeriods = discounted.reduce((sum, flow) => sum + flow.period * flow.presentValueXof, 0) / priceXof;
  const macaulayDurationYears = weightedPeriods / periodsPerYear;
  const modifiedDurationYears = macaulayDurationYears / (1 + periodicYield);
  return Object.freeze({
    priceXof,
    couponPerPeriodXof: coupon,
    macaulayDurationYears,
    modifiedDurationYears,
    dv01Xof: priceXof * modifiedDurationYears * 0.0001,
    assumptions: Object.freeze({ faceValueXof, couponRatePercent, marketYieldPercent, periodsPerYear, periodsToMaturity }),
    status: "calculated_from_explicit_inputs",
  });
}
