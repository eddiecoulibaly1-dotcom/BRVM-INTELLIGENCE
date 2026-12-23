// Explicit hypothetical cash flows only; never a market quote or recommendation.
export function evaluateBondCashflowScenario({ purchaseCostXof, annualDiscountRatePercent, cashflows } = {}) {
  if (!Number.isFinite(purchaseCostXof) || purchaseCostXof <= 0) throw new RangeError("invalid_purchase_cost");
  if (!Number.isFinite(annualDiscountRatePercent) || annualDiscountRatePercent <= -100) throw new RangeError("invalid_discount_rate");
  if (!Array.isArray(cashflows) || cashflows.length === 0 || cashflows.length > 1000) throw new RangeError("invalid_cashflows");
  let previous = 0, presentValueXof = 0, totalCashflowsXof = 0;
  const rate = annualDiscountRatePercent / 100;
  for (const flow of cashflows) {
    if (!flow || !Number.isFinite(flow.years) || flow.years <= previous || !Number.isFinite(flow.amountXof) || flow.amountXof <= 0) throw new RangeError("invalid_cashflow");
    previous = flow.years;
    presentValueXof += flow.amountXof / Math.pow(1 + rate, flow.years);
    totalCashflowsXof += flow.amountXof;
  }
  const netPresentValueXof = presentValueXof - purchaseCostXof;
  if (![presentValueXof, totalCashflowsXof, netPresentValueXof].every(Number.isFinite) || presentValueXof <= 0) throw new RangeError("scenario_numeric_overflow");
  return Object.freeze({ currency: "XOF", status: "hypothetical_scenario", pricingEligible: false, presentValueXof, netPresentValueXof, totalCashflowsXof });
}
