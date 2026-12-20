import test from "node:test";
import assert from "node:assert/strict";
import { assessOpcvmNavObservation, getOpcvmNavSource } from "../src/domain/opcvm-nav-adapter.mjs";

const valid = {
  fundId: "FUND-EXAMPLE",
  fundName: "Fonds de test documentaire",
  nav: 12500,
  currency: "XOF",
  navDate: "2026-12-08",
  publishedAt: "2026-12-09",
  evidenceUrl: "https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0"
};

test("OPCVM source is explicitly documentary and disconnected", () => {
  const source = getOpcvmNavSource();
  assert.equal(source.connected, false);
  assert.equal(source.ingestion, "manual_document_import");
});

test("valid NAV remains pending human verification", () => {
  const result = assessOpcvmNavObservation(valid);
  assert.equal(result.accepted, true);
  assert.equal(result.status, "pending_human_verification");
  assert.equal(result.performanceCalculationAllowed, false);
});

test("rejects missing fund identity and non-positive NAV", () => {
  const result = assessOpcvmNavObservation({ ...valid, fundId: "", nav: 0 });
  assert.ok(result.errors.includes("fund_id_required"));
  assert.ok(result.errors.includes("positive_nav_required"));
});

test("requires XOF and valid calendar dates", () => {
  const result = assessOpcvmNavObservation({ ...valid, currency: "EUR", navDate: "2026-02-31" });
  assert.ok(result.errors.includes("currency_must_be_XOF"));
  assert.ok(result.errors.includes("nav_date_invalid"));
});

test("rejects publication before NAV date and off-domain evidence", () => {
  const early = assessOpcvmNavObservation({ ...valid, publishedAt: "2026-12-07" });
  assert.ok(early.errors.includes("publication_before_nav_date"));
  const external = assessOpcvmNavObservation({ ...valid, evidenceUrl: "https://example.com/nav.pdf" });
  assert.ok(external.errors.includes("evidence_url_not_allowed"));
});
