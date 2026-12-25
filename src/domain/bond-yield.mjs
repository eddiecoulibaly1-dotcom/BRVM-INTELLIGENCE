const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isDate(value) {
  if (typeof value !== "string") return false;
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  return parsed.getUTCFullYear() === Number(year) &&
    parsed.getUTCMonth() === Number(month) - 1 &&
    parsed.getUTCDate() === Number(day);
}

/**
 * Calculates an annual effective yield from an explicit future cash-flow schedule.
 * Convention: ACT/365 fixed, annual compounding, positive investor outlay.
 * This is a mathematical estimate, not a BRVM quote or investment recommendation.
 */
export function calculateBondYield({
  settlementDate,
  cleanPriceXof,
  accruedInterestXof = 0,
  cashflows,
  tolerance = 1e-10,
  maxIterations = 256,
}) {
  if (!isDate(settlementDate)) throw new TypeError("settlement_date_invalid");
  if (!Number.isFinite(cleanPriceXof) || cleanPriceXof <= 0) throw new RangeError("clean_price_must_be_positive");
  if (!Number.isFinite(accruedInterestXof) || accruedInterestXof < 0) throw new RangeError("accrued_interest_invalid");
  if (!Array.isArray(cashflows) || cashflows.length === 0) throw new TypeError("future_cashflows_required");
  if (!Number.isFinite(tolerance) || tolerance <= 0 || tolerance >= 1e-3) throw new RangeError("tolerance_invalid");
  if (!Number.isSafeInteger(maxIterations) || maxIterations < 1 || maxIterations > 2048) throw new RangeError("max_iterations_invalid");

  const settlement = Date.parse(settlementDate + "T00:00:00Z");
  const future = cashflows.map((flow) => {
    if (!flow || !isDate(flow.date) || flow.date <= settlementDate) throw new TypeError("cashflow_date_must_follow_settlement");
    if (!Number.isFinite(flow.amountXof) || flow.amountXof <= 0) throw new RangeError("cashflow_amount_must_be_positive");
    const days = (Date.parse(flow.date + "T00:00:00Z") - settlement) / 86400000;
    return { days, amountXof: flow.amountXof };
  }).sort((a, b) => a.days - b.days);

  const dirtyPriceXof = cleanPriceXof + accruedInterestXof;
  if (!Number.isFinite(dirtyPriceXof)) throw new RangeError("dirty_price_invalid");
  const npvDifference = (rate) => future.reduce(
    (total, flow) => total + flow.amountXof / Math.pow(1 + rate, flow.days / 365),
    -dirtyPriceXof
  );

  let low = -0.9999;
  let high = 10;
  let lowValue = npvDifference(low);
  let highValue = npvDifference(high);
  if (!Number.isFinite(lowValue) || !Number.isFinite(highValue) || lowValue < 0 || highValue > 0) {
    throw new RangeError("yield_not_bracketed_by_supported_bounds");
  }

  let mid = 0;
  let residual = 0;
  let iterations = 0;
  for (; iterations < maxIterations; iterations += 1) {
    mid = (low + high) / 2;
    residual = npvDifference(mid);
    if (Math.abs(residual) <= tolerance * Math.max(1, dirtyPriceXof)) break;
    if (residual > 0) low = mid;
    else high = mid;
  }
  if (iterations === maxIterations || !Number.isFinite(mid)) {
    throw new RangeError("yield_solver_did_not_converge");
  }

  return Object.freeze({
    yieldAnnualEffective: mid,
    yieldAnnualEffectivePct: mid * 100,
    settlementDate,
    cleanPriceXof,
    accruedInterestXof,
    dirtyPriceXof,
    cashflowCount: future.length,
    dayCountConvention: "ACT/365F",
    compounding: "annual_effective",
    iterations: iterations + 1,
    npvResidualXof: residual,
    sourceStatus: "requires_verified_inputs",
    recommendation: false,
  });
}
