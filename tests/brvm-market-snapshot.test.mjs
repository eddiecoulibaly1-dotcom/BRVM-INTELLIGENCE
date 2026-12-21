import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBrvmMarketSnapshot } from "../src/domain/brvm-market-snapshot.mjs";

const valid = {
  sourceUrl: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote",
  observedAt: "2026-12-21T15:24:00Z",
  delayedMinutes: 0,
  sessionStatus: "closed",
  instruments: [{ symbol: "NSBC", price: 16200, changePct: -0.62 }],
};

test("normalizes an official BRVM snapshot but never verifies its quotes", () => {
  const result = normalizeBrvmMarketSnapshot(valid);
  assert.equal(result.accepted, true);
  assert.equal(result.currency, "XOF");
  assert.equal(result.instruments[0].dataStatus, "unverified");
  assert.equal(result.nextRequiredAction, "official_bulletin_reconciliation");
});

test("accepts the canonical BRVM apex domain over HTTPS", () => {
  const result = normalizeBrvmMarketSnapshot({
    ...valid,
    sourceUrl: "https://brvm.org/fr/bulletins-officiels-de-la-cote",
  });
  assert.equal(result.accepted, true);
});

test("rejects insecure source URLs", () => {
  const result = normalizeBrvmMarketSnapshot({ ...valid, sourceUrl: "http://www.brvm.org" });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("official_https_source_required"));
});

test("rejects HTTPS URLs outside the BRVM host allowlist", () => {
  for (const sourceUrl of [
    "https://brvm.org.attacker.example/market",
    "https://brvm.example/market",
    "https://attacker.example/?next=https://www.brvm.org",
    "https://user:password@www.brvm.org/market",
    "https://www.brvm.org:8443/market",
  ]) {
    const result = normalizeBrvmMarketSnapshot({ ...valid, sourceUrl });
    assert.equal(result.accepted, false, sourceUrl);
    assert.ok(result.errors.includes("official_brvm_host_required"), sourceUrl);
  }
});

test("rejects malformed timestamps and negative delay", () => {
  const result = normalizeBrvmMarketSnapshot({ ...valid, observedAt: "21/12/2026", delayedMinutes: -1 });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("observed_at_invalid"));
  assert.ok(result.errors.includes("delay_minutes_invalid"));
});

test("rejects impossible calendar dates and out-of-range time components", () => {
  for (const observedAt of [
    "2026-02-30T12:00:00Z",
    "2026-13-01T12:00:00Z",
    "2026-12-21T24:00:00Z",
    "2026-12-21T12:60:00Z",
    "2026-12-21T12:00:60Z",
  ]) {
    const result = normalizeBrvmMarketSnapshot({ ...valid, observedAt });
    assert.equal(result.accepted, false, observedAt);
    assert.ok(result.errors.includes("observed_at_invalid"), observedAt);
  }
});

test("accepts valid fractional seconds", () => {
  const result = normalizeBrvmMarketSnapshot({ ...valid, observedAt: "2026-12-21T15:24:00.125Z" });
  assert.equal(result.accepted, true);
});

test("rejects duplicate instrument symbols to avoid ambiguous snapshots", () => {
  const result = normalizeBrvmMarketSnapshot({
    ...valid,
    instruments: [
      { symbol: "NSBC", price: 16200 },
      { symbol: "NSBC", price: 16100 },
    ],
  });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("instrument_symbol_duplicate:1"));
});

test("rejects invalid symbols, non-positive prices and non-finite changes", () => {
  const result = normalizeBrvmMarketSnapshot({
    ...valid,
    instruments: [
      { symbol: "nsbc", price: 16200, changePct: 1 },
      { symbol: "ABJC", price: 0, changePct: 1 },
      { symbol: "BICC", price: 10, changePct: Number.NaN },
    ],
  });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("instrument_symbol_invalid:0"));
  assert.ok(result.errors.includes("instrument_price_invalid:1"));
  assert.ok(result.errors.includes("instrument_change_invalid:2"));
});

test("rejects empty instrument lists and unknown session status", () => {
  const result = normalizeBrvmMarketSnapshot({ ...valid, instruments: [], sessionStatus: "trading" });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("instruments_required"));
  assert.ok(result.errors.includes("session_status_invalid"));
});

test("rejects arrays as snapshots", () => {
  assert.deepEqual(normalizeBrvmMarketSnapshot([]), {
    accepted: false,
    errors: ["snapshot_required"],
  });
});
