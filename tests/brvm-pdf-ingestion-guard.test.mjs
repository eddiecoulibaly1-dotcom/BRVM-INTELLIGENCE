import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { archiveBrvmBulletinBytes, validateBrvmBulletinUrl } from "../src/domain/brvm-pdf-ingestion-guard.mjs";

const bytes = new TextEncoder().encode("%PDF-1.7\nBRVM bulletin test bytes");
const sourceUrl = "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf";
const retrievedAt = "2026-12-22T09:48:00Z";

test("allows only HTTPS PDF URLs on official BRVM hosts", () => {
  assert.equal(validateBrvmBulletinUrl(sourceUrl).valid, true);
  assert.equal(validateBrvmBulletinUrl("http://bfin.brvm.org/a.pdf").valid, false);
  assert.equal(validateBrvmBulletinUrl("https://example.org/a.pdf").valid, false);
  assert.equal(validateBrvmBulletinUrl("https://bfin.brvm.org.evil.test/a.pdf").valid, false);
  assert.equal(validateBrvmBulletinUrl("https://bfin.brvm.org/a.pdf?redirect=x").valid, false);
});

test("derives SHA-256 and immutable metadata from PDF bytes", () => {
  const result = archiveBrvmBulletinBytes({ sourceUrl, bytes, contentType: "application/pdf", retrievedAt });
  assert.equal(result.sourceDocumentSha256, createHash("sha256").update(bytes).digest("hex"));
  assert.equal(result.byteLength, bytes.byteLength);
  assert.equal(result.verificationStatus, "downloaded-unreviewed");
  assert.equal(Object.isFrozen(result), true);
});

test("rejects a redirect to a non-official host", () => {
  assert.throws(() => archiveBrvmBulletinBytes({
    sourceUrl, finalUrl: "https://evil.test/stolen.pdf", bytes,
    contentType: "application/pdf", retrievedAt
  }), /final URL/);
});

test("rejects HTML responses and fake PDF signatures", () => {
  assert.throws(() => archiveBrvmBulletinBytes({ sourceUrl, bytes, contentType: "text/html", retrievedAt }), /content type/);
  assert.throws(() => archiveBrvmBulletinBytes({
    sourceUrl, bytes: new TextEncoder().encode("<html>no</html>"),
    contentType: "application/pdf", retrievedAt
  }), /PDF signature/);
});

test("rejects oversized documents and timestamps without timezone", () => {
  assert.throws(() => archiveBrvmBulletinBytes({
    sourceUrl, bytes, contentType: "application/pdf", retrievedAt, maxBytes: 8
  }), /size/);
  assert.throws(() => archiveBrvmBulletinBytes({
    sourceUrl, bytes, contentType: "application/pdf", retrievedAt: "2026-12-22T09:48:00"
  }), /timezone/);
});
