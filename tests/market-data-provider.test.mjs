import test from "node:test";
import assert from "node:assert/strict";
import { createMarketDataProvider } from "../src/domain/market-data-provider.mjs";

const observation = {
  instrumentId: "ABJC",
  instrumentType: "equity",
  value: 2850,
  currency: "XOF",
  observedAt: "2026-12-18T17:00:00.000Z",
  source: { name: "BRVM", url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote" },
  verificationStatus: "verified",
};

test("reports not_connected instead of fabricating a quote when no adapter exists", async () => {
  const provider = createMarketDataProvider();
  assert.equal(provider.status, "not_connected");
  assert.deepEqual(await provider.getLatestObservation("ABJC"), {
    status: "not_connected",
    observation: null,
    errors: ["market_data_provider_not_configured"],
  });
});

test("accepts only verified observations returned for the requested instrument", async () => {
  const provider = createMarketDataProvider({ adapter: { id: "test-adapter", fetchLatest: async () => observation } });
  const result = await provider.getLatestObservation("ABJC");
  assert.equal(result.status, "verified");
  assert.equal(result.observation.value, 2850);
});

test("rejects structurally valid but unverified observations", async () => {
  const provider = createMarketDataProvider({
    adapter: { id: "test-adapter", fetchLatest: async () => ({ ...observation, verificationStatus: "unverified" }) },
  });
  const result = await provider.getLatestObservation("ABJC");
  assert.equal(result.status, "rejected");
  assert.ok(result.errors.includes("observation_not_verified"));
});

test("rejects a provider response for a different instrument", async () => {
  const provider = createMarketDataProvider({
    adapter: { id: "test-adapter", fetchLatest: async () => ({ ...observation, instrumentId: "BOAC" }) },
  });
  const result = await provider.getLatestObservation("ABJC");
  assert.equal(result.status, "rejected");
  assert.deepEqual(result.errors, ["instrument_id_mismatch"]);
});

test("converts provider failures into an explicit unavailable state", async () => {
  const provider = createMarketDataProvider({
    adapter: { id: "test-adapter", fetchLatest: async () => { throw new Error("network"); } },
  });
  const result = await provider.getLatestObservation("ABJC");
  assert.equal(result.status, "unavailable");
  assert.equal(result.observation, null);
});
