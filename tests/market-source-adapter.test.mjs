import test from "node:test";
import assert from "node:assert/strict";
import { assessMarketObservation, listMarketSources } from "../src/domain/market-source-adapter.mjs";

const valid = {
  sourceId: "brvm-government-bonds",
  instrumentId: "BIDC.O6",
  metric: "official_reference_price",
  value: 2983,
  unit: "XOF",
  observedAt: "2026-12-18",
  publishedAt: "2026-12-18",
  evidenceUrl: "https://www.brvm.org/fr/cours-obligations/20"
};

test("official source registry is explicit and not falsely marked connected", () => {
  const sources = listMarketSources();
  assert.ok(sources.some((source) => source.id === "brvm-government-bonds"));
  assert.ok(sources.every((source) => source.connected === false));
});

test("valid documented observation remains pending human verification", () => {
  const result = assessMarketObservation(valid);
  assert.equal(result.accepted, true);
  assert.equal(result.status, "pending_human_verification");
  assert.equal(result.sourceConnected, false);
  assert.equal(result.verificationRequired, true);
});

test("rejects unknown source, missing metric and non-finite values", () => {
  const result = assessMarketObservation({ ...valid, sourceId: "unknown", metric: "", value: Infinity });
  assert.equal(result.accepted, false);
  assert.ok(result.errors.includes("source_not_registered"));
  assert.ok(result.errors.includes("metric_required"));
  assert.ok(result.errors.includes("finite_value_required"));
});

test("rejects impossible calendar dates", () => {
  const result = assessMarketObservation({ ...valid, observedAt: "2026-02-31" });
  assert.ok(result.errors.includes("observedAt_invalid"));
});

test("rejects future publication and off-domain evidence", () => {
  const future = assessMarketObservation({ ...valid, publishedAt: "2026-12-19" });
  assert.ok(future.errors.includes("publication_after_observation"));
  const offDomain = assessMarketObservation({ ...valid, evidenceUrl: "https://example.com/fake.pdf" });
  assert.ok(offDomain.errors.includes("evidence_url_not_allowed"));
});


test("rejects evidence URLs containing credentials or non-standard ports", () => {
  const credentialed = assessMarketObservation({
    ...valid,
    evidenceUrl: "https://analyst:secret@www.brvm.org/fr/cours-obligations/20"
  });
  assert.ok(credentialed.errors.includes("evidence_url_not_allowed"));
  const nonStandardPort = assessMarketObservation({
    ...valid,
    evidenceUrl: "https://www.brvm.org:8443/fr/cours-obligations/20"
  });
  assert.ok(nonStandardPort.errors.includes("evidence_url_not_allowed"));
});
