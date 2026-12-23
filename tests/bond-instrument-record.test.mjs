import test from "node:test";
import assert from "node:assert/strict";
import { validateBondInstrumentRecord } from "../src/domain/bond-instrument-record.mjs";

const valid = {
  code: "TEST.O1", issuer: "Émetteur fictif de test", currency: "XOF",
  faceValueXof: 100000, issueDate: "2026-01-01T00:00:00Z",
  maturityDate: "2031-01-01T00:00:00Z", couponRatePercent: 5,
  couponFrequencyPerYear: 1,
  source: { name: "Document de test", url: "https://www.brvm.org/document-test",
    observedAt: "2026-01-01T00:00:00Z", retrievedAt: "2026-01-01T00:01:00Z" },
};

test("validates internally consistent bond contract metadata without authenticating it", () => {
  const result = validateBondInstrumentRecord(valid);
  assert.equal(result.code, "TEST.O1");
  assert.equal(result.status, "structure_validated_not_authenticated");
  assert.equal(result.pricingEligible, false);
});

test("requires XOF and a positive nominal", () => {
  assert.throws(() => validateBondInstrumentRecord({ ...valid, currency: "EUR" }), /currency/);
  assert.throws(() => validateBondInstrumentRecord({ ...valid, faceValueXof: 0 }), /face_value/);
});

test("requires maturity strictly after issue date", () => {
  assert.throws(() => validateBondInstrumentRecord({ ...valid, maturityDate: valid.issueDate }), /maturity/);
});

test("rejects impossible calendar dates", () => {
  assert.throws(() => validateBondInstrumentRecord({ ...valid, issueDate: "2026-02-30T00:00:00Z" }), /issue_date/);
});

test("allows coupon terms to be explicitly unavailable", () => {
  const result = validateBondInstrumentRecord({ ...valid, couponRatePercent: null, couponFrequencyPerYear: null });
  assert.equal(result.couponRatePercent, null);
  assert.equal(result.couponFrequencyPerYear, null);
});

test("rejects invalid coupon assumptions", () => {
  assert.throws(() => validateBondInstrumentRecord({ ...valid, couponRatePercent: 100 }), /coupon_rate/);
  assert.throws(() => validateBondInstrumentRecord({ ...valid, couponFrequencyPerYear: 0 }), /frequency/);
});

test("requires HTTPS source provenance and ordered timestamps", () => {
  assert.throws(() => validateBondInstrumentRecord({ ...valid, source: { ...valid.source, url: "http://example.com" } }), /https/);
  assert.throws(() => validateBondInstrumentRecord({ ...valid, source: { ...valid.source, retrievedAt: "2025-01-01T00:00:00Z" } }), /retrieval/);
});

test("does not mark structurally valid metadata as authenticated or pricing eligible", () => {
  const result = validateBondInstrumentRecord(valid);
  assert.equal(result.pricingEligible, false);
  assert.equal(result.status, "structure_validated_not_authenticated");
});

test("accepts valid UTC fractional seconds at one to three digits", () => {
  for (const issueDate of ["2026-01-01T00:00:00.1Z", "2026-01-01T00:00:00.12Z", "2026-01-01T00:00:00.123Z"]) {
    assert.doesNotThrow(() => validateBondInstrumentRecord({ ...valid, issueDate }));
  }
});
