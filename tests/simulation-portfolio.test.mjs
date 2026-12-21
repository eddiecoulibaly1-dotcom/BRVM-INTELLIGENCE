import test from "node:test";
import assert from "node:assert/strict";
import {
  createSimulationPortfolio,
  simulateBuy,
  getSimulationSummary,
} from "../src/domain/simulation-portfolio.mjs";

const verifiedObservation = {
  instrumentId: "TEST-EQUITY",
  instrumentType: "equity",
  value: 2500,
  currency: "XOF",
  observedAt: new Date().toISOString(),
  source: { name: "Test fixture only", url: "https://example.org/fixture" },
  verificationStatus: "verified",
};

test("creates the balanced virtual portfolio with 500,000 FCFA", () => {
  const portfolio = createSimulationPortfolio({ createdAt: "2026-12-18T10:00:00.000Z" });
  assert.equal(portfolio.initialCapital, 500000);
  assert.equal(portfolio.cash, 500000);
  assert.equal(portfolio.riskProfile, "balanced");
  assert.equal(portfolio.mode, "simulation_only");
  assert.deepEqual(portfolio.positions, []);
});

test("rejects an unverified observation and leaves the portfolio unchanged", () => {
  const portfolio = createSimulationPortfolio();
  assert.throws(
    () => simulateBuy(portfolio, { ...verifiedObservation, verificationStatus: "unverified" }, 1),
    /market_observation_not_verified/
  );
  assert.equal(portfolio.cash, 500000);
});

test("simulates a virtual purchase and preserves capital accounting", () => {
  const portfolio = createSimulationPortfolio();
  const updated = simulateBuy(portfolio, verifiedObservation, 4);
  const summary = getSimulationSummary(updated);
  assert.equal(updated.cash, 490000);
  assert.equal(updated.positions[0].quantity, 4);
  assert.equal(summary.invested, 10000);
  assert.equal(summary.accountedCapital, 500000);
  assert.equal(updated.mode, "simulation_only");
});

test("prevents overdrafts, invalid quantities and invalid initial capital", () => {
  const portfolio = createSimulationPortfolio();
  assert.throws(() => simulateBuy(portfolio, verifiedObservation, 201), /insufficient_simulation_cash/);
  assert.throws(() => simulateBuy(portfolio, verifiedObservation, 0), /quantity_must_be_positive_integer/);
  assert.throws(() => createSimulationPortfolio({ initialCapital: -1 }), /initial_capital_must_be_positive_integer/);
});

test("aggregates repeated virtual purchases without duplicating positions", () => {
  const portfolio = createSimulationPortfolio();
  const once = simulateBuy(portfolio, verifiedObservation, 2);
  const twice = simulateBuy(once, verifiedObservation, 3);
  assert.equal(twice.positions.length, 1);
  assert.equal(twice.positions[0].quantity, 5);
  assert.equal(twice.positions[0].invested, 12500);
  assert.equal(twice.cash + twice.positions[0].invested, 500000);
});

test("reports cash, cost-basis weights and concentration without claiming market valuation", () => {
  const portfolio = createSimulationPortfolio();
  const updated = simulateBuy(portfolio, verifiedObservation, 4);
  const summary = getSimulationSummary(updated);
  assert.equal(summary.cashWeightPct, 98);
  assert.equal(summary.investedWeightPct, 2);
  assert.equal(summary.largestPositionWeightPct, 2);
  assert.equal(summary.positions[0].weightPct, 2);
  assert.equal(summary.valuationBasis, "cost_basis_only");
  assert.equal(summary.marketValueAvailable, false);
});

test("rejects unsafe cumulative position totals", () => {
  const portfolio = createSimulationPortfolio();
  const corrupted = {
    ...portfolio,
    cash: 500000,
    positions: [{
      instrumentId: verifiedObservation.instrumentId,
      instrumentType: "equity",
      quantity: Number.MAX_SAFE_INTEGER,
      invested: 1,
      currency: "XOF",
      source: verifiedObservation.source,
      observedAt: verifiedObservation.observedAt,
    }],
  };
  assert.throws(
    () => simulateBuy(corrupted, verifiedObservation, 1),
    /portfolio_accounting_mismatch/
  );
});

test("rejects unsafe aggregate invested totals across separate positions", () => {
  const portfolio = createSimulationPortfolio();
  const corrupted = {
    ...portfolio,
    cash: 0,
    positions: [
      { instrumentId: "A", quantity: 1, invested: Number.MAX_SAFE_INTEGER - 10, currency: "XOF" },
      { instrumentId: "B", quantity: 1, invested: 20, currency: "XOF" },
    ],
  };
  assert.throws(
    () => getSimulationSummary(corrupted),
    /portfolio_invested_total_exceeds_safe_integer/
  );
});

test("rejects cash and invested amounts that do not reconcile to initial capital", () => {
  const portfolio = createSimulationPortfolio();
  const corrupted = { ...portfolio, cash: 499999 };
  assert.throws(
    () => getSimulationSummary(corrupted),
    /portfolio_accounting_mismatch/
  );
  assert.throws(
    () => simulateBuy(corrupted, verifiedObservation, 1),
    /portfolio_accounting_mismatch/
  );
});

test("rejects duplicate instrument positions and negative cash", () => {
  const portfolio = createSimulationPortfolio();
  const duplicated = {
    ...portfolio,
    cash: 499000,
    positions: [
      { instrumentId: "A", quantity: 1, invested: 500, currency: "XOF" },
      { instrumentId: "A", quantity: 1, invested: 500, currency: "XOF" },
    ],
  };
  assert.throws(() => getSimulationSummary(duplicated), /portfolio_position_invalid_or_duplicated/);
  assert.throws(() => getSimulationSummary({ ...portfolio, cash: -1 }), /portfolio_accounting_fields_invalid/);
});

test("rejects stale observations before a simulated purchase", () => {
  const portfolio = createSimulationPortfolio();
  const stale = { ...verifiedObservation, observedAt: "2026-12-18T10:00:00.000Z" };
  assert.throws(
    () => simulateBuy(portfolio, stale, 1, { now: Date.parse("2026-12-21T15:00:00.000Z"), maxAgeMs: 60 * 60 * 1000 }),
    /market_observation_stale_or_future/
  );
});

test("rejects observations dated after the simulation clock", () => {
  const portfolio = createSimulationPortfolio();
  const future = { ...verifiedObservation, observedAt: "2026-12-22T10:00:00.000Z" };
  assert.throws(
    () => simulateBuy(portfolio, future, 1, { now: Date.parse("2026-12-21T15:00:00.000Z") }),
    /market_observation_stale_or_future/
  );
});
