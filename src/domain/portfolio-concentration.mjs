/**
 * Deterministic concentration metrics for an already-admitted virtual valuation.
 * This module does not infer sectors, risk ratings, returns or recommendations.
 */
export function analyzePortfolioConcentration(valuation) {
  const errors = [];
  if (!valuation || valuation.valid !== true || valuation.currency !== "XOF") {
    return { valid: false, errors: ["verified_xof_valuation_required"] };
  }
  if (!Number.isSafeInteger(valuation.cashXof) || valuation.cashXof < 0 ||
      !Number.isFinite(valuation.securitiesValueXof) || valuation.securitiesValueXof < 0 ||
      !Number.isFinite(valuation.totalValueXof) || valuation.totalValueXof <= 0 ||
      !Array.isArray(valuation.positions)) {
    return { valid: false, errors: ["valuation_structure_invalid"] };
  }
  const total = valuation.cashXof + valuation.securitiesValueXof;
  if (Math.abs(total - valuation.totalValueXof) > 0.01) {
    errors.push("valuation_totals_inconsistent");
  }
  const seen = new Set();
  let positionsTotal = 0;
  let largestPositionXof = 0;
  for (const position of valuation.positions) {
    if (!position || typeof position.instrumentId !== "string" ||
        !position.instrumentId.trim() || seen.has(position.instrumentId) ||
        !Number.isFinite(position.marketValueXof) || position.marketValueXof < 0) {
      errors.push("valued_position_invalid_or_duplicate");
      continue;
    }
    seen.add(position.instrumentId);
    positionsTotal += position.marketValueXof;
    largestPositionXof = Math.max(largestPositionXof, position.marketValueXof);
  }
  if (Math.abs(positionsTotal - valuation.securitiesValueXof) > 0.01) {
    errors.push("position_totals_inconsistent");
  }
  if (errors.length) return { valid: false, errors: [...new Set(errors)] };

  const positionWeights = valuation.positions.map(({ instrumentId, marketValueXof }) => ({
    instrumentId,
    weight: marketValueXof / valuation.totalValueXof,
  }));
  const cashWeight = valuation.cashXof / valuation.totalValueXof;
  const securitiesWeight = valuation.securitiesValueXof / valuation.totalValueXof;
  const hhi = positionWeights.reduce((sum, item) => sum + item.weight ** 2, cashWeight ** 2);
  return {
    valid: true,
    currency: "XOF",
    totalValueXof: valuation.totalValueXof,
    cashWeight,
    securitiesWeight,
    largestPositionWeight: largestPositionXof / valuation.totalValueXof,
    positionCount: valuation.positions.length,
    concentrationIndex: hhi * 10000,
    positionWeights,
    interpretation: "descriptive_only",
  };
}
