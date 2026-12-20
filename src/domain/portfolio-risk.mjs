const PROFILE_LIMITS = Object.freeze({
  balanced: Object.freeze({ maxSinglePositionWeightPct: 25 })
});

/**
 * Assess concentration using invested cost only.
 * The threshold is a configurable simulation heuristic, not a market valuation
 * or personalized investment recommendation.
 */
export function assessPortfolioConcentration(summary, { maxSinglePositionWeightPct } = {}) {
  if (!summary || summary.mode !== "simulation_only" || summary.currency !== "XOF") {
    throw new TypeError("simulation_portfolio_summary_required");
  }
  if (summary.valuationBasis !== "cost_basis_only" || summary.marketValueAvailable !== false) {
    throw new TypeError("cost_basis_summary_required");
  }
  const defaultLimit = PROFILE_LIMITS[summary.riskProfile]?.maxSinglePositionWeightPct;
  const limit = maxSinglePositionWeightPct ?? defaultLimit;
  if (!Number.isFinite(limit) || limit <= 0 || limit > 100) {
    throw new RangeError("concentration_limit_invalid");
  }
  if (!Array.isArray(summary.positions)) {
    throw new TypeError("portfolio_positions_required");
  }
  const positions = summary.positions.map((position) => {
    if (!position || typeof position.instrumentId !== "string" ||
        !Number.isFinite(position.weightPct) || position.weightPct < 0 || position.weightPct > 100) {
      throw new TypeError("portfolio_position_weight_invalid");
    }
    return Object.freeze({
      instrumentId: position.instrumentId,
      weightPct: position.weightPct,
      status: position.weightPct > limit ? "concentrated" : "within_limit"
    });
  });
  const largest = positions.reduce((max, position) => Math.max(max, position.weightPct), 0);
  const categoryTotals = new Map();
  for (const position of positions) {
    const sourcePosition = summary.positions.find((item) => item.instrumentId === position.instrumentId);
    const category = sourcePosition?.instrumentType;
    if (typeof category !== "string" || !category.trim()) throw new TypeError("portfolio_position_category_required");
    categoryTotals.set(category, (categoryTotals.get(category) ?? 0) + position.weightPct);
  }
  const categoryAllocations = [...categoryTotals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([instrumentType, weightPct]) => Object.freeze({ instrumentType, weightPct }));
  return Object.freeze({
    riskProfile: summary.riskProfile,
    currency: "XOF",
    basis: "cost_basis_only",
    marketValuationAvailable: false,
    maxSinglePositionWeightPct: limit,
    largestPositionWeightPct: largest,
    concentrationStatus: largest > limit ? "concentration_alert" : "within_limit",
    positions: Object.freeze(positions),
    categoryAllocations: Object.freeze(categoryAllocations)
  });
}
