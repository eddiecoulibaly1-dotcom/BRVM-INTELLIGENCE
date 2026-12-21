import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBulletinEquityRow, parseFrenchNumber } from "../src/domain/brvm-bulletin-import.mjs";
import { isEligibleForAnalysis } from "../src/domain/market-data.mjs";

const bulletin = {
  sessionDate: "2026-12-18",
  documentUrl: "https://www.brvm.org/sites/default/files/boc_20261218.pdf",
};
const row = { symbol: "NSBC", close: "16 200", volume: "380", dailyVariation: "-1,22", page: 4 };

test("parses French formatted numbers without changing their value", () => {
  assert.equal(parseFrenchNumber("16 200"), 16200);
  assert.equal(parseFrenchNumber("6 222 855"), 6222855);
  assert.equal(parseFrenchNumber("-1,22"), -1.22);
  assert.equal(parseFrenchNumber("—"), null);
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
