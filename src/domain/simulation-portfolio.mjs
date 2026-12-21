import { isEligibleForAnalysis, isObservationFresh } from "./market-data.mjs";

export const DEFAULT_SIMULATION_CAPITAL_XOF = 500_000;
export const DEFAULT_RISK_PROFILE = "balanced";

export function createSimulationPortfolio({
  initialCapital = DEFAULT_SIMULATION_CAPITAL_XOF,
  riskProfile = DEFAULT_RISK_PROFILE,
  createdAt = new Date().toISOString(),
} = {}) {
  if (!Number.isSafeInteger(initialCapital) || initialCapital <= 0) {
    throw new RangeError("initial_capital_must_be_positive_integer");
  }
  if (riskProfile !== "balanced") {
    throw new RangeError("unsupported_risk_profile");
  }
  if (!Number.isFinite(Date.parse(createdAt))) {
    throw new TypeError("created_at_must_be_iso_date");
  }
  return Object.freeze({
    id: "simulation-local",
    currency: "XOF",
    riskProfile,
    initialCapital,
    cash: initialCapital,
    positions: Object.freeze([]),
    createdAt,
    mode: "simulation_only",
  });
}

function inspectPortfolioAccounting(portfolio) {
  if (!portfolio || portfolio.mode !== "simulation_only" || portfolio.currency !== "XOF") {
    throw new TypeError("simulation_portfolio_required");
  }
  if (!Number.isSafeInteger(portfolio.initialCapital) || portfolio.initialCapital <= 0 ||
      !Number.isSafeInteger(portfolio.cash) || portfolio.cash < 0 ||
      !Array.isArray(portfolio.positions)) {
    throw new TypeError("portfolio_accounting_fields_invalid");
  }

  const ids = new Set();
  const invested = portfolio.positions.reduce((total, position) => {
    if (!position || typeof position.instrumentId !== "string" || !position.instrumentId.trim() ||
        ids.has(position.instrumentId) ||
        !Number.isSafeInteger(position.quantity) || position.quantity <= 0 ||
        !Number.isSafeInteger(position.invested) || position.invested < 0 ||
        position.currency !== "XOF") {
      throw new TypeError("portfolio_position_invalid_or_duplicated");
    }
    ids.add(position.instrumentId);
    if (!Number.isSafeInteger(total + position.invested)) {
      throw new RangeError("portfolio_invested_total_exceeds_safe_integer");
    }
    return total + position.invested;
  }, 0);

  const accountedCapital = portfolio.cash + invested;
  if (!Number.isSafeInteger(accountedCapital)) {
    throw new RangeError("portfolio_accounted_capital_exceeds_safe_integer");
  }
  if (accountedCapital !== portfolio.initialCapital) {
    throw new RangeError("portfolio_accounting_mismatch");
  }
  return { invested, accountedCapital };
}

/**
 * Adds a virtual position only from a trusted, verified market observation.
 * This is an in-memory calculation: it never submits an order.
 */
export function simulateBuy(portfolio, observation, quantity, { now = Date.now(), maxAgeMs = 24 * 60 * 60 * 1000 } = {}) {
  inspectPortfolioAccounting(portfolio);
  if (!isEligibleForAnalysis(observation)) {
    throw new Error("market_observation_not_verified");
  }
  if (!isObservationFresh(observation, { now, maxAgeMs })) {
    throw new Error("market_observation_stale_or_future");
  }
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new RangeError("quantity_must_be_positive_integer");
  }
  const cost = observation.value * quantity;
  if (!Number.isSafeInteger(cost) || cost > portfolio.cash) {
    throw new RangeError("insufficient_simulation_cash");
  }

  const existing = portfolio.positions.find(
    (position) => position.instrumentId === observation.instrumentId
  );
  if (existing && (
    !Number.isSafeInteger(existing.quantity + quantity) ||
    !Number.isSafeInteger(existing.invested + cost)
  )) {
    throw new RangeError("position_totals_exceed_safe_integer");
  }
  const positions = existing
    ? portfolio.positions.map((position) => position.instrumentId === observation.instrumentId
      ? { ...position, quantity: position.quantity + quantity, invested: position.invested + cost }
      : position)
    : [...portfolio.positions, {
      instrumentId: observation.instrumentId,
      instrumentType: observation.instrumentType,
      quantity,
      invested: cost,
      currency: "XOF",
      source: observation.source,
      observedAt: observation.observedAt,
    }];

  return Object.freeze({
    ...portfolio,
    cash: portfolio.cash - cost,
    positions: Object.freeze(positions.map((position) => Object.freeze(position))),
  });
}

export function getSimulationSummary(portfolio) {
  const { invested, accountedCapital } = inspectPortfolioAccounting(portfolio);
  const cashWeightPct = accountedCapital === 0 ? 0 : (portfolio.cash / accountedCapital) * 100;
  const positions = portfolio.positions.map((position) => Object.freeze({
    instrumentId: position.instrumentId,
    instrumentType: position.instrumentType,
    quantity: position.quantity,
    invested: position.invested,
    weightPct: accountedCapital === 0 ? 0 : (position.invested / accountedCapital) * 100,
  }));
  const largestPositionWeightPct = positions.reduce(
    (largest, position) => Math.max(largest, position.weightPct),
    0
  );
  return Object.freeze({
    initialCapital: portfolio.initialCapital,
    cash: portfolio.cash,
    invested,
    accountedCapital,
    cashWeightPct,
    investedWeightPct: accountedCapital === 0 ? 0 : (invested / accountedCapital) * 100,
    largestPositionWeightPct,
    positions: Object.freeze(positions),
    valuationBasis: "cost_basis_only",
    marketValueAvailable: false,
    currency: "XOF",
    riskProfile: portfolio.riskProfile,
    mode: portfolio.mode,
  });
}
