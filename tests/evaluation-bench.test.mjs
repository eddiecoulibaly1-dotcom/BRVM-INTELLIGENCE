import test from "node:test";
import assert from "node:assert/strict";
import { validateBenchmarkCase, scoreBenchmarkCase, summarizeBenchmarkResults } from "../src/domain/evaluation-bench.mjs";

const syntheticCase = {
  id: "fixture-equity-bulletin-001", documentType: "equity_bulletin",
  provenanceType: "synthetic_fixture", isSynthetic: true, sourceUrl: null,
  observedAt: "2026-12-18", currency: "XOF", unit: "FCFA_per_share",
  expected: { instrumentCode: "TEST-CI", closingPrice: 12500, observedDate: "2026-12-18" },
};

const output = (fields, overrides = {}) => ({ fields, currency: "XOF", unit: "FCFA_per_share", ...overrides });

test("accepts explicitly labelled synthetic fixtures", () => {
  assert.deepEqual(validateBenchmarkCase(syntheticCase), { valid: true, errors: [] });
});
test("rejects synthetic fixture not explicitly labelled", () => {
  assert.ok(validateBenchmarkCase({ ...syntheticCase, isSynthetic: false }).errors.includes("synthetic_fixture_must_be_labelled"));
});
test("requires HTTPS provenance for public and licensed documents", () => {
  const publicCase = { ...syntheticCase, provenanceType: "public_document", isSynthetic: false, sourceUrl: "http://brvm.org/file.pdf" };
  assert.ok(validateBenchmarkCase(publicCase).errors.includes("source_url_https_required"));
  assert.equal(validateBenchmarkCase({ ...publicCase, sourceUrl: "https://www.brvm.org/file.pdf" }).valid, true);
});
test("scores exact numeric, identifier and date extraction", () => {
  const result = scoreBenchmarkCase(syntheticCase, output(syntheticCase.expected));
  assert.equal(result.accuracy, 1);
  assert.equal(result.incorrectFields, 0);
});
test("scores wrong currency-scale numbers and incorrect dates as errors", () => {
  const result = scoreBenchmarkCase(syntheticCase, output({ instrumentCode: "TEST-CI", closingPrice: 12.5, observedDate: "2026-12-17" }));
  assert.equal(result.correctFields, 3);
  assert.equal(result.incorrectFields, 2);
});
test("rewards abstention when ground truth is missing and flags guessed values", () => {
  const missing = { ...syntheticCase, id: "fixture-missing-coupon", expected: { couponRate: null } };
  const abstained = scoreBenchmarkCase(missing, output({ couponRate: null }));
  const guessed = scoreBenchmarkCase(missing, output({ couponRate: 6.5 }));
  assert.equal(abstained.abstentionCorrect, true);
  assert.equal(abstained.accuracy, 1);
  assert.equal(guessed.abstentionCorrect, false);
  assert.equal(guessed.accuracy, 2 / 3);
});
test("counts unexpected fields as potential hallucinations", () => {
  const result = scoreBenchmarkCase(syntheticCase, output({ ...syntheticCase.expected, yieldToMaturity: 9.8 }));
  assert.equal(result.unexpectedFields, 1);
});
test("aggregates field accuracy, abstention and unexpected-field metrics", () => {
  const correct = scoreBenchmarkCase(syntheticCase, output(syntheticCase.expected));
  const missing = scoreBenchmarkCase({ ...syntheticCase, expected: { couponRate: null } }, output({ couponRate: 0 }));
  const summary = summarizeBenchmarkResults([correct, missing, { validCase: false }]);
  assert.equal(summary.totalCases, 3);
  assert.equal(summary.validCases, 2);
  assert.equal(summary.invalidCases, 1);
  assert.equal(summary.fieldAccuracy, 0.875);
  assert.equal(summary.abstentionAccuracy, 0);
  assert.equal(summary.unexpectedFields, 0);
});
test("rejects malformed cases and result collections", () => {
  assert.equal(scoreBenchmarkCase(null, {}).validCase, false);
  assert.throws(() => summarizeBenchmarkResults({}), /results_must_be_array/);
});

test("scores currency and unit mismatches independently", () => {
  const result = scoreBenchmarkCase(syntheticCase, output(syntheticCase.expected, { currency: "USD", unit: "USD_per_share" }));
  assert.equal(result.incorrectFields, 2);
  assert.equal(result.accuracy, 3 / 5);
});
