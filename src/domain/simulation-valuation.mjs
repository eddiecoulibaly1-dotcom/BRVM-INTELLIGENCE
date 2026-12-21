import { isEligibleForAnalysis, isObservationFresh } from "./market-data.mjs";
import { getSimulationSummary } from "./simulation-portfolio.mjs";

const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Values a virtual portfolio only when every held instrument has one fresh,
 * trusted observation. Missing or rejected prices make the aggregate value
 * unavailable; cost basis remains available through getSimulationSummary().
 */
export function getSimulationValuation(
  portfolio,
  observations,
  { now = Date.now(), maxAgeMs = DEFAULT_MAX_AGE_MS } = {}
) {
  const accounting = getSimulationSummary(portfolio);
  if (!Array.isArray(observations)) {
    throw new TypeError("market_observations_must_be_array");
  }
  if (!Number.isFinite(now) || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
    throw new RangeError("valuation_clock_or_max_age_invalid");
  }

  const byInstrument = new Map();
  for (const observation of observations) {
    if (!observation || typeof observation.instrumentId !== "string") {
      throw new TypeError("market_observation_instrument_id_required");
    }
    if (byInstrument.has(observation.instrumentId)) {
      throw new Error("duplicate_market_observation_for_instrument");
    }
    byInstrument.set(observation.instrumentId, observation);
  }

  const missing = [];
  const positions = portfolio.positions.map((position) => {
    const observation = byInstrument.get(position.instrumentId);
    if (!observation || !isEligibleForAnalysis(observation) ||
        !isObservationFresh(observation, { now, maxAgeMs })) {
      missing.push(position.instrumentId);
      return Object.freeze({
        instrumentId: position.instrumentId,
        quantity: position.quantity,
        invested: position.invested,
        marketValue: null,
        unrealizedPnl: null,
        valuationStatus: observation ? "unavailable_or_stale" : "missing",
      });
    }

    const marketValue = observation.value * position.quantity;
    if (!Number.isSafeInteger(marketValue)) {
      throw new RangeError("position_market_value_exceeds_safe_integer");
    }
    return Object.freeze({
      instrumentId: position.instrumentId,
      quantity: position.quantity,
      invested: position.invested,
      marketValue,
      unrealizedPnl: marketValue - position.invested,
      valuationStatus: "valued",
      observedAt: observation.observedAt,
      source: observation.source,
    });
  });

  const complete = missing.length === 0;
  const marketValue = complete
    ? positions.reduce((total, position) => {
      const next = total + position.marketValue;
      if (!Number.isSafeInteger(next)) {
        throw new RangeError("portfolio_market_value_exceeds_safe_integer");
      }
      return next;
    }, 0)
    : null;
  const unrealizedPnl = complete ? marketValue - accounting.invested : null;
  const totalPortfolioValue = complete ? portfolio.cash + marketValue : null;
  if (totalPortfolioValue !== null && !Number.isSafeInteger(totalPortfolioValue)) {
    throw new RangeError("portfolio_total_value_exceeds_safe_integer");
  }

  return Object.freeze({
    currency: "XOF",
    mode: "simulation_only",
    valuationStatus: complete ? "complete" : "incomplete",
    valuationBasis: complete ? "verified_fresh_market_observations" : "cost_basis_only",
    cash: portfolio.cash,
    investedCostBasis: accounting.invested,
    marketValue,
    totalPortfolioValue,
    unrealizedPnl,
    missingInstrumentIds: Object.freeze(missing),
    positions: Object.freeze(positions),
  });
}
