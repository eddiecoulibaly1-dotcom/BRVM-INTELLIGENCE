import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_BRVM_PDF_MAX_BYTES,
  validateBrvmDocumentRedirect,
  validateBrvmPdfPayload,
} from "../src/domain/brvm-pdf-download-policy.mjs";

const current = "https://bfin.brvm.org/boc/index.aspx";
const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);

test("allows a relative redirect on the registered PDF host", () => {
  const result = validateBrvmDocumentRedirect(
    "brvm-bulletin-pdf", "/boc/BOC_JOUR/test.pdf", current, 0,
  );
  assert.equal(result.accepted, true);
  assert.equal(result.destination, "https://bfin.brvm.org/boc/BOC_JOUR/test.pdf");
});

test("rejects a redirect to a lookalike or unregistered host", () => {
  const result = validateBrvmDocumentRedirect(
    "brvm-bulletin-pdf", "https://bfin.brvm.org.attacker.example/file.pdf", current,
  );
  assert.deepEqual(result, { accepted: false, reason: "redirect_destination_rejected" });
});

test("rejects downgrade redirects and missing locations", () => {
  assert.equal(validateBrvmDocumentRedirect(
    "brvm-bulletin-pdf", "http://bfin.brvm.org/file.pdf", current,
  ).accepted, false);
  assert.equal(validateBrvmDocumentRedirect(
    "brvm-bulletin-pdf", "", current,
  ).reason, "redirect_location_missing");
});

test("enforces the redirect limit", () => {
  assert.equal(validateBrvmDocumentRedirect(
    "brvm-bulletin-pdf", "/next.pdf", current, 3,
  ).reason, "redirect_limit_exceeded");
});

test("accepts a bounded PDF body with a matching signature and length", () => {
  const result = validateBrvmPdfPayload({
    status: 200, contentType: "application/pdf; charset=binary",
    contentLength: pdf.byteLength, bytes: pdf,
  });
  assert.equal(result.accepted, true);
  assert.equal(result.byteLength, pdf.byteLength);
  assert.equal(result.reason, "pdf_payload_shape_valid_not_authenticity_verified");
});

test("rejects non-PDF MIME, non-success status, and missing PDF signature", () => {
  assert.equal(validateBrvmPdfPayload({
    status: 200, contentType: "text/html", bytes: pdf,
  }).reason, "content_type_not_pdf");
  assert.equal(validateBrvmPdfPayload({
    status: 302, contentType: "application/pdf", bytes: pdf,
  }).reason, "http_status_not_success");
  assert.equal(validateBrvmPdfPayload({
    status: 200, contentType: "application/pdf",
    bytes: new Uint8Array([1, 2, 3, 4, 5]),
  }).reason, "pdf_signature_missing");
});

test("rejects oversized bodies and mismatched content length", () => {
  assert.equal(validateBrvmPdfPayload({
    status: 200, contentType: "application/pdf",
    bytes: pdf, maxBytes: 5,
  }).reason, "document_size_out_of_bounds");
  assert.equal(validateBrvmPdfPayload({
    status: 200, contentType: "application/pdf",
    contentLength: 100, bytes: pdf,
  }).reason, "content_length_mismatch");
});

test("rejects invalid size policy", () => {
  assert.equal(validateBrvmPdfPayload({
    status: 200, contentType: "application/pdf", bytes: pdf, maxBytes: 0,
  }).reason, "max_bytes_invalid");
  assert.equal(DEFAULT_BRVM_PDF_MAX_BYTES, 25 * 1024 * 1024);
});
