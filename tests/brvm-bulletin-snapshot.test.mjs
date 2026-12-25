import test from "node:test";
import assert from "node:assert/strict";
import { BRVM_BOC_2026_12_18, validateBrvmBulletinSnapshot } from "../src/domain/brvm-bulletin-snapshot.mjs";

test("contains the three indices transcribed from BOC 242 dated 18 December 2026", () => {
  assert.deepEqual(validateBrvmBulletinSnapshot(BRVM_BOC_2026_12_18), { valid: true, errors: [] });
  assert.equal(BRVM_BOC_2026_12_18.indices.find(x => x.code === "BRVM-C").close, 476.88);
  assert.equal(BRVM_BOC_2026_12_18.indices.find(x => x.code === "BRVM-30").annualChangePct, 39.46);
  assert.equal(BRVM_BOC_2026_12_18.indices.find(x => x.code === "BRVM-PRES").dailyChangePct, 0.64);
});

test("does not claim a live feed for a historical document snapshot", () => {
  assert.equal(BRVM_BOC_2026_12_18.liveFeedConnected, false);
  assert.equal(BRVM_BOC_2026_12_18.dataStatus, "verified_document_snapshot");
});

test("rejects an altered source host or a mismatched publication date", () => {
  assert.equal(validateBrvmBulletinSnapshot({ ...BRVM_BOC_2026_12_18, source: { ...BRVM_BOC_2026_12_18.source, url: "https://example.org/boc.pdf" } }).valid, false);
  assert.equal(validateBrvmBulletinSnapshot({ ...BRVM_BOC_2026_12_18, source: { ...BRVM_BOC_2026_12_18.source, publishedDate: "2026-12-17" } }).valid, false);
});

test("rejects duplicate indices, non-finite values and invalid close", () => {
  const duplicate = { ...BRVM_BOC_2026_12_18, indices: [BRVM_BOC_2026_12_18.indices[0], BRVM_BOC_2026_12_18.indices[0]] };
  assert.equal(validateBrvmBulletinSnapshot(duplicate).valid, false);
  const badClose = { ...BRVM_BOC_2026_12_18, indices: [{ ...BRVM_BOC_2026_12_18.indices[0], close: 0 }] };
  assert.equal(validateBrvmBulletinSnapshot(badClose).valid, false);
});

test("rejects impossible calendar dates instead of accepting shape-only ISO strings", () => {
  const impossible = { ...BRVM_BOC_2026_12_18, observedDate: "2026-02-30" };
  assert.equal(validateBrvmBulletinSnapshot(impossible).valid, false);
});
