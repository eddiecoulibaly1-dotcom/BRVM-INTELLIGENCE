import test from "node:test";
import assert from "node:assert/strict";
import { classifyIssuanceCalendarEntry, validateIssuanceCalendarEntry } from "../src/domain/issuance-calendar.mjs";

const base = {
  instrumentType: "MIXED",
  issuer: "État de Côte d'Ivoire",
  scheduledDate: "2026-12-22",
  publishedDate: "2026-12-18",
  status: "announced",
  sourceUrl: "https://umoatitres.org/emissions/"
};

test("an announced auction is not represented as completed", () => {
  const result = classifyIssuanceCalendarEntry(base);
  assert.equal(result.valid, true);
  assert.equal(result.mayDisplayAsCompleted, false);
  assert.equal(result.displayLabel, "Avis publié — résultat non encore établi");
});

test("elapsed date does not infer realization", () => {
  const result = classifyIssuanceCalendarEntry({ ...base, scheduledDate: "2026-12-19" });
  assert.equal(result.status, "announced");
  assert.equal(result.mayDisplayAsCompleted, false);
});

test("realized status requires a results document", () => {
  const result = validateIssuanceCalendarEntry({ ...base, status: "realized" });
  assert.ok(result.errors.includes("results_document_required"));
});

test("rejects invalid dates, instrument types and untrusted domains", () => {
  const result = validateIssuanceCalendarEntry({
    ...base, scheduledDate: "2026-02-31", instrumentType: "STOCK",
    sourceUrl: "https://example.org/auction"
  });
  assert.ok(result.errors.includes("scheduled_date_invalid"));
  assert.ok(result.errors.includes("instrument_type_invalid"));
  assert.ok(result.errors.includes("source_url_not_allowed"));
});

test("a result document must use the official UMOA-Titres host", () => {
  const result = validateIssuanceCalendarEntry({
    ...base, status: "realized", resultsUrl: "https://example.org/result.pdf"
  });
  assert.ok(result.errors.includes("results_url_not_allowed"));
});
