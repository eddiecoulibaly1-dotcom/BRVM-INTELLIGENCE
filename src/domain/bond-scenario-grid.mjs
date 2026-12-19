import { valueCashFlowsScenario } from "./bond-scenario.mjs";

const DEFAULT_SHOCKS_BPS = Object.freeze([-100, -50, -25, 25, 50, 100]);

export function buildBondYieldShockGrid({ cashFlows, baseYieldPercent, shocksBps = DEFAULT_SHOCKS_BPS }) {
  if (!Number.isFinite(baseYieldPercent) || baseYieldPercent <= -100 || baseYieldPercent > 1000) {
    throw new RangeError("base_yield_out_of_range");
  }
  if (!Array.isArray(shocksBps) || shocksBps.length === 0 ||
      shocksBps.some(value => !Number.isInteger(value) || Math.abs(value) > 10000) ||
      new Set(shocksBps).size !== shocksBps.length) {
    throw new RangeError("shocks_bps_invalid");
  }
  const base = valueCashFlowsScenario({ cashFlows, annualYieldPercent: baseYieldPercent });
  const scenarios = shocksBps.map(shockBps => {
    const yieldPercent = baseYieldPercent + shockBps / 100;
    if (yieldPercent <= -100 || yieldPercent > 1000) {
      throw new RangeError("shocked_yield_out_of_range");
    }
    const result = valueCashFlowsScenario({ cashFlows, annualYieldPercent: yieldPercent });
    return Object.freeze({
      shockBps,
      annualYieldPercent: yieldPercent,
      priceXof: result.priceXof,
      changeXof: result.priceXof - base.priceXof,
      changePercent: (result.priceXof / base.priceXof - 1) * 100,
      status: "simulation_scenario_not_market_quote",
    });
  });
  return Object.freeze({
    status: "simulation_scenario_not_market_quote",
    currency: "XOF",
    baseYieldPercent,
    basePriceXof: base.priceXof,
    scenarios: Object.freeze(scenarios),
  });
}
