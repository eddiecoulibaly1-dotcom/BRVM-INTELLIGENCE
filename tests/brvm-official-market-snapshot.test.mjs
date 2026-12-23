import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOfficialBrvmSnapshot } from "../src/domain/brvm-official-market-snapshot.mjs";
const valid = () => ({
  sourceUrl: "https://www.brvm.org/fr", observedAt: "2026-12-23T14:45:00Z",
  retrievedAt: "2026-12-23T15:00:00Z", delayMinutes: 15, sessionState: "open",
  quotes: [{ symbol: "ECOC", priceXof: 14440, dailyChangePct: -0.07 }]
});
test("normalizes valid delayed BRVM snapshot and keeps trust limitation explicit", () => {
  const result = normalizeOfficialBrvmSnapshot(valid());
  assert.equal(result.valid, true);
  assert.equal(result.currency, "XOF");
  assert.match(result.verification, /not_cryptographically_authenticated/);
});
test("rejects non-BRVM and insecure source URLs", () => {
  for (const sourceUrl of ["http://www.brvm.org/fr", "https://example.com/quotes"])
    assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), sourceUrl }).valid, false);
});
test("rejects malformed timestamps and impossible UTC calendar dates", () => {
  for (const observedAt of ["23/12/2026", "2026-02-30T14:45:00Z", "2026-13-01T14:45:00Z", "2026-12-23T25:45:00Z"])
    assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), observedAt }).valid, false);
});
test("rejects observations later than retrieval", () => {
  const result = normalizeOfficialBrvmSnapshot({ ...valid(), observedAt: "2026-12-23T15:01:00Z" });
  assert.equal(result.errors.includes("observation_after_retrieval"), true);
});
test("accepts valid fractional UTC precision without violating the publication delay", () => {
  for (const observedAt of ["2026-12-23T14:45:00.1Z", "2026-12-23T14:45:00.12Z", "2026-12-23T14:45:00.123Z"]) {
    const snapshot = { ...valid(), observedAt, retrievedAt: "2026-12-23T15:00:01Z" };
    assert.equal(normalizeOfficialBrvmSnapshot(snapshot).valid, true);
  }
});
test("rejects invalid delay and session state", () => {
  assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), delayMinutes: -1 }).valid, false);
  assert.equal(normalizeOfficialBrvmSnapshot({ ...valid(), sessionState: "live" }).valid, false);
});
test("rejects duplicate symbols and malformed quote values", () => {
  const duplicate = valid(); duplicate.quotes.push({ ...duplicate.quotes[0] });
  assert.equal(normalizeOfficialBrvmSnapshot(duplicate).errors.includes("duplicate_quote_symbol"), true);
  const badPrice = valid(); badPrice.quotes[0].priceXof = 0;
  assert.equal(normalizeOfficialBrvmSnapshot(badPrice).valid, false);
});
test("rejects retrieval before declared publication delay", () => {
  const result = normalizeOfficialBrvmSnapshot({ ...valid(), retrievedAt: "2026-12-23T14:59:59Z" });
  assert.equal(result.valid, false);
  assert.equal(result.errors.includes("retrieval_before_declared_delay"), true);
});
test("accepts retrieval exactly at declared delay boundary", () => {
  assert.equal(normalizeOfficialBrvmSnapshot(valid()).valid, true);
});
