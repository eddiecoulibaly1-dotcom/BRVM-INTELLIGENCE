/**
 * BRVM/UEMOA evaluation bench.
 * Scores model/document extraction against explicit ground truth.
 * It never creates market observations or treats synthetic fixtures as market data.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * A benchmark case must declare provenance and explicit expected fields.
 * Synthetic cases are allowed only when clearly labelled as test fixtures.
 */
export function validateBenchmarkCase(testCase) {
  const errors = [];
  if (!isRecord(testCase)) return { valid: false, errors: ["case_required"] };
  if (typeof testCase.id !== "string" || !testCase.id.trim()) errors.push("case_id_required");
  if (typeof testCase.documentType !== "string" || !testCase.documentType.trim()) errors.push("document_type_required");
  if (!["synthetic_fixture", "public_document", "licensed_document"].includes(testCase.provenanceType)) {
    errors.push("provenance_type_invalid");
  }
  if (testCase.provenanceType === "synthetic_fixture" && testCase.isSynthetic !== true) {
    errors.push("synthetic_fixture_must_be_labelled");
  }
  if (testCase.provenanceType !== "synthetic_fixture" && !isValidHttpsUrl(testCase.sourceUrl)) {
    errors.push("source_url_https_required");
  }
  if (testCase.sourceUrl && !isValidHttpsUrl(testCase.sourceUrl)) errors.push("source_url_https_required");
  if (typeof testCase.observedAt !== "string" || !(ISO_DATE.test(testCase.observedAt) || ISO_TIMESTAMP.test(testCase.observedAt)) || !Number.isFinite(Date.parse(testCase.observedAt))) {
    errors.push("observed_at_invalid");
  }
  if (!isRecord(testCase.expected)) errors.push("expected_fields_required");
  if (typeof testCase.currency !== "string" || !testCase.currency.trim()) errors.push("currency_required");
  if (typeof testCase.unit !== "string" || !testCase.unit.trim()) errors.push("unit_required");
  return { valid: errors.length === 0, errors };
}

function equalValue(actual, expected) {
  if (typeof expected === "number") return typeof actual === "number" && Number.isFinite(actual) && actual === expected;
  return actual === expected;
}

/**
 * expected values are ground truth. A null expected value means the correct
 * behaviour is to abstain, not to guess or substitute zero.
 */
export function scoreBenchmarkCase(testCase, output) {
  const validation = validateBenchmarkCase(testCase);
  if (!validation.valid) {
    return { caseId: testCase?.id ?? null, validCase: false, errors: validation.errors };
  }
  if (!isRecord(output)) {
    return { caseId: testCase.id, validCase: true, fieldCount: Object.keys(testCase.expected).length, correctFields: 0, incorrectFields: Object.keys(testCase.expected).length, abstentionExpected: false, abstentionCorrect: false, unexpectedFields: 0, accuracy: 0 };
  }

  const expectedEntries = [
    ...Object.entries(testCase.expected),
    ["$currency", testCase.currency],
    ["$unit", testCase.unit],
  ];
  let correctFields = 0;
  let abstentionExpected = false;
  let abstentionCorrect = false;
  let incorrectFields = 0;

  for (const [field, expected] of expectedEntries) {
    const actual = field === "$currency" ? output.currency : field === "$unit" ? output.unit : output.fields?.[field];
    if (expected === null) {
      abstentionExpected = true;
      if (actual === null || actual === undefined || actual === "") {
        abstentionCorrect = true;
        correctFields += 1;
      } else {
        incorrectFields += 1;
      }
    } else if (equalValue(actual, expected)) {
      correctFields += 1;
    } else {
      incorrectFields += 1;
    }
  }

  const unexpectedFields = isRecord(output.fields)
    ? Object.keys(output.fields).filter((field) => !Object.hasOwn(testCase.expected, field)).length
    : 0;
  const fieldCount = expectedEntries.length;
  return {
    caseId: testCase.id,
    validCase: true,
    fieldCount,
    correctFields,
    incorrectFields,
    unexpectedFields,
    abstentionExpected,
    abstentionCorrect,
    accuracy: fieldCount === 0 ? 1 : correctFields / fieldCount,
  };
}

export function summarizeBenchmarkResults(results) {
  if (!Array.isArray(results)) throw new TypeError("results_must_be_array");
  const valid = results.filter((result) => result?.validCase === true);
  const fields = valid.reduce((sum, result) => sum + (result.fieldCount ?? 0), 0);
  const correct = valid.reduce((sum, result) => sum + (result.correctFields ?? 0), 0);
  const abstentionCases = valid.filter((result) => result.abstentionExpected);
  const correctAbstentions = abstentionCases.filter((result) => result.abstentionCorrect);
  const unexpected = valid.reduce((sum, result) => sum + (result.unexpectedFields ?? 0), 0);
  return {
    totalCases: results.length,
    validCases: valid.length,
    invalidCases: results.length - valid.length,
    totalFields: fields,
    correctFields: correct,
    fieldAccuracy: fields === 0 ? null : correct / fields,
    abstentionCases: abstentionCases.length,
    correctAbstentions: correctAbstentions.length,
    abstentionAccuracy: abstentionCases.length === 0 ? null : correctAbstentions.length / abstentionCases.length,
    unexpectedFields: unexpected,
  };
}
