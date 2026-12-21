import test from "node:test";
import assert from "node:assert/strict";
import { createSimulationPortfolio, simulateBuy } from "../src/domain/simulation-portfolio.mjs";
import { getSimulationValuation } from "../src/domain/simulation-valuation.mjs";

const now = Date.now();
const source = { name: "Fixture documentaire de test", url: "https://example.org/market-fixture" };
function observation(instrumentId, value, overrides = {}) {
  return {
    instrumentId,
    instrumentType: "equity",
    value,
    currency: "XOF",
    observedAt: new Date(now).toISOString(),
    source,
    verificationStatus: "verified",
    ...overrides,
  };
}
function investedPortfolio() {
  const empty = createSimulationPortfolio({ createdAt: new Date(now).toISOString() });
  return simulateBuy(empty, observation("TEST-EQUITY", 2500), 4, { now });
}

test("values holdings from fresh verified observations and keeps cash separate", () => {
  const portfolio = investedPortfolio();
  const result = getSimulationValuation(portfolio, [observation("TEST-EQUITY", 2750)], { now });
  assert.equal(result.valuationStatus, "complete");
  assert.equal(result.marketValue, 11000);
  assert.equal(result.totalPortfolioValue, 501000);
  assert.equal(result.unrealizedPnl, 1000);
  assert.equal(result.cash, 490000);
});

test("does not publish an aggregate market value when one holding is missing", () => {
  const portfolio = investedPortfolio();
  const result = getSimulationValuation(portfolio, [], { now });
  assert.equal(result.valuationStatus, "incomplete");
  assert.equal(result.marketValue, null);
  assert.equal(result.totalPortfolioValue, null);
  assert.deepEqual(result.missingInstrumentIds, ["TEST-EQUITY"]);
  assert.equal(result.positions[0].marketValue, null);
});

test("does not value unverified or stale observations", () => {
  const portfolio = investedPortfolio();
  const unverified = observation("TEST-EQUITY", 2750, { verificationStatus: "unverified" });
  const result = getSimulationValuation(portfolio, [unverified], { now });
  assert.equal(result.valuationStatus, "incomplete");
  assert.equal(result.marketValue, null);
  const stale = observation("TEST-EQUITY", 2750, {
    observedAt: new Date(now - 25 * 60 * 60 * 1000).toISOString(),
  });
  assert.equal(getSimulationValuation(portfolio, [stale], { now }).marketValue, null);
});

test("rejects duplicate observations instead of choosing one silently", () => {
  const portfolio = investedPortfolio();
  assert.throws(
    () => getSimulationValuation(portfolio, [
      observation("TEST-EQUITY", 2750),
      observation("TEST-EQUITY", 2800),
    ], { now }),
    /duplicate_market_observation_for_instrument/
  );
});

test("rejects unsafe market value multiplication", () => {
  const empty = createSimulationPortfolio({ createdAt: new Date(now).toISOString() });
  const large = observation("TEST-EQUITY", Number.MAX_SAFE_INTEGER);
  const portfolio = {
    ...empty,
    cash: 0,
    positions: [{ instrumentId: "TEST-EQUITY", quantity: 2, invested: 500000, currency: "XOF" }],
  };
  assert.throws(
    () => getSimulationValuation(portfolio, [large], { now }),
    /position_market_value_exceeds_safe_integer/
  );
});

test("supports an empty portfolio without inventing market data", () => {
  const portfolio = createSimulationPortfolio({ createdAt: new Date(now).toISOString() });
  const result = getSimulationValuation(portfolio, [], { now });
  assert.equal(result.valuationStatus, "complete");
  assert.equal(result.marketValue, 0);
  assert.equal(result.totalPortfolioValue, 500000);
  assert.equal(result.unrealizedPnl, 0);
});


test("rejects a total portfolio value that exceeds the safe integer range", () => {
  const portfolio = {
    currency: "XOF",
    mode: "simulation_only",
    riskProfile: "balanced",
    initialCapital: 2,
    cash: 1,
    positions: [{
      instrumentId: "TEST-EQUITY",
      instrumentType: "equity",
      quantity: 1,
      invested: 1,
      currency: "XOF",
    }],
  };
  const market = observation("TEST-EQUITY", Number.MAX_SAFE_INTEGER);
  assert.throws(
    () => getSimulationValuation(portfolio, [market], { now }),
    /portfolio_total_value_exceeds_safe_integer/
  );
});
