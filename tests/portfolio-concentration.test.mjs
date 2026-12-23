import test from "node:test";
import assert from "node:assert/strict";
import { analyzePortfolioConcentration } from "../src/domain/portfolio-concentration.mjs";

const valuation = {
  valid: true, currency: "XOF", cashXof: 50000,
  securitiesValueXof: 150000, totalValueXof: 200000,
  positions: [
    { instrumentId: "EQ-A", marketValueXof: 100000 },
    { instrumentId: "EQ-B", marketValueXof: 50000 },
  ],
};

test("computes cash, securities and largest-position weights without market assumptions", () => {
  const result = analyzePortfolioConcentration(valuation);
  assert.equal(result.valid, true);
  assert.equal(result.cashWeight, 0.25);
  assert.equal(result.securitiesWeight, 0.75);
  assert.equal(result.largestPositionWeight, 0.5);
  assert.equal(result.positionCount, 2);
  assert.equal(result.interpretation, "descriptive_only");
});

test("fails closed when valuation is not admitted", () => {
  const result = analyzePortfolioConcentration({ ...valuation, valid: false });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("verified_xof_valuation_required"));
});

test("rejects inconsistent position totals and duplicate instruments", () => {
  const result = analyzePortfolioConcentration({
    ...valuation,
    positions: [
      { instrumentId: "EQ-A", marketValueXof: 100000 },
      { instrumentId: "EQ-A", marketValueXof: 50000 },
    ],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("valued_position_invalid_or_duplicate"));
});

test("rejects totals that do not reconcile", () => {
  const result = analyzePortfolioConcentration({ ...valuation, totalValueXof: 210000 });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("valuation_totals_inconsistent"));
});
