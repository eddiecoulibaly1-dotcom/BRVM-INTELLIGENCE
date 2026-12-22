import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBrvmObservationBatch } from "../src/domain/brvm-observation-batch.mjs";

const document = {
  sessionDate: "2026-12-21",
  retrievedAt: "2026-12-22T07:45:00Z",
  sourceUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf",
  sourceDocumentSha256: "a".repeat(64)
};

test("normalizes a French-formatted close price with document provenance", () => {
  const result = normalizeBrvmObservationBatch({
    document,
    rows: [{ instrumentType: "equity", symbol: "bicc", closePrice: "28 150" }]
  });
  assert.equal(result.accepted.length, 1);
  assert.equal(result.accepted[0].observation.closePrice, 28150);
  assert.equal(result.accepted[0].observation.verificationStatus, "document-backed-unreviewed");
});

test("rejects a missing price instead of converting it to zero", () => {
  const result = normalizeBrvmObservationBatch({
    document,
    rows: [{ instrumentType: "equity", symbol: "BICC", closePrice: "—" }]
  });
  assert.equal(result.accepted.length, 0);
  assert.match(result.rejected[0].errors[0], /closePrice/);
});

test("rejects duplicate symbols within one bulletin", () => {
  const result = normalizeBrvmObservationBatch({
    document,
    rows: [
      { instrumentType: "equity", symbol: "BICC", closePrice: "28 150" },
      { instrumentType: "equity", symbol: "BICC", closePrice: "28 200" }
    ]
  });
  assert.equal(result.accepted.length, 1);
  assert.ok(result.rejected[0].errors.includes("duplicate symbol in document"));
});

test("rejects rows whose document provenance is invalid", () => {
  const result = normalizeBrvmObservationBatch({
    document: { ...document, sourceDocumentSha256: "not-a-hash" },
    rows: [{ instrumentType: "equity", symbol: "BICC", closePrice: "28 150" }]
  });
  assert.equal(result.accepted.length, 0);
  assert.ok(result.rejected[0].errors.some((error) => error.includes("sourceDocumentSha256")));
});

test("rejects non-array rows and missing document metadata", () => {
  assert.throws(() => normalizeBrvmObservationBatch({ rows: {}, document }), /rows must be an array/);
  assert.throws(() => normalizeBrvmObservationBatch({ rows: [], document: null }), /document metadata is required/);
});

test("keeps valid and rejected rows separately with stable row numbers", () => {
  const result = normalizeBrvmObservationBatch({
    document,
    rows: [
      { instrumentType: "equity", symbol: "BICC", closePrice: "28 150" },
      { instrumentType: "equity", symbol: "BAD", closePrice: "N/A" }
    ]
  });
  assert.equal(result.total, 2);
  assert.equal(result.accepted[0].rowNumber, 1);
  assert.equal(result.rejected[0].rowNumber, 2);
  assert.equal(result.verificationStatus, "document-backed-unreviewed");
});
