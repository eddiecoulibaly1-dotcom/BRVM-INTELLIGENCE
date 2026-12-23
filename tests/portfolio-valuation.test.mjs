import test from "node:test";
import assert from "node:assert/strict";
import { valueVirtualPortfolio } from "../src/domain/portfolio-valuation.mjs";

const now = Date.parse("2026-12-23T06:00:00.000Z");
const observation = {
  instrumentId: "EQ-1", instrumentType: "equity", value: 1250,
  currency: "XOF", observedAt: "2026-12-23T05:30:00.000Z",
  source: { name: "Source documentée", url: "https://example.org/bulletin" },
  verificationStatus: "verified",
};

test("values a virtual portfolio only from fresh verified observations", () => {
  const result = valueVirtualPortfolio({
    cashXof: 100000, positions: [{ instrumentId: "EQ-1", quantity: 8 }],
    observations: [observation], now, maxAgeMs: 60 * 60 * 1000,
  });
  assert.equal(result.valid, true);
  assert.equal(result.securitiesValueXof, 10000);
  assert.equal(result.totalValueXof, 110000);
});

test("fails closed when an observation is stale or unverified", () => {
  const stale = { ...observation, observedAt: "2026-12-20T05:30:00.000Z" };
  const result = valueVirtualPortfolio({
    cashXof: 100000, positions: [{ instrumentId: "EQ-1", quantity: 8 }],
    observations: [stale], now, maxAgeMs: 60 * 60 * 1000,
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("observation_not_admissible"));
});

test("does not invent a price when a held instrument has no observation", () => {
  const result = valueVirtualPortfolio({
    cashXof: 500000, positions: [{ instrumentId: "EQ-MISSING", quantity: 1 }],
    observations: [], now, maxAgeMs: 1000,
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("observation_missing"));
});

test("rejects invalid quantities and duplicate observations", () => {
  const result = valueVirtualPortfolio({
    cashXof: 500000, positions: [{ instrumentId: "EQ-1", quantity: 0 }],
    observations: [observation, observation], now, maxAgeMs: 1000,
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("position_invalid"));
  assert.ok(result.errors.includes("duplicate_observation"));
});
