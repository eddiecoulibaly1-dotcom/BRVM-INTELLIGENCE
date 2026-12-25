import test from "node:test";
import assert from "node:assert/strict";
import { createOfficialBrvmObservation, validateOfficialBrvmObservation } from "../src/domain/brvm-market-observation.mjs";

const valid = {
  instrumentType: "equity", symbol: "TEST", closePrice: 100, currency: "XOF",
  sessionDate: "2026-12-18", retrievedAt: "2026-12-22T03:00:00Z",
  sourceUrl: "https://www.brvm.org/sites/default/files/synthetic-test-fixture.pdf",
  sourceDocumentSha256: "a".repeat(64)
};

test("accepts a document-backed observation with explicit provenance", () => {
  assert.equal(validateOfficialBrvmObservation(valid).valid, true);
  assert.equal(createOfficialBrvmObservation(valid).verificationStatus, "document-backed-unreviewed");
});
test("rejects demo or missing provenance", () => {
  const result = validateOfficialBrvmObservation({ ...valid, sourceDocumentSha256: undefined });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("missing or invalid sourceDocumentSha256"));
});
test("rejects non-official hosts and HTTP", () => {
  for (const sourceUrl of ["https://brvm.org.attacker.example/file.pdf", "http://www.brvm.org/file.pdf"]) {
    assert.equal(validateOfficialBrvmObservation({ ...valid, sourceUrl }).valid, false);
  }
});
test("rejects impossible dates and non-finite prices", () => {
  assert.equal(validateOfficialBrvmObservation({ ...valid, sessionDate: "2026-02-30" }).valid, false);
  assert.equal(validateOfficialBrvmObservation({ ...valid, closePrice: Infinity }).valid, false);
});
test("rejects unsupported currencies and malformed symbols", () => {
  assert.equal(validateOfficialBrvmObservation({ ...valid, currency: "EUR" }).valid, false);
  assert.equal(validateOfficialBrvmObservation({ ...valid, symbol: "TEST!" }).valid, false);
});
test("does not silently accept array inputs", () => {
  assert.equal(validateOfficialBrvmObservation([]).valid, false);
});

test("accepts valid ISO dates including leap day and rejects normalized invalid dates", () => {
  assert.equal(validateOfficialBrvmObservation({ ...valid, sessionDate:"2024-02-29" }).valid, true);
  for (const sessionDate of ["2025-02-29","2026-13-01","2026-2-01"])
    assert.ok(validateOfficialBrvmObservation({...valid,sessionDate}).errors.includes("invalid sessionDate"));
});
test("requires valid UTC retrieval time and chronological consistency", () => {
  for (const retrievedAt of ["2026-02-30T03:00:00Z","2026-12-22T24:00:00Z","2026-12-22","2026-12-22T03:61:00Z"])
    assert.ok(validateOfficialBrvmObservation({...valid,retrievedAt}).errors.includes("invalid retrievedAt"));
  assert.ok(validateOfficialBrvmObservation({...valid,retrievedAt:"2026-12-17T23:59:59Z"}).errors.includes("sessionDate must not follow retrieval"));
});
test("rejects subdomain spoof and credentials even with syntactically valid hash",()=>{
  for(const sourceUrl of ["https://brvm.org.example.invalid/a","https://user:pass@www.brvm.org/a","https://www.brvm.org:8443/a"])
    assert.ok(validateOfficialBrvmObservation({...valid,sourceUrl}).errors.includes("sourceUrl is not an approved official HTTPS URL"));
});
test("a syntactically valid hash and approved URL never alone certify the observation",()=>{
  assert.equal(createOfficialBrvmObservation({...valid,verificationStatus:"verified"}).verificationStatus,"document-backed-unreviewed");
});
