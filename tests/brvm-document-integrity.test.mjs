import test from "node:test";
import assert from "node:assert/strict";
import {
  createBrvmDocumentManifest,
  sha256Hex,
  verifyBrvmDocumentManifest,
} from "../src/domain/brvm-document-integrity.mjs";

const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
const input = {
  sourceId: "brvm-bulletin-pdf",
  sourceUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
  documentDate: "2026-12-18",
  fetchedAt: "2026-12-22T01:00:00Z",
  bytes,
};

test("creates a deterministic SHA-256 provenance manifest", () => {
  const manifest = createBrvmDocumentManifest(input);
  assert.equal(manifest.sha256, sha256Hex(bytes));
  assert.equal(manifest.byteLength, bytes.byteLength);
  assert.equal(manifest.authenticityStatus, "not_independently_verified");
  assert.equal(verifyBrvmDocumentManifest(manifest, bytes).valid, true);
});

test("detects a document changed after manifest creation", () => {
  const manifest = createBrvmDocumentManifest(input);
  const changed = new Uint8Array([...bytes, 0x00]);
  assert.deepEqual(verifyBrvmDocumentManifest(manifest, changed), {
    valid: false, reason: "manifest_byte_length_mismatch",
  });
});

test("detects same-length content tampering by hash", () => {
  const manifest = createBrvmDocumentManifest(input);
  const changed = new Uint8Array([...bytes]);
  changed[changed.length - 1] = 0x38;
  assert.equal(verifyBrvmDocumentManifest(manifest, changed).reason, "document_hash_mismatch");
});

test("rejects a lookalike source host", () => {
  assert.throws(() => createBrvmDocumentManifest({
    ...input, sourceUrl: "https://bfin.brvm.org.evil.example/bulletin.pdf",
  }), /document_source_url_rejected/);
});

test("rejects impossible document dates and invalid fetch timestamps", () => {
  assert.throws(() => createBrvmDocumentManifest({
    ...input, documentDate: "2026-02-30",
  }), /document_date_invalid/);
  assert.throws(() => createBrvmDocumentManifest({
    ...input, fetchedAt: "yesterday",
  }), /fetch_timestamp_invalid/);
});

test("rejects empty or non-byte document payloads", () => {
  assert.throws(() => createBrvmDocumentManifest({
    ...input, bytes: new Uint8Array(),
  }), /document_bytes_required/);
  assert.throws(() => createBrvmDocumentManifest({
    ...input, bytes: "not bytes",
  }), /document_bytes_required/);
});
