import test from "node:test";
import assert from "node:assert/strict";
import {
  createBrvmBulletinArchiveRecord,
  persistBrvmBulletin
} from "../src/domain/brvm-bulletin-archive-registry.mjs";

const bytes = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 55]);
const digest = "a".repeat(64);
const download = {
  bytes,
  manifest: {
    sourceUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf",
    finalUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf",
    contentType: "application/pdf",
    byteLength: bytes.byteLength,
    retrievedAt: "2026-12-22T11:00:00Z",
    sourceDocumentSha256: digest,
    verificationStatus: "downloaded-unreviewed"
  }
};

test("creates a content-addressed record without promoting verification", () => {
  const record = createBrvmBulletinArchiveRecord(download);
  assert.equal(record.key, `brvm/bulletins/sha256/${digest}.pdf`);
  assert.equal(record.verificationStatus, "downloaded-unreviewed");
  assert.equal(record.byteLength, bytes.byteLength);
});

test("persists through an injected write-if-absent adapter", async () => {
  let received;
  const result = await persistBrvmBulletin(download, {
    async putIfAbsent(value) { received = value; return { created: true }; }
  });
  assert.equal(received.key, result.key);
  assert.equal(received.bytes, bytes);
  assert.equal(result.storageStatus, "stored");
});

test("reports an existing content-addressed object without overwriting", async () => {
  const result = await persistBrvmBulletin(download, {
    async putIfAbsent() { return { created: false }; }
  });
  assert.equal(result.storageStatus, "already-present");
});

test("rejects mismatched byte length", () => {
  const invalid = { ...download, manifest: { ...download.manifest, byteLength: 99 } };
  assert.throws(() => createBrvmBulletinArchiveRecord(invalid), /byte length/);
});

test("rejects invalid digest and reviewed-status escalation", () => {
  const badDigest = { ...download, manifest: { ...download.manifest, sourceDocumentSha256: "not-a-digest" } };
  assert.throws(() => createBrvmBulletinArchiveRecord(badDigest), /SHA-256/);
  const escalated = { ...download, manifest: { ...download.manifest, verificationStatus: "verified" } };
  assert.throws(() => createBrvmBulletinArchiveRecord(escalated), /downloaded-unreviewed/);
});

test("rejects unapproved source and final URLs", () => {
  const invalidSource = { ...download, manifest: { ...download.manifest, sourceUrl: "https://evil.example/bulletin.pdf" } };
  const invalidFinal = { ...download, manifest: { ...download.manifest, finalUrl: "https://evil.example/bulletin.pdf" } };
  assert.throws(() => createBrvmBulletinArchiveRecord(invalidSource), /approved BRVM/);
  assert.throws(() => createBrvmBulletinArchiveRecord(invalidFinal), /approved BRVM/);
});

test("requires an ISO retrieval timestamp with timezone", () => {
  const invalid = { ...download, manifest: { ...download.manifest, retrievedAt: "2026-12-22 11:00:00" } };
  assert.throws(() => createBrvmBulletinArchiveRecord(invalid), /ISO timestamp/);
});

test("requires an explicit storage adapter and its result contract", async () => {
  await assert.rejects(() => persistBrvmBulletin(download, null), /storage adapter/);
  await assert.rejects(() => persistBrvmBulletin(download, {
    async putIfAbsent() { return {}; }
  }), /created field/);
});
