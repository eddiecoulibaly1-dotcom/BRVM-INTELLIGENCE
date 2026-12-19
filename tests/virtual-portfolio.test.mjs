import test from "node:test";
import assert from "node:assert/strict";
import { createVirtualPortfolio, recordVirtualTrade, summarizeVirtualPortfolio } from "../src/domain/virtual-portfolio.mjs";
const evidence = { status: "verified_market_observation", observedAt: "2026-12-18T16:00:00Z", sourceUrl: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote" };
const buy = { instrumentId: "ABJC", side: "buy", quantity: 2, unitPriceXof: 2500, feesXof: 100, priceEvidence: evidence };

test("initializes a balanced virtual portfolio at 500,000 XOF", () => {
  const p = createVirtualPortfolio();
  assert.equal(p.initialCapitalXof, 500000);
  assert.equal(p.profile, "balanced");
  assert.equal(summarizeVirtualPortfolio(p).cashXof, 500000);
});
test("records a virtual buy and computes cash and position", () => {
  const p = recordVirtualTrade(createVirtualPortfolio(), buy);
  const s = summarizeVirtualPortfolio(p);
  assert.equal(s.cashXof, 494900);
  assert.equal(s.positions.ABJC, 2);
  assert.equal(p.entries[0].executionMode, "simulation_only");
});
test("rejects missing, demo or insecure price evidence", () => {
  for (const priceEvidence of [undefined, { ...evidence, status: "demo" }, { ...evidence, sourceUrl: "http://example.com" }]) {
    assert.throws(() => recordVirtualTrade(createVirtualPortfolio(), { ...buy, priceEvidence }));
  }
});
test("prevents overspending and selling more than held", () => {
  assert.throws(() => recordVirtualTrade(createVirtualPortfolio(), { ...buy, quantity: 1000 }), /insufficient_virtual_cash/);
  assert.throws(() => recordVirtualTrade(createVirtualPortfolio(), { ...buy, side: "sell" }), /insufficient_virtual_position/);
});
test("preserves immutable ledger and supports a fully covered sale", () => {
  const initial = createVirtualPortfolio();
  const bought = recordVirtualTrade(initial, buy);
  const sold = recordVirtualTrade(bought, { ...buy, side: "sell", quantity: 1, feesXof: 0 });
  assert.equal(initial.entries.length, 0);
  assert.equal(summarizeVirtualPortfolio(sold).positions.ABJC, 1);
  assert.equal(summarizeVirtualPortfolio(sold).cashXof, 497400);
});
