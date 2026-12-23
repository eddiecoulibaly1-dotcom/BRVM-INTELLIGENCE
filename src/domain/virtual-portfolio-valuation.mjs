import { isEligibleForAnalysis, isObservationFresh } from "./market-data.mjs";

/**
 * Values a replayed virtual ledger only with eligible, fresh XOF observations.
 * Missing or stale prices keep the affected position unvalued; no estimate is substituted.
 */
export function valueVirtualPortfolio({ ledger, observations = [], now = Date.now(), maxAgeMs } = {}) {
  if (!ledger || ledger.valid !== true || !Array.isArray(ledger.positions) ||
      !Number.isSafeInteger(ledger.cashXof) || ledger.cashXof < 0) {
    return { valid: false, errors: ["valid_ledger_required"] };
  }
  if (!Array.isArray(observations)) {
    return { valid: false, errors: ["observations_must_be_array"] };
  }
  if (!Number.isFinite(now) || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
    return { valid: false, errors: ["valuation_freshness_policy_required"] };
  }

  const positions = [];
  let pricedPositionsValueXof = 0;
  let complete = true;

  for (const position of ledger.positions) {
    if (!position || typeof position.instrumentId !== "string" ||
        !Number.isSafeInteger(position.quantity) || position.quantity <= 0) {
      return { valid: false, errors: ["ledger_position_invalid"] };
    }
    const candidates = observations
      .filter(item => item?.instrumentId === position.instrumentId &&
        item.currency === "XOF" && Number.isSafeInteger(item.value) &&
        isEligibleForAnalysis(item) && isObservationFresh(item, { now, maxAgeMs }))
      .sort((a, b) => Date.parse(b.observedAt) - Date.parse(a.observedAt));

    const observation = candidates[0];
    if (!observation) {
      complete = false;
      positions.push({
        instrumentId: position.instrumentId,
        quantity: position.quantity,
        valuationStatus: "unavailable_no_fresh_verified_observation",
        marketValueXof: null
      });
      continue;
    }

    const marketValueXof = position.quantity * observation.value;
    if (!Number.isSafeInteger(marketValueXof) ||
        !Number.isSafeInteger(pricedPositionsValueXof + marketValueXof)) {
      return { valid: false, errors: ["position_valuation_out_of_range"] };
    }
    pricedPositionsValueXof += marketValueXof;
    positions.push({
      instrumentId: position.instrumentId,
      quantity: position.quantity,
      unitPriceXof: observation.value,
      marketValueXof,
      observedAt: observation.observedAt,
      source: observation.source,
      valuationStatus: "verified_fresh_observation"
    });
  }

  return {
    valid: true,
    currency: "XOF",
    cashXof: ledger.cashXof,
    positions,
    pricedPositionsValueXof,
    totalPortfolioValueXof: complete ? ledger.cashXof + pricedPositionsValueXof : null,
    valuationComplete: complete,
    status: complete ? "fully_valued_from_verified_observations" : "partial_valuation_missing_prices"
  };
}
