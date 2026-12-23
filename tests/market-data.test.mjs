import test from "node:test";
import assert from "node:assert/strict";
import { isEligibleForAnalysis, isObservationFresh, validateMarketObservation } from "../src/domain/market-data.mjs";

const validObservation = {
  instrumentId: "TEST-INSTRUMENT",
  instrumentType: "equity",
  value: 1000,
  currency: "XOF",
  observedAt: "2026-12-18T10:00:00.000Z",
  source: { name: "Source officielle", url: "https://example.org/market-data" },
  verificationStatus: "verified",
};

test("accepts a structurally valid, verified observation", () => {
  assert.deepEqual(validateMarketObservation(validObservation), { valid: true, errors: [] });
  assert.equal(isEligibleForAnalysis(validObservation), true);
});

test("rejects an observation without provenance", () => {
  const observation = { ...validObservation, source: null };
  assert.equal(validateMarketObservation(observation).valid, false);
  assert.equal(isEligibleForAnalysis(observation), false);
});

test("does not allow unverified data into analysis", () => {
  const observation = { ...validObservation, verificationStatus: "unverified" };
  assert.equal(validateMarketObservation(observation).valid, true);
  assert.equal(isEligibleForAnalysis(observation), false);
});

test("rejects non-positive values and non-XOF currencies", () => {
  const observation = { ...validObservation, value: 0, currency: "USD" };
  const result = validateMarketObservation(observation);
  assert.ok(result.errors.includes("value_must_be_positive_number"));
  assert.ok(result.errors.includes("currency_must_be_XOF"));
});

test("freshness requires an explicit age policy", () => {
  const now = Date.parse("2026-12-18T11:00:00.000Z");
  assert.equal(isObservationFresh(validObservation, { now, maxAgeMs: 60 * 60 * 1000 }), true);
  assert.equal(isObservationFresh(validObservation, { now }), false);
  assert.equal(isObservationFresh(validObservation, { now, maxAgeMs: 30 * 60 * 1000 }), false);
});

test("rejects impossible calendar dates instead of normalizing them", () => {
  const observation = { ...validObservation, observedAt: "2026-02-30T10:00:00.000Z" };
  assert.ok(validateMarketObservation(observation).errors.includes("observed_at_must_be_iso_date"));
});

test("rejects timestamps without an explicit UTC timezone", () => {
  const observation = { ...validObservation, observedAt: "2026-12-18T10:00:00" };
  assert.ok(validateMarketObservation(observation).errors.includes("observed_at_must_be_iso_date"));
});

test("rejects source URLs containing embedded credentials", () => {
  const observation = { ...validObservation, source: { name: "Source", url: "https://user:pass@example.org/data" } };
  assert.ok(validateMarketObservation(observation).errors.includes("source_url_credentials_or_host_invalid"));
});

test("accepts a valid date-only observation", () => {
  const observation = { ...validObservation, observedAt: "2026-12-18" };
  assert.equal(validateMarketObservation(observation).valid, true);
});

test("rejects explicit non-standard ports and URL fragments", () => {
  const port = { ...validObservation, source: { name: "Source", url: "https://example.org:8443/data" } };
  const fragment = { ...validObservation, source: { name: "Source", url: "https://example.org/data#section" } };
  assert.ok(validateMarketObservation(port).errors.includes("source_url_port_not_allowed"));
  assert.ok(validateMarketObservation(fragment).errors.includes("source_url_fragment_not_allowed"));
});

test("rejects a source URL whose host differs from its declared domain", () => {
  const observation = {
    ...validObservation,
    source: { name: "Source", domain: "brvm.org", url: "https://example.org/market-data" },
  };
  assert.ok(validateMarketObservation(observation).errors.includes("source_url_domain_mismatch"));
});
