/**
 * Deterministic fixed-rate bond analytics.
 * Inputs must come from a verified instrument and an explicitly supplied market yield.
 * This module does not fetch quotes and never supplies a default yield.
 */
const MAX_PERIODS = 1200;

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
function finiteResult(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name}_not_finite`);
}

export function calculateFixedRateBondAnalytics(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("bond_input_required");
  }
  const { faceValueXof, couponRatePercent, marketYieldPercent, periodsPerYear = 1, periodsToMaturity } = input;
  positiveFinite(faceValueXof, "face_value");
  rate(couponRatePercent, "coupon_rate");
  rate(marketYieldPercent, "market_yield");
  frequency(periodsPerYear);
  if (!Number.isInteger(periodsToMaturity) || periodsToMaturity < 1) {
    throw new RangeError("periods_to_maturity_must_be_positive_integer");
  }
  if (periodsToMaturity > MAX_PERIODS) {
    throw new RangeError("periods_to_maturity_exceeds_1200");
  }

  const periodicYield = marketYieldPercent / 100 / periodsPerYear;
  const coupon = faceValueXof * couponRatePercent / 100 / periodsPerYear;
  finiteResult(coupon, "coupon");
  const cashFlows = Array.from({ length: periodsToMaturity }, (_, index) => {
    const amountXof = coupon + (index === periodsToMaturity - 1 ? faceValueXof : 0);
    finiteResult(amountXof, "cashflow");
    return { period: index + 1, amountXof };
  });
  const discounted = cashFlows.map(flow => {
    const presentValueXof = flow.amountXof / Math.pow(1 + periodicYield, flow.period);
    finiteResult(presentValueXof, "present_value");
    return { ...flow, presentValueXof };
  });
  const priceXof = discounted.reduce((sum, flow) => sum + flow.presentValueXof, 0);
  positiveFinite(priceXof, "price");
  const weightedPeriods = discounted.reduce((sum, flow) => sum + flow.period * flow.presentValueXof, 0) / priceXof;
  const macaulayDurationYears = weightedPeriods / periodsPerYear;
  const modifiedDurationYears = macaulayDurationYears / (1 + periodicYield);
  const dv01Xof = priceXof * modifiedDurationYears * 0.0001;
  finiteResult(macaulayDurationYears, "macaulay_duration");
  finiteResult(modifiedDurationYears, "modified_duration");
  finiteResult(dv01Xof, "dv01");

  return Object.freeze({
    priceXof,
    couponPerPeriodXof: coupon,
    macaulayDurationYears,
    modifiedDurationYears,
    dv01Xof,
    assumptions: Object.freeze({ faceValueXof, couponRatePercent, marketYieldPercent, periodsPerYear, periodsToMaturity }),
    status: "calculated_from_explicit_inputs",
  });
}
