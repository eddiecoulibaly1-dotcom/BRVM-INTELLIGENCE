import test from "node:test";
import assert from "node:assert/strict";
import { summarizeBondCashflows, validateBondCashflow } from "../src/domain/bond-cashflows.mjs";

const source = { name: "Avis officiel BRVM", url: "https://www.brvm.org/fr/avis" };
const event = (overrides = {}) => ({ id: "evt-1", instrumentId: "TPCI.O103", type: "coupon", paymentDate: "2026-12-21", amountXof: 1250, currency: "XOF", verificationStatus: "verified", source, ...overrides });

test("validates a sourced, verified coupon event", () => assert.equal(validateBondCashflow(event()).valid, true));
test("rejects impossible dates and unverified amounts", () => {
  assert.ok(validateBondCashflow(event({ paymentDate: "2026-02-30" })).errors.includes("payment_date_invalid"));
  assert.ok(validateBondCashflow(event({ verificationStatus: "unverified" })).errors.includes("cashflow_not_verified"));
});
test("aggregates supplied coupon and principal amounts by explicit date window", () => {
  const result = summarizeBondCashflows([
    event(), event({ id: "evt-2", type: "principal", amountXof: 5000, paymentDate: "2026-12-22" }),
    event({ id: "evt-3", paymentDate: "2027-01-02" }),
  ], { from: "2026-12-21", to: "2026-12-22" });
  assert.equal(result.couponTotalXof, 1250);
  assert.equal(result.principalTotalXof, 5000);
  assert.equal(result.totalCashflowXof, 6250);
  assert.equal(result.eventCount, 2);
  assert.equal(result.yieldCalculated, false);
});
test("rejects duplicate event identifiers and unsafe aggregate totals", () => {
  assert.throws(() => summarizeBondCashflows([event(), event()]), /duplicate_cashflow_id/);
  assert.throws(() => summarizeBondCashflows([
    event({ amountXof: Number.MAX_SAFE_INTEGER }), event({ id: "evt-2", amountXof: 1 }),
  ]), /cashflow_total_exceeds_safe_integer/);
  assert.throws(() => summarizeBondCashflows([
    event({ amountXof: Number.MAX_SAFE_INTEGER }),
    event({ id: "evt-2", type: "principal", amountXof: Number.MAX_SAFE_INTEGER }),
  ]), /cashflow_total_exceeds_safe_integer/);
});
