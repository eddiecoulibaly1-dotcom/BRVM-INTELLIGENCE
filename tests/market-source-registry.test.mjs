import test from "node:test";
import assert from "node:assert/strict";
import {
  listMarketSources,
  getMarketSource,
  isSourceUsableForLiveIngestion,
  getSourceReadinessSummary,
} from "../src/domain/market-source-registry.mjs";

test("registers official source metadata without claiming a live feed", () => {
  const sources = listMarketSources();
  assert.ok(sources.some((source) => source.id === "brvm-official-bulletins"));
  assert.ok(sources.some((source) => source.id === "umoa-titres-adjudications"));
  assert.ok(sources.every((source) => source.status !== "connected"));
});

test("returns defensive copies of source metadata", () => {
  const source = getMarketSource("brvm-opcvm");
  source.limitations.push("tampering");
  assert.equal(getMarketSource("brvm-opcvm").limitations.includes("tampering"), false);
  assert.equal(getMarketSource("unknown"), null);
});

test("never treats reference-only sources as live ingestion feeds", () => {
  const source = getMarketSource("brvm-official-bulletins");
  assert.equal(isSourceUsableForLiveIngestion(source), false);
  assert.equal(isSourceUsableForLiveIngestion({ status: "connected", primary: false }), false);
  assert.equal(isSourceUsableForLiveIngestion({ status: "connected", primary: true }), true);
});

test("reports source connectivity honestly", () => {
  assert.deepEqual(getSourceReadinessSummary(), {
    total: 3, connected: 0, referenceOnly: 2, notConnected: 1, liveIngestionReady: false,
  });
});
