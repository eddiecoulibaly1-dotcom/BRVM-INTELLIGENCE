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

test("rejects a top list that is not ordered by daily gain", () => {
  const snapshot = BRVM_MARKET_LEADERS_2026_12_18;
  const reordered = [snapshot.top[1], snapshot.top[0], ...snapshot.top.slice(2)];
  assert.ok(validateBrvmMarketLeaders({ ...snapshot, top: reordered }).errors.includes("top_not_sorted_descending"));
});

test("rejects mixed-sign and overlapping top/bottom lists", () => {
  const snapshot = BRVM_MARKET_LEADERS_2026_12_18;
  const invalidTop = [{ ...snapshot.top[0], dailyChangePct: -1 }, ...snapshot.top.slice(1)];
  assert.ok(validateBrvmMarketLeaders({ ...snapshot, top: invalidTop }).errors.includes("top_change_must_be_positive"));
  const overlappingBottom = [{ ...snapshot.bottom[0], symbol: snapshot.top[0].symbol }, ...snapshot.bottom.slice(1)];
  assert.ok(validateBrvmMarketLeaders({ ...snapshot, bottom: overlappingBottom }).errors.includes("duplicate_symbol_across_lists"));
});

test("rejects impossible calendar dates and invalid bulletin identifiers", () => {
  const snapshot = BRVM_MARKET_LEADERS_2026_12_18;
  const invalidObservationDate = { ...snapshot, observedDate: "2026-02-30" };
  assert.ok(validateBrvmMarketLeaders(invalidObservationDate).errors.includes("observed_date_invalid"));
  const invalidPublishedDate = { ...snapshot, source: { ...snapshot.source, publishedDate: "2026-13-01" } };
  assert.ok(validateBrvmMarketLeaders(invalidPublishedDate).errors.includes("source_published_date_invalid"));
  assert.ok(validateBrvmMarketLeaders({ ...snapshot, bulletinNumber: 0 }).errors.includes("bulletin_number_invalid"));
});
