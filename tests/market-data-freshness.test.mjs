import test from "node:test";
import assert from "node:assert/strict";
import { classifyMarketDataFreshness } from "../src/domain/market-data-freshness.mjs";

const policy = { currentThroughDays: 0, staleAfterDays: 3 };

test("same-day documentary observation is current but not live", () => {
  const result = classifyMarketDataFreshness({
    observedAt: "2026-12-18", asOfDate: "2026-12-18", ...policy
  });
  assert.equal(result.status, "current");
  assert.equal(result.ageDays, 0);
  assert.equal(result.eligibleForLiveDisplay, false);
  assert.equal(result.verificationUnaffected, true);
});

test("older observation is delayed or stale according to explicit thresholds", () => {
  const delayed = classifyMarketDataFreshness({
    observedAt: "2026-12-18", asOfDate: "2026-12-20", ...policy
  });
  const stale = classifyMarketDataFreshness({
    observedAt: "2026-12-18", asOfDate: "2026-12-22", ...policy
  });
  assert.equal(delayed.status, "delayed");
  assert.equal(stale.status, "stale");
});

test("rejects impossible dates, future observations and implicit thresholds", () => {
  assert.throws(() => classifyMarketDataFreshness({
    observedAt: "2026-02-31", asOfDate: "2026-03-01", ...policy
  }), /observed_at_invalid/);
  assert.throws(() => classifyMarketDataFreshness({
    observedAt: "2026-12-21", asOfDate: "2026-12-20", ...policy
  }), /observation_in_future/);
  assert.throws(() => classifyMarketDataFreshness({
    observedAt: "2026-12-18", asOfDate: "2026-12-20"
  }), /freshness_thresholds_invalid/);
});
