import test from "node:test";
import assert from "node:assert/strict";
import { BRVM_MARKET_LEADERS_2026_12_18, validateBrvmMarketLeaders } from "../src/domain/brvm-market-leaders.mjs";

test("validates official BOC 242 daily leaders and laggards", () => {
  const snapshot = BRVM_MARKET_LEADERS_2026_12_18;
  assert.deepEqual(validateBrvmMarketLeaders(snapshot), { valid: true, errors: [] });
  assert.equal(snapshot.top[0].symbol, "NEIC");
  assert.equal(snapshot.top[0].dailyChangePct, 7.26);
  assert.equal(snapshot.bottom[0].symbol, "UNLC");
  assert.equal(snapshot.bottom[0].dailyChangePct, -7.50);
});

test("keeps documentary data distinct from live market data", () => {
  assert.equal(BRVM_MARKET_LEADERS_2026_12_18.liveFeedConnected, false);
  assert.equal(BRVM_MARKET_LEADERS_2026_12_18.status, "verified_document_snapshot");
});

test("rejects invalid source, duplicate symbols and invalid prices", () => {
  const snapshot = BRVM_MARKET_LEADERS_2026_12_18;
  assert.equal(validateBrvmMarketLeaders({ ...snapshot, source: { ...snapshot.source, url: "http://example.org" } }).valid, false);
  assert.equal(validateBrvmMarketLeaders({ ...snapshot, top: [snapshot.top[0], snapshot.top[0], ...snapshot.top.slice(2)] }).valid, false);
  assert.equal(validateBrvmMarketLeaders({ ...snapshot, bottom: [{ ...snapshot.bottom[0], closeXof: 0 }, ...snapshot.bottom.slice(1)] }).valid, false);
});
