import test from "node:test";
import assert from "node:assert/strict";
import { assessDatasetManifest } from "../src/domain/brvm-dataset-manifest.mjs";

const valid = {
  sourceId: "brvmdata-aggregator",
  table: "bfin_security_sessions",
  datasetUrl: "https://brvmdata.com/telechargements/bfin_security_sessions.csv",
  retrievedAt: "2026-12-23T01:45:00Z",
  rowCount: 193272,
  dateFrom: "2026-01-02",
  dateTo: "2026-12-22"
};

test("accepts a well-formed dataset manifest without treating it as publishable market data", () => {
  const result = assessDatasetManifest(valid);
  assert.equal(result.accepted, true);
  assert.equal(result.trust, "third_party_unverified");
  assert.equal(result.publishable, false);
  assert.equal(result.requiresRowLevelValidation, true);
});

test("rejects unregistered sources and URL host mismatches", () => {
  const result = assessDatasetManifest({ ...valid, sourceId: "unknown", datasetUrl: "https://example.org/data.csv" });
  assert.ok(result.errors.includes("source_not_registered"));
  assert.ok(result.errors.includes("dataset_url_not_allowed"));
});

test("rejects credentials, custom ports and non-HTTPS dataset URLs", () => {
  for (const datasetUrl of [
    "https://user:pass@brvmdata.com/data.csv",
    "https://brvmdata.com:8443/data.csv",
    "http://brvmdata.com/data.csv"
  ]) {
    assert.ok(assessDatasetManifest({ ...valid, datasetUrl }).errors.includes("dataset_url_not_allowed"));
  }
});

test("rejects invalid timestamps, row counts and inverted date ranges", () => {
  const result = assessDatasetManifest({ ...valid, retrievedAt: "2026-12-23", rowCount: -1, dateFrom: "2026-12-22", dateTo: "2026-01-01" });
  assert.ok(result.errors.includes("retrieved_at_invalid"));
  assert.ok(result.errors.includes("row_count_invalid"));
  assert.ok(result.errors.includes("date_range_inverted"));
});

test("rejects malformed table identifiers", () => {
  assert.ok(assessDatasetManifest({ ...valid, table: "../latest" }).errors.includes("table_name_invalid"));
});

test("requires dataset coverage bounds to be supplied as a pair", () => {
  const withoutStart = assessDatasetManifest({ ...valid, dateFrom: undefined });
  const withoutEnd = assessDatasetManifest({ ...valid, dateTo: undefined });
  assert.ok(withoutStart.errors.includes("date_range_incomplete"));
  assert.ok(withoutEnd.errors.includes("date_range_incomplete"));
});
