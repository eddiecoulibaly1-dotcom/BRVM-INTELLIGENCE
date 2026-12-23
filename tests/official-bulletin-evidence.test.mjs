import test from "node:test";
import assert from "node:assert/strict";
import { validateOfficialBulletinEvidence } from "../src/domain/official-bulletin-evidence.mjs";

const base = {
  publisher: "BRVM",
  bulletinNumber: 244,
  sessionDate: "2026-12-22",
  documentUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261222.pdf",
  retrievedAt: "2026-12-23T11:40:00Z",
  now: Date.parse("2026-12-23T11:50:00Z"),
};

test("accepts valid date and PDF metadata without claiming content authentication", () => {
  const result = validateOfficialBulletinEvidence(base);
  assert.equal(result.accepted, true);
  assert.equal(result.evidenceClass, "claimed_official_bulletin");
  assert.equal(result.contentAuthenticated, false);
});

test("rejects third-party hosts and non-PDF documents", () => {
  assert.ok(validateOfficialBulletinEvidence({ ...base, documentUrl: "https://brvmdata.com/bulletin.pdf" }).errors.includes("document_host_not_allowed"));
  assert.ok(validateOfficialBulletinEvidence({ ...base, documentUrl: "https://bfin.brvm.org/boc/latest.html" }).errors.includes("document_pdf_required"));
});

test("rejects unsafe URL components and non-HTTPS transport", () => {
  assert.ok(validateOfficialBulletinEvidence({ ...base, documentUrl: "http://bfin.brvm.org/boc/file.pdf" }).errors.includes("document_url_https_required"));
  assert.ok(validateOfficialBulletinEvidence({ ...base, documentUrl: "https://user@bfin.brvm.org/boc/file.pdf" }).errors.includes("document_url_unsafe_components"));
  assert.ok(validateOfficialBulletinEvidence({ ...base, documentUrl: "https://bfin.brvm.org:8443/boc/file.pdf" }).errors.includes("document_url_unsafe_components"));
});

test("rejects impossible dates, malformed timestamps and future retrieval", () => {
  assert.ok(validateOfficialBulletinEvidence({ ...base, bulletinNumber: 0 }).errors.includes("bulletin_number_invalid"));
  assert.ok(validateOfficialBulletinEvidence({ ...base, sessionDate: "2026-02-30" }).errors.includes("session_date_invalid"));
  assert.ok(validateOfficialBulletinEvidence({ ...base, retrievedAt: "2026-12-23 11:40:00" }).errors.includes("retrieved_at_invalid"));
  assert.ok(validateOfficialBulletinEvidence({ ...base, retrievedAt: "2026-12-24T00:00:00Z" }).errors.includes("retrieval_in_future"));
});
