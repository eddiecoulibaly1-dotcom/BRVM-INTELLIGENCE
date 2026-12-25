import test from "node:test";
import assert from "node:assert/strict";
import {
  AI_MODEL_CATALOG,
  AI_TASK_ROUTES,
  resolveAiRoute,
  getAiReadinessSummary,
  validateAiEvidenceEnvelope,
} from "../src/domain/ai-model-routing.mjs";

test("catalogues specialist models without activating an unconfigured provider", () => {
  assert.ok(AI_MODEL_CATALOG["openai:gpt-6.3-astra"]);
  assert.ok(AI_MODEL_CATALOG["mistral:mistral-5-nano"]);
  assert.ok(AI_MODEL_CATALOG["anthropic:claude-sonnet-5-5"]);
  assert.ok(AI_MODEL_CATALOG["mistral:mistral-ocr-4.1"]);
  assert.equal(resolveAiRoute("financial_explanation").status, "not_configured");
});

test("routes high-volume triage to the low-cost Mistral Nano profile", () => {
  const route = resolveAiRoute("market_triage", ["mistral"]);
  assert.equal(route.status, "ready");
  assert.equal(route.selectedKey, "mistral:mistral-5-nano");
});

test("routes deep financial explanation to the configured primary model", () => {
  const route = resolveAiRoute("financial_explanation", ["openai"]);
  assert.equal(route.status, "ready");
  assert.equal(route.selectedKey, "openai:gpt-6.3-astra");
  assert.equal(route.usedFallback, false);
});

test("uses a separate provider for independent challenge when available", () => {
  const route = resolveAiRoute("independent_challenge", ["openai", "anthropic"]);
  assert.equal(route.selectedKey, "anthropic:claude-sonnet-5-5");
  assert.equal(route.usedFallback, false);
});

test("uses the configured fallback only when the primary provider is absent", () => {
  const route = resolveAiRoute("financial_explanation", ["anthropic"]);
  assert.equal(route.selectedKey, "anthropic:claude-fable-5-2");
  assert.equal(route.usedFallback, true);
});

test("does not silently route document OCR to a general text model", () => {
  const route = resolveAiRoute("document_ocr", ["openai"]);
  assert.equal(route.status, "not_configured");
  assert.equal(route.requiredProvider, "mistral");
});

test("rejects unsupported tasks and malformed provider configuration", () => {
  assert.throws(() => resolveAiRoute("make_trade"), /unsupported_ai_task/);
  assert.throws(() => resolveAiRoute("market_triage", "openai"), /configured_providers_must_be_array/);
});

test("readiness summary exposes deterministic calculation and no-order safeguards", () => {
  const summary = getAiReadinessSummary([]);
  assert.equal(summary.status, "not_configured");
  assert.equal(summary.routes.length, Object.keys(AI_TASK_ROUTES).length);
  assert.equal(summary.safety.financialCalculations, "deterministic_engine_only");
  assert.equal(summary.safety.realOrdersEnabled, false);
  assert.equal(summary.safety.browserSecretsAllowed, false);
});

test("accepts only complete, dated HTTPS evidence envelopes", () => {
  const valid = {
    analysisId: "analysis-001",
    evidence: [{
      sourceName: "BRVM bulletin",
      sourceUrl: "https://www.brvm.org/bulletin.pdf",
      observedAt: "2026-12-18T17:00:00.000Z",
      claim: "Clôture officielle publiée.",
    }],
  };
  assert.equal(validateAiEvidenceEnvelope(valid), true);
  assert.equal(validateAiEvidenceEnvelope({ ...valid, evidence: [] }), false);
  assert.equal(validateAiEvidenceEnvelope({
    ...valid,
    evidence: [{ ...valid.evidence[0], sourceUrl: "http://example.org" }],
  }), false);
  assert.equal(validateAiEvidenceEnvelope({
    ...valid,
    evidence: [{ ...valid.evidence[0], observedAt: "date inconnue" }],
  }), false);
});
