import test from "node:test";
import assert from "node:assert/strict";
import { createMarketDataProvider } from "../src/domain/market-data-provider.mjs";

test("rejects an empty instrument identifier without calling the adapter", async () => {
  let calls = 0;
  const provider = createMarketDataProvider({
    adapter: { id: "guard-test", fetchLatest: async () => { calls += 1; return null; } },
  });
  const result = await provider.getLatestObservation("   ");
  assert.equal(result.status, "rejected");
  assert.deepEqual(result.errors, ["instrument_id_required"]);
  assert.equal(calls, 0);
});

test("rejects a non-string instrument identifier without calling the adapter", async () => {
  let calls = 0;
  const provider = createMarketDataProvider({
    adapter: { id: "guard-test", fetchLatest: async () => { calls += 1; return null; } },
  });
  const result = await provider.getLatestObservation(null);
  assert.equal(result.status, "rejected");
  assert.deepEqual(result.errors, ["instrument_id_required"]);
  assert.equal(calls, 0);
});
