import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOfficialBrvmSnapshot } from "../src/domain/brvm-official-market-snapshot.mjs";

const valid = () => ({
  sourceUrl: "https://www.brvm.org/fr",
  observedAt: "2026-12-23T14:45:00Z",
  retrievedAt: "2026-12-23T15:00:00Z",
  delayMinutes: 15,
  sessionState: "open",
  quotes: [{ symbol: "ECOC", priceXof: 14440, dailyChangePct: -0.07 }]
});

test("normalizes a structurally valid delayed official-page snapshot", () => {
  const result = normalizeOfficialBrvmSnapshot(valid());
  assert.equal(result.valid, true);
  assert.equal(result.currency, "XOF");
  assert.equal(result.verification, "official_domain_metadata_only_content_not_cryptographically_authenticated");
});

test("rejects non-BRVM and insecure source URLs", () => {
  for (const sourceUrl of ["http://www.brvm.org/fr", "https://example.com/quotes"]) {
    assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), sourceUrl }).valid, false);
  }
});

test("rejects malformed timestamps and observations later than retrieval", () => {
  assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), observedAt: "23/12/2026" }).valid, false);
  assert.equal(normalizeOfficialBrvmSnapshot({
    ...valid(), observedAt: "2026-12-23T15:01:00Z"
  }).errors.includes("observation_after_retrieval"), true);
});

test("rejects invalid delay and session state", () => {
  assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), delayMinutes: -1 }).valid, false);
  assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), sessionState: "live" }).valid, false);
});

test("rejects duplicate symbols and malformed quote values", () => {
  const duplicate = valid();
  duplicate.quotes.push({ ...duplicate.quotes[0] });
  assert.equal(normalizeOfficialBrvmSnapshot(duplicate).errors.includes("duplicate_quote_symbol"), true);
  const badPrice = valid();
  badPrice.quotes[0].priceXof = 0;
  assert.equal(normalizeOfficialBrvmSnapshot(badPrice).valid, false);
});

test("never labels metadata checks as cryptographic content authentication", () => {
  const result = normalizeOfficialBrvmSnapshot(valid());
  assert.match(result.verification, /not_cryptographically_authenticated/);
});
