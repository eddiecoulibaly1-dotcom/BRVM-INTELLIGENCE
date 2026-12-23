/**
 * Fail-closed valuation for a virtual XOF portfolio.
 * Only verified, structurally valid and policy-fresh observations are admitted.
 * This module performs no trading and never supplies missing market prices.
 */
import { isEligibleForAnalysis, isObservationFresh } from "./market-data.mjs";

export function valueVirtualPortfolio({ cashXof, positions, observations, now = Date.now(), maxAgeMs }) {
  const errors = [];
  if (!Number.isSafeInteger(cashXof) || cashXof < 0) errors.push("cash_xof_invalid");
  if (!Array.isArray(positions) || !Array.isArray(observations)) {
    return { valid: false, errors: [...errors, "positions_and_observations_required"] };
  }
  if (!Number.isFinite(maxAgeMs) || maxAgeMs < 0) errors.push("freshness_policy_required");
  const byInstrument = new Map();
  for (const observation of observations) {
    if (observation && typeof observation.instrumentId === "string") {
      if (byInstrument.has(observation.instrumentId)) errors.push("duplicate_observation");
      byInstrument.set(observation.instrumentId, observation);
    }
  }
  let securitiesValueXof = 0;
  const valuedPositions = [];
  for (const position of positions) {
    if (!position || typeof position.instrumentId !== "string" ||
        !Number.isSafeInteger(position.quantity) || position.quantity <= 0) {
      errors.push("position_invalid");
      continue;
    }
    const observation = byInstrument.get(position.instrumentId);
    if (!observation) {
      errors.push("observation_missing");
      continue;
    }
    if (!isEligibleForAnalysis(observation) ||
        !isObservationFresh(observation, { now, maxAgeMs })) {
      errors.push("observation_not_admissible");
      continue;
    }
    const value = observation.value * position.quantity;
    if (!Number.isSafeInteger(Math.round(value)) || !Number.isFinite(value)) {
      errors.push("position_value_out_of_range");
      continue;
    }
    securitiesValueXof += value;
    valuedPositions.push({ instrumentId: position.instrumentId, quantity: position.quantity, marketValueXof: value });
  }
  if (errors.length) return { valid: false, errors: [...new Set(errors)] };
  const totalValueXof = cashXof + securitiesValueXof;
  if (!Number.isSafeInteger(Math.round(totalValueXof)) || !Number.isFinite(totalValueXof)) {
    return { valid: false, errors: ["portfolio_value_out_of_range"] };
  }
  return { valid: true, currency: "XOF", cashXof, securitiesValueXof, totalValueXof, positions: valuedPositions };
}
