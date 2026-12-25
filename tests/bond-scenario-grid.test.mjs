import test from "node:test";
import assert from "node:assert/strict";
import { buildBondYieldShockGrid } from "../src/domain/bond-scenario-grid.mjs";

const cashFlows = [
  { timeYears: 1, amountXof: 5000 },
  { timeYears: 2, amountXof: 105000 },
];

test("builds explicit +/-25, 50 and 100 bp scenarios", () => {
  const grid = buildBondYieldShockGrid({ cashFlows, baseYieldPercent: 5 });
  assert.deepEqual(grid.scenarios.map(x => x.shockBps), [-100, -50, -25, 25, 50, 100]);
  assert.equal(grid.status, "simulation_scenario_not_market_quote");
  assert.ok(grid.scenarios[0].priceXof > grid.basePriceXof);
  assert.ok(grid.scenarios[5].priceXof < grid.basePriceXof);
  assert.ok(grid.scenarios.every(x => Number.isFinite(x.changePercent)));
});

test("rejects duplicate, empty and invalid shock sets", () => {
  assert.throws(() => buildBondYieldShockGrid({ cashFlows, baseYieldPercent: 5, shocksBps: [] }), /shocks_bps_invalid/);
  assert.throws(() => buildBondYieldShockGrid({ cashFlows, baseYieldPercent: 5, shocksBps: [25, 25] }), /shocks_bps_invalid/);
  assert.throws(() => buildBondYieldShockGrid({ cashFlows, baseYieldPercent: 5, shocksBps: [1.5] }), /shocks_bps_invalid/);
});

test("rejects shocks that would imply an invalid yield", () => {
  assert.throws(() => buildBondYieldShockGrid({
    cashFlows: [{ timeYears: 1, amountXof: 100 }],
    baseYieldPercent: -99.5,
    shocksBps: [-50],
  }), /shocked_yield_out_of_range/);
});

test("does not label scenario prices as market quotes", () => {
  const grid = buildBondYieldShockGrid({ cashFlows, baseYieldPercent: 5, shocksBps: [50] });
  assert.equal(grid.scenarios[0].status, "simulation_scenario_not_market_quote");
});
