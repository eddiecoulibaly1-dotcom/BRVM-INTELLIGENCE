import test from "node:test";
import assert from "node:assert/strict";
import { assessBrvmDataProviderReadiness } from "../src/domain/brvm-data-provider-readiness.mjs";

const now = Date.parse("2026-12-23T09:57:00.000Z");
const approved = {
  intendedUse: "commercial",
  authorizationStatus: "approved_for_intended_use",
  transportConfigured: true,
  dataAsOf: "2026-12-22T22:45:00.000Z",
  lastSessionDate: "2026-12-21",
  now,
  maxAgeMs: 24 * 60 * 60 * 1000,
};

test("keeps the public third-party catalogue disconnected by default", () => {
  const result = assessBrvmDataProviderReadiness();
  assert.equal(result.ready, false);
  assert.equal(result.officialBrvmApi, false);
  assert.equal(result.observationsCreated, 0);
  assert.ok(result.errors.includes("source_terms_not_approved"));
  assert.ok(result.errors.includes("transport_not_configured"));
});

test("requires explicit approval and a configured transport before ingestion", () => {
  const result = assessBrvmDataProviderReadiness(approved);
  assert.equal(result.ready, true);
  assert.equal(result.ingestionAllowed, true);
  assert.equal(result.providerClass, "third_party_aggregator");
  assert.equal(result.observationsCreated, 0);
});

test("rejects lookalike hosts, credentials, non-HTTPS and non-standard ports", () => {
  for (const catalogueUrl of [
    "https://brvmdata.com.attacker.example/donnees/",
    "https://user:pass@brvmdata.com/donnees/",
    "http://brvmdata.com/donnees/",
    "https://brvmdata.com:8443/donnees/",
  ]) {
    const result = assessBrvmDataProviderReadiness({ ...approved, catalogueUrl });
    assert.equal(result.ready, false);
    assert.ok(result.errors.includes("catalogue_url_not_allowlisted"));
  }
});

test("requires explicit freshness policy and rejects stale snapshots", () => {
  const noPolicy = assessBrvmDataProviderReadiness({ ...approved, maxAgeMs: undefined });
  assert.ok(noPolicy.errors.includes("freshness_policy_required"));
  const stale = assessBrvmDataProviderReadiness({
    ...approved,
    dataAsOf: "2026-12-20T22:45:00.000Z",
  });
  assert.ok(stale.errors.includes("catalogue_snapshot_stale"));
});

test("rejects malformed, impossible and future catalogue dates", () => {
  const malformed = assessBrvmDataProviderReadiness({
    ...approved,
    lastSessionDate: "2026-02-30",
  });
  assert.ok(malformed.errors.includes("last_session_date_invalid"));
  const future = assessBrvmDataProviderReadiness({
    ...approved,
    dataAsOf: "2026-12-24T00:00:00.000Z",
  });
  assert.ok(future.errors.includes("catalogue_snapshot_in_future"));
});
