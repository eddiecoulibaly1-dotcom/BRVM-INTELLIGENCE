import test from "node:test";
import assert from "node:assert/strict";
import { BRVM_MARKET_ACTIVITY_2026_12_17, validateBrvmMarketActivity } from "../src/domain/brvm-market-activity.mjs";

test("retains the official equity activity values and source date", () => {
  const snapshot = BRVM_MARKET_ACTIVITY_2026_12_17;
  assert.equal(snapshot.observedDate, "2026-12-17");
  assert.equal(snapshot.bulletinNumber, 241);
  assert.equal(snapshot.equities.marketCapitalizationXof, 18655102249851);
  assert.equal(snapshot.equities.tradedVolume, 706523);
  assert.equal(snapshot.equities.tradedValueXof, 963434082);
  assert.deepEqual(validateBrvmMarketActivity(snapshot), { valid: true, errors: [] });
});

test("preserves bond-market activity separately from equities", () => {
  const snapshot = BRVM_MARKET_ACTIVITY_2026_12_17;
  assert.equal(snapshot.bonds.marketCapitalizationXof, 13485945484006);
  assert.equal(snapshot.bonds.tradedVolume, 1033);
  assert.equal(snapshot.bonds.tradedValueXof, 9376333);
  assert.equal(snapshot.bonds.tradedSecurities, 12);
});

test("rejects a market breadth total that does not reconcile", () => {
  const invalid = {
    ...BRVM_MARKET_ACTIVITY_2026_12_17,
    equities: { ...BRVM_MARKET_ACTIVITY_2026_12_17.equities, declines: 32 },
  };
  assert.equal(validateBrvmMarketActivity(invalid).valid, false);
  assert.ok(validateBrvmMarketActivity(invalid).errors.includes("equities_breadth_total_mismatch"));
});

test("rejects unsafe values and any claim of a live feed", () => {
  const invalid = {
    ...BRVM_MARKET_ACTIVITY_2026_12_17,
    liveFeedConnected: true,
    bonds: { ...BRVM_MARKET_ACTIVITY_2026_12_17.bonds, tradedValueXof: Number.MAX_SAFE_INTEGER + 1 },
  };
  const result = validateBrvmMarketActivity(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("snapshot_must_not_claim_live_feed"));
  assert.ok(result.errors.includes("bonds_tradedValueXof_invalid"));
});
