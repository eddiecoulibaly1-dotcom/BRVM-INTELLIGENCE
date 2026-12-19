import test from "node:test";
import assert from "node:assert/strict";
import { valueCashFlowsScenario } from "../src/domain/bond-scenario.mjs";

test("values a one-year principal cash flow at the explicit scenario yield", () => {
  const result = valueCashFlowsScenario({
    cashFlows: [{ timeYears: 1, amountXof: 100000 }],
    annualYieldPercent: 5,
  });
  assert.equal(result.status, "simulation_scenario_not_market_quote");
  assert.equal(result.currency, "XOF");
  assert.ok(Math.abs(result.priceXof - 100000 / 1.05) < 1e-8);
  assert.equal(result.macaulayDurationYears, 1);
  assert.ok(result.dv01Xof > 0);
});

test("computes weighted duration for multiple dated cash flows", () => {
  const result = valueCashFlowsScenario({
    cashFlows: [{ timeYears: 1, amountXof: 5000 }, { timeYears: 2, amountXof: 105000 }],
    annualYieldPercent: 5,
  });
  assert.equal(result.cashFlowCount, 2);
  assert.ok(result.macaulayDurationYears > 1 && result.macaulayDurationYears < 2);
  assert.ok(result.modifiedDurationYears < result.macaulayDurationYears);
});

test("rejects absent, unordered or non-positive cash flows", () => {
  assert.throws(() => valueCashFlowsScenario({ cashFlows: [], annualYieldPercent: 5 }), /cash_flows_required/);
  assert.throws(() => valueCashFlowsScenario({ cashFlows: [{ timeYears: 1, amountXof: 1 }, { timeYears: 1, amountXof: 2 }], annualYieldPercent: 5 }), /cash_flow_times_must_be_positive_and_increasing/);
  assert.throws(() => valueCashFlowsScenario({ cashFlows: [{ timeYears: 1, amountXof: 0 }], annualYieldPercent: 5 }), /cash_flow_amount_must_be_positive/);
});

test("rejects invalid scenario yields and never labels the result as a quote", () => {
  assert.throws(() => valueCashFlowsScenario({ cashFlows: [{ timeYears: 1, amountXof: 100 }], annualYieldPercent: -100 }), /scenario_yield_out_of_range/);
  const result = valueCashFlowsScenario({ cashFlows: [{ timeYears: 1, amountXof: 100 }], annualYieldPercent: 0 });
  assert.equal(result.status, "simulation_scenario_not_market_quote");
  assert.equal(result.annualYieldPercent, 0);
});
