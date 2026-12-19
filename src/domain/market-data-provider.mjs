import { isEligibleForAnalysis, validateMarketObservation } from "./market-data.mjs";

/**
 * Provider boundary for future authenticated feeds.
 * No adapter is configured in this repository; absence is returned explicitly.
 */
export function createMarketDataProvider({ adapter = null } = {}) {
  if (adapter === null) {
    return Object.freeze({
      status: "not_connected",
      providerId: null,
      async getLatestObservation() {
        return Object.freeze({
          status: "not_connected",
          observation: null,
          errors: ["market_data_provider_not_configured"],
        });
      },
    });
  }

  if (typeof adapter.id !== "string" || !adapter.id.trim() ||
      typeof adapter.fetchLatest !== "function") {
    throw new TypeError("market_data_adapter_contract_invalid");
  }

  return Object.freeze({
    status: "configured",
    providerId: adapter.id,
    async getLatestObservation(instrumentId) {
      if (typeof instrumentId !== "string" || !instrumentId.trim()) {
        return Object.freeze({ status: "rejected", observation: null, errors: ["instrument_id_required"] });
      }
      let observation;
      try {
        observation = await adapter.fetchLatest(instrumentId);
      } catch {
        return Object.freeze({ status: "unavailable", observation: null, errors: ["provider_request_failed"] });
      }
      const validation = validateMarketObservation(observation);
      if (!validation.valid || !isEligibleForAnalysis(observation)) {
        return Object.freeze({
          status: "rejected",
          observation: null,
          errors: Object.freeze(validation.valid ? ["observation_not_verified"] : validation.errors),
        });
      }
      if (observation.instrumentId !== instrumentId) {
        return Object.freeze({ status: "rejected", observation: null, errors: ["instrument_id_mismatch"] });
      }
      return Object.freeze({ status: "verified", observation, errors: Object.freeze([]) });
    },
  });
}
