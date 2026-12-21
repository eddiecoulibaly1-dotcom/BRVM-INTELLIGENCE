import test from "node:test";
import assert from "node:assert/strict";
import { validateBondCouponEvent, summarizeBondCoupons } from "../src/domain/bond-coupon-calendar.mjs";
import { BRVM_BOC_2026_12_09_COUPONS } from "../src/domain/brvm-bond-coupon-fixtures.mjs";

test("accepts the two CRRH coupon entries transcribed from the official bulletin", () => {
  for (const event of BRVM_BOC_2026_12_09_COUPONS) assert.equal(validateBondCouponEvent(event).valid, true);
});

test("scheduled coupon amounts remain forecasts and do not credit simulated cash", () => {
  const summary = summarizeBondCoupons(BRVM_BOC_2026_12_09_COUPONS, "2026-12-21");
  assert.equal(summary.scheduledXof, 262.81);
  assert.equal(summary.verifiedReceivedXof, 0);
  assert.equal(summary.cashCreditAllowed, false);
  assert.equal(summary.liveFeedConnected, false);
});

test("an overdue scheduled coupon is not silently marked paid", () => {
  const summary = summarizeBondCoupons(BRVM_BOC_2026_12_09_COUPONS, "2026-12-22");
  assert.equal(summary.scheduledXof, 0);
  assert.equal(summary.verifiedReceivedXof, 0);
});

test("paid status requires payment date and a proof document on an allowed HTTPS host", () => {
  const event = { ...BRVM_BOC_2026_12_09_COUPONS[0], status: "paid_verified" };
  assert.equal(validateBondCouponEvent(event).valid, false);
  assert.ok(validateBondCouponEvent(event).errors.includes("payment_proof_required"));
});

test("rejects fabricated or malformed amounts, currencies and untrusted URLs", () => {
  const invalid = {
    ...BRVM_BOC_2026_12_09_COUPONS[0],
    netAmount: 111.567,
    currency: "EUR",
    sourceUrl: "https://example.com/bulletin.pdf"
  };
  const result = validateBondCouponEvent(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("net_amount_invalid"));
  assert.ok(result.errors.includes("currency_must_be_XOF"));
  assert.ok(result.errors.includes("official_source_required"));
});

test("duplicate event ids are excluded from the summary", () => {
  const events = [BRVM_BOC_2026_12_09_COUPONS[0], BRVM_BOC_2026_12_09_COUPONS[0]];
  const summary = summarizeBondCoupons(events, "2026-12-21");
  assert.equal(summary.scheduledXof, 111.56);
  assert.equal(summary.invalidEvents.length, 1);
  assert.deepEqual(summary.invalidEvents[0].errors, ["duplicate_event_id"]);
});
