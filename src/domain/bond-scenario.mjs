/**
 * Deterministic scenario valuation from explicitly supplied cash flows.
 * This is not a quote, a market yield, or investment advice.
 * Annual effective discounting is used; times are expressed in years.
 */
function validateCashFlows(cashFlows) {
  if (!Array.isArray(cashFlows) || cashFlows.length === 0) throw new TypeError("cash_flows_required");
  let previous = 0;
  for (const flow of cashFlows) {
    if (!flow || typeof flow !== "object" || Array.isArray(flow)) throw new TypeError("cash_flow_invalid");
    if (!Number.isFinite(flow.timeYears) || flow.timeYears <= previous) throw new RangeError("cash_flow_times_must_be_positive_and_increasing");
    if (!Number.isFinite(flow.amountXof) || flow.amountXof <= 0) throw new RangeError("cash_flow_amount_must_be_positive");
    previous = flow.timeYears;
  }
}
export function valueCashFlowsScenario({ cashFlows, annualYieldPercent }) {
  validateCashFlows(cashFlows);
  if (!Number.isFinite(annualYieldPercent) || annualYieldPercent <= -100 || annualYieldPercent > 1000) {
    throw new RangeError("scenario_yield_out_of_range");
  }
  const rate = annualYieldPercent / 100;
  const discounted = cashFlows.map((flow) => {
    const discountFactor = (1 + rate) ** flow.timeYears;
    const presentValueXof = flow.amountXof / discountFactor;
    return { timeYears: flow.timeYears, amountXof: flow.amountXof, presentValueXof };
  });
  const priceXof = discounted.reduce((sum, flow) => sum + flow.presentValueXof, 0);
  if (!Number.isFinite(priceXof) || priceXof <= 0) throw new RangeError("scenario_price_invalid");
  const macaulayDurationYears = discounted.reduce((sum, flow) =>
    sum + flow.timeYears * flow.presentValueXof, 0) / priceXof;
  const modifiedDurationYears = macaulayDurationYears / (1 + rate);
  const dv01Xof = priceXof * modifiedDurationYears * 0.0001;
  return Object.freeze({
    status: "simulation_scenario_not_market_quote",
    currency: "XOF",
    annualYieldPercent,
    priceXof,
    macaulayDurationYears,
    modifiedDurationYears,
    dv01Xof,
    cashFlowCount: cashFlows.length,
  });
}
