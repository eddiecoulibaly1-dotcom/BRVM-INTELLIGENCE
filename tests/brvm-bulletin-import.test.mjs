import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBulletinBondRow, normalizeBulletinEquityRow, parseFrenchNumber } from "../src/domain/brvm-bulletin-import.mjs";
import { isEligibleForAnalysis } from "../src/domain/market-data.mjs";

const bulletin = {
  sessionDate: "2026-12-18",
  documentUrl: "https://www.brvm.org/sites/default/files/boc_20261218.pdf",
};
const row = { symbol: "NSBC", close: "16 200", volume: "380", dailyVariation: "-1,22", page: 4 };

test("parses official French bulletin number conventions", () => {
  assert.equal(parseFrenchNumber("16 200"), 16200);
  assert.equal(parseFrenchNumber("6 222 855"), 6222855);
  assert.equal(parseFrenchNumber("-1,22"), -1.22);
  assert.equal(parseFrenchNumber("0,00"), 0);
  assert.equal(parseFrenchNumber("—"), null);
  assert.equal(parseFrenchNumber(16200), 16200);
});

test("rejects malformed grouping instead of silently changing the amount", () => {
  for (const malformed of ["1 2", "16 20", "1 2345", "1.234", "1,2,3", "12 34 567", "1  234"]) {
    assert.equal(parseFrenchNumber(malformed), null, `should reject ${JSON.stringify(malformed)}`);
  }
});

test("normalizes an extracted official bulletin row with date and provenance", () => {
  const result = normalizeBulletinEquityRow(row, bulletin);
  assert.equal(result.accepted, true);
  assert.equal(result.observation.instrumentId, "NSBC");
  assert.equal(result.observation.value, 16200);
  assert.equal(result.observation.currency, "XOF");
  assert.equal(result.observation.observedAt, "2026-12-18");
  assert.equal(result.observation.extractedFields.volume, 380);
  assert.equal(result.observation.provenance.page, 4);
});

test("matches the independently published NSBC example without promoting it to verified data", () => {
  const result = normalizeBulletinEquityRow(row, bulletin);
  assert.equal(result.accepted, true);
  assert.equal(result.observation.value, 16200);
  assert.equal(result.observation.extractedFields.volume, 380);
  assert.equal(result.observation.extractedFields.dailyVariationPercent, -1.22);
  assert.equal(result.observation.verificationStatus, "unverified");
});

test("normalized rows remain ineligible until independently reconciled", () => {
  const result = normalizeBulletinEquityRow(row, bulletin);
  assert.equal(result.observation.verificationStatus, "unverified");
  assert.equal(isEligibleForAnalysis(result.observation), false);
});

test("rejects a non-official document host", () => {
  const result = normalizeBulletinEquityRow(row, { ...bulletin, documentUrl: "https://example.org/fake.pdf" });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("document_url_not_official_https"));
});

test("rejects impossible dates and invalid market values", () => {
  const result = normalizeBulletinEquityRow({ ...row, close: "0", volume: "-3" }, { ...bulletin, sessionDate: "2026-02-30" });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("session_date_invalid"));
  assert.ok(result.errors.includes("close_price_invalid"));
  assert.ok(result.errors.includes("volume_invalid"));
});

test("rejects malformed symbols and missing variation", () => {
  const result = normalizeBulletinEquityRow({ ...row, symbol: "bad symbol", dailyVariation: "n/a" }, bulletin);
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("symbol_invalid"));
  assert.ok(result.errors.includes("daily_variation_invalid"));
});

test("rejects missing source URL instead of inventing provenance", () => {
  const result = normalizeBulletinEquityRow(row, { sessionDate: bulletin.sessionDate });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("document_url_invalid"));
});

test("normalizes a bond price and accrued coupon without calculating a yield", () => {
  const result = normalizeBulletinBondRow({
    code: "BIDC.O7",
    instrumentType: "corporate_bond",
    price: "5 000",
    accruedCoupon: "7,27",
    maturityDate: "2029-09-20",
    page: 8,
  }, bulletin);
  assert.equal(result.accepted, true);
  assert.equal(result.observation.instrumentId, "BIDC.O7");
  assert.equal(result.observation.value, 5000);
  assert.equal(result.observation.extractedFields.accruedCoupon, 7.27);
  assert.equal(result.observation.provenance.maturityDate, "2029-09-20");
  assert.equal(result.observation.verificationStatus, "unverified");
});

test("rejects invalid bond fields and keeps missing optional coupon distinct", () => {
  const invalid = normalizeBulletinBondRow({
    code: "bad code",
    instrumentType: "equity",
    price: "0",
    accruedCoupon: "-2",
    maturityDate: "2029-02-30",
  }, bulletin);
  assert.equal(invalid.accepted, false);
  assert.ok(invalid.errors.includes("instrument_code_invalid"));
  assert.ok(invalid.errors.includes("bond_instrument_type_invalid"));
  assert.ok(invalid.errors.includes("bond_price_invalid"));
  assert.ok(invalid.errors.includes("accrued_coupon_invalid"));
  assert.ok(invalid.errors.includes("maturity_date_invalid"));

  const missingCoupon = normalizeBulletinBondRow({
    code: "AFHB.O1",
    instrumentType: "sovereign_bond",
    price: "10 000",
  }, bulletin);
  assert.equal(missingCoupon.accepted, true);
  assert.equal(missingCoupon.observation.extractedFields.accruedCoupon, null);
});

test("rejects credentialed and non-standard-port official-looking bulletin URLs", () => {
  for (const documentUrl of [
    "https://user:password@www.brvm.org/sites/default/files/boc.pdf",
    "https://www.brvm.org:8443/sites/default/files/boc.pdf",
    "https://user@bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
  ]) {
    const result = normalizeBulletinEquityRow(row, { ...bulletin, documentUrl });
    assert.equal(result.accepted, false, documentUrl);
    assert.ok(result.errors.includes("document_url_not_official_https"), documentUrl);
  }
});

test("accepts the official BRVM bulletin delivery host bfin.brvm.org", () => {
  const result = normalizeBulletinEquityRow(row, {
    ...bulletin,
    documentUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
  });
  assert.equal(result.accepted, true);
  assert.equal(result.observation.verificationStatus, "unverified");
});
