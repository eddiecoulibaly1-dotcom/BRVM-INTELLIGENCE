import test from "node:test";
import assert from "node:assert/strict";
import { BRVM_SESSION_STATUS_2026_12_21, validateBrvmSessionStatus } from "../src/domain/brvm-session-status.mjs";

test("records the BRVM closed-session status separately from the latest quote date", () => {
  assert.deepEqual(validateBrvmSessionStatus(BRVM_SESSION_STATUS_2026_12_21), { valid: true, errors: [] });
  assert.equal(BRVM_SESSION_STATUS_2026_12_21.sessionStatus, "closed");
  assert.equal(BRVM_SESSION_STATUS_2026_12_21.latestMarketDataDate, "2026-12-18");
  assert.equal(BRVM_SESSION_STATUS_2026_12_21.liveFeedConnected, false);
});

test("rejects a future-dated market observation", () => {
  const invalid = { ...BRVM_SESSION_STATUS_2026_12_21, latestMarketDataDate: "2026-12-22" };
  assert.equal(validateBrvmSessionStatus(invalid).valid, false);
});

test("rejects untrusted source hosts and an inconsistent check date", () => {
  const badHost = { ...BRVM_SESSION_STATUS_2026_12_21, source: { ...BRVM_SESSION_STATUS_2026_12_21.source, url: "https://example.org/market" } };
  const badDate = { ...BRVM_SESSION_STATUS_2026_12_21, source: { ...BRVM_SESSION_STATUS_2026_12_21.source, checkedAt: "2026-12-20" } };
  assert.equal(validateBrvmSessionStatus(badHost).valid, false);
  assert.equal(validateBrvmSessionStatus(badDate).valid, false);
});

test("does not allow the historical snapshot to claim a connected live feed", () => {
  const invalid = { ...BRVM_SESSION_STATUS_2026_12_21, liveFeedConnected: true };
  assert.equal(validateBrvmSessionStatus(invalid).valid, false);
});
