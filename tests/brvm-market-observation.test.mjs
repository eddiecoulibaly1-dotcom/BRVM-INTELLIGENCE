import test from "node:test";
import assert from "node:assert/strict";
import { createOfficialBrvmObservation, validateOfficialBrvmObservation } from "../src/domain/brvm-market-observation.mjs";

const valid = {
  instrumentType: "equity", symbol: "BICC", closePrice: 28150, currency: "XOF",
  sessionDate: "2026-12-18", retrievedAt: "2026-12-22T03:00:00Z",
  sourceUrl: "https://www.brvm.org/sites/default/files/boc_20261218.pdf",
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
  assert.equal(validateOfficialBrvmObservation({ ...valid, symbol: "BICC!" }).valid, false);
});
test("does not silently accept array inputs", () => {
  assert.equal(validateOfficialBrvmObservation([]).valid, false);
});
test("accepts strict ISO date and timestamp formats", () => {
  assert.equal(validateOfficialBrvmObservation(valid).valid, true);
  for (const sessionDate of ["18-12-2026", "2026-2-18", "2026-02-30"]) {
    assert.equal(validateOfficialBrvmObservation({ ...valid, sessionDate }).valid, false);
  }
  for (const retrievedAt of ["yesterday", "2026-12-22", "2026-12-22T03:00:00"]) {
    assert.equal(validateOfficialBrvmObservation({ ...valid, retrievedAt }).valid, false);
  }
});

test("accepts official BRVM bond codes with the .O suffix pattern", () => {
  const bond = {
    ...valid,
    instrumentType: "bond",
    symbol: "AFHB.O1"
  };
  assert.equal(validateOfficialBrvmObservation(bond).valid, true);
  assert.equal(createOfficialBrvmObservation(bond).verificationStatus, "document-backed-unreviewed");
  assert.equal(validateOfficialBrvmObservation({ ...bond, symbol: "BABS.O1" }).valid, true);
});

test("keeps equity and bond symbol formats separate", () => {
  assert.equal(validateOfficialBrvmObservation({ ...valid, symbol: "BICC.O1" }).valid, false);
  assert.equal(validateOfficialBrvmObservation({ ...valid, instrumentType: "bond", symbol: "AFHB" }).valid, false);
  assert.equal(validateOfficialBrvmObservation({ ...valid, instrumentType: "bond", symbol: "AFHB.X1" }).valid, false);
  assert.equal(validateOfficialBrvmObservation({ ...valid, instrumentType: "bond", symbol: "AFHB.O123" }).valid, false);
});
