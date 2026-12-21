import test from "node:test";
import assert from "node:assert/strict";
import { createSimulationPortfolio, simulateBuy, getSimulationSummary } from "../src/domain/simulation-portfolio.mjs";
import { assessPortfolioConcentration } from "../src/domain/portfolio-risk.mjs";

const observation = {
  instrumentId: "RISK-FIXTURE",
  instrumentType: "equity",
  value: 2500,
  currency: "XOF",
  observedAt: "2026-12-18T10:00:00.000Z",
  source: { name: "Fixture", url: "https://example.org/fixture" },
  verificationStatus: "verified"
};

test("balanced profile exposes cost-basis concentration without claiming market value", () => {
  const portfolio = simulateBuy(createSimulationPortfolio(), observation, 40, { now: Date.parse("2026-12-18T11:00:00.000Z") });
  const assessment = assessPortfolioConcentration(getSimulationSummary(portfolio));
  assert.equal(assessment.maxSinglePositionWeightPct, 25);
  assert.equal(assessment.largestPositionWeightPct, 20);
  assert.equal(assessment.concentrationStatus, "within_limit");
  assert.equal(assessment.marketValuationAvailable, false);
});

test("flags a position above the balanced heuristic limit", () => {
  const portfolio = simulateBuy(createSimulationPortfolio(), observation, 60, { now: Date.parse("2026-12-18T11:00:00.000Z") });
  const assessment = assessPortfolioConcentration(getSimulationSummary(portfolio));
  assert.equal(assessment.largestPositionWeightPct, 30);
  assert.equal(assessment.concentrationStatus, "concentration_alert");
  assert.equal(assessment.positions[0].status, "concentrated");
});

test("supports an explicit valid threshold", () => {
  const portfolio = simulateBuy(createSimulationPortfolio(), observation, 40, { now: Date.parse("2026-12-18T11:00:00.000Z") });
  const assessment = assessPortfolioConcentration(getSimulationSummary(portfolio), { maxSinglePositionWeightPct: 15 });
  assert.equal(assessment.concentrationStatus, "concentration_alert");
});

test("rejects invalid summaries and thresholds", () => {
  assert.throws(() => assessPortfolioConcentration(null), /simulation_portfolio_summary_required/);
  const summary = getSimulationSummary(createSimulationPortfolio());
  assert.throws(() => assessPortfolioConcentration(summary, { maxSinglePositionWeightPct: 0 }), /concentration_limit_invalid/);
  assert.throws(() => assessPortfolioConcentration({ ...summary, valuationBasis: "market_value" }), /cost_basis_summary_required/);
});

test("aggregates allocation by instrument category using cost basis only", () => {
  const equity = { ...observation, instrumentId: "EQUITY-1", instrumentType: "equity" };
  const bond = { ...observation, instrumentId: "BOND-1", instrumentType: "corporate_bond" };
  let portfolio = createSimulationPortfolio();
  portfolio = simulateBuy(portfolio, equity, 20, { now: Date.parse("2026-12-18T11:00:00.000Z") });
  portfolio = simulateBuy(portfolio, bond, 30, { now: Date.parse("2026-12-18T11:00:00.000Z") });
  const assessment = assessPortfolioConcentration(getSimulationSummary(portfolio));
  assert.deepEqual(assessment.categoryAllocations, [
    { instrumentType: "corporate_bond", weightPct: 15 },
    { instrumentType: "equity", weightPct: 10 }
  ]);
  assert.equal(assessment.basis, "cost_basis_only");
  assert.equal(assessment.marketValuationAvailable, false);
});
