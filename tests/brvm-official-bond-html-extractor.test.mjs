import test from "node:test";
import assert from "node:assert/strict";
import { extractOfficialBrvmBondTable } from "../src/domain/brvm-official-bond-html-extractor.mjs";

const html = `<html><table><tr><th>Code</th><th>Désignation</th><th>Date émission</th><th>Date échéance</th><th>Cours en valeur</th><th>Coupon couru</th><th>Date dernier paiement</th><th>Valeur dernier paiement</th></tr><tr><td>AFHB.O1</td><td>Obligation &amp; développement</td><td>01/12/2026</td><td>01/12/2041</td><td>10 000</td><td>238,04</td><td>28/07/2026</td><td>300,00</td></tr></table></html>`;

test("extracts raw BRVM bond cells without inventing values", () => {
  const rows = extractOfficialBrvmBondTable(html);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].code, "AFHB.O1");
  assert.equal(rows[0].name, "Obligation & développement");
  assert.equal(rows[0].marketValueXof, "10 000");
  assert.equal(rows[0].accruedCouponXof, "238,04");
});

test("returns an empty list for a valid header-only table", () => {
  assert.deepEqual(extractOfficialBrvmBondTable("<table><tr><th>Code</th><th>Désignation</th><th>Date émission</th><th>Cours en valeur</th><th>Coupon couru</th></tr></table>"), []);
});

test("rejects missing required columns", () => {
  assert.throws(() => extractOfficialBrvmBondTable("<table><tr><th>Code</th><th>Désignation</th></tr><tr><td>AFHB.O1</td><td>Bond</td></tr></table>"), /missing_issueDate/);
});

test("rejects oversized and non-HTML input", () => {
  assert.throws(() => extractOfficialBrvmBondTable(""), /invalid_or_too_large/);
  assert.throws(() => extractOfficialBrvmBondTable("x".repeat(2_000_001)), /invalid_or_too_large/);
});

test("does not mistake unrelated tables for the bond table", () => {
  assert.throws(() => extractOfficialBrvmBondTable("<table><tr><th>Nom</th><th>Valeur</th></tr><tr><td>A</td><td>B</td></tr></table>"), /table_not_found/);
});
