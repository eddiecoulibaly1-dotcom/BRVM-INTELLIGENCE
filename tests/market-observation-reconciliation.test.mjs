import test from "node:test";
import assert from "node:assert/strict";
import { reconcileMarketObservation } from "../src/domain/market-observation-reconciliation.mjs";

const normalized = {
  instrumentId: "NSBC", instrumentType: "equity", value: 16200,
  currency: "XOF", observedAt: "2026-12-18",
  source: { url: "https://www.brvm.org/sites/default/files/boc_20261218.pdf" },
  verificationStatus: "unverified",
};
const independent = {
  instrumentId: "NSBC", instrumentType: "equity", value: 16200,
  currency: "XOF", observedAt: "2026-12-18",
  sourceUrl: normalized.source.url, reviewStatus: "reviewed", page: 4,
};
const document = { sha256: "a".repeat(64), page: 4 };

test("reconciles matching independent transcription and preserves unverified status", () => {
  const result = reconcileMarketObservation(normalized, independent, document);
  assert.equal(result.reconciled, true);
  assert.equal(result.verificationStatus, "unverified");
  assert.equal(result.evidence.documentSha256, "a".repeat(64));
  assert.equal(result.nextRequiredAction, "trusted_reviewer_authorization");
});

test("rejects a mismatched independently transcribed price", () => {
  const result = reconcileMarketObservation(normalized, { ...independent, value: 16201 }, document);
  assert.equal(result.reconciled, false);
  assert.ok(result.errors.includes("field_mismatch:value"));
});

test("rejects missing or malformed document integrity evidence", () => {
  const result = reconcileMarketObservation(normalized, independent, { ...document, sha256: "not-a-hash" });
  assert.equal(result.reconciled, false);
  assert.ok(result.errors.includes("document_sha256_invalid"));
});

test("rejects page mismatch and non-reviewed transcription", () => {
  const result = reconcileMarketObservation(normalized, { ...independent, page: 5, reviewStatus: "pending" }, document);
  assert.equal(result.reconciled, false);
  assert.ok(result.errors.includes("page_mismatch"));
  assert.ok(result.errors.includes("independent_transcription_not_reviewed"));
});

test("never promotes an observation that is already marked verified", () => {
  const result = reconcileMarketObservation({ ...normalized, verificationStatus: "verified" }, independent, document);
  assert.equal(result.reconciled, false);
  assert.ok(result.errors.includes("normalized_status_not_unverified"));
});
