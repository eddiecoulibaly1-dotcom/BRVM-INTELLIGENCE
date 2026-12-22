import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOfficialBrvmBondRow } from "../src/domain/brvm-official-bond-row.mjs";

const provenance = { sourceUrl: "https://www.brvm.org/fr/cours-obligations/0", retrievedAt: "2026-12-22T17:55:00Z" };
const row = { code: "AFHB.O1", name: "SOCIAL BOND AFINHAB 6,00 % 2026-2041", issueDate: "01/12/2026", maturityDate: "", marketValueXof: "10 000", accruedCouponXof: "238,04", lastPaymentDate: "28/07/2026", lastPaymentAmountXof: "300,00" };

test("normalizes BRVM bond table fields without deriving a yield", () => {
  const result = normalizeOfficialBrvmBondRow(row, provenance);
  assert.equal(result.code, "AFHB.O1");
  assert.equal(result.issueDate, "2026-12-01");
  assert.equal(result.maturityDate, null);
  assert.equal(result.marketValueXof, 10000);
  assert.equal(result.accruedCouponXof, 238.04);
  assert.equal(result.yieldAnnualEffectivePct, null);
  assert.match(result.yieldStatus, /missing_verified_cashflows/);
});

test("rejects unapproved source hosts", () => {
  assert.throws(() => normalizeOfficialBrvmBondRow(row, { ...provenance, sourceUrl: "https://example.com/bonds" }), /not_allowed/);
});

test("rejects malformed bond codes", () => {
  assert.throws(() => normalizeOfficialBrvmBondRow({ ...row, code: "AFHB" }, provenance), /bond_code_invalid/);
});

test("requires paired last-payment date and amount", () => {
  assert.throws(() => normalizeOfficialBrvmBondRow({ ...row, lastPaymentAmountXof: "" }, provenance), /must_be_paired/);
});

test("rejects invalid calendar dates", () => {
  assert.throws(() => normalizeOfficialBrvmBondRow({ ...row, issueDate: "31/02/2026" }, provenance), /date_invalid/);
});
