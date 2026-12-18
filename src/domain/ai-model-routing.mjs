/**
 * Provider-neutral AI routing policy for BRVM INTELLIGENCE.
 *
 * This module selects a model profile only. It never calls an AI provider,
 * reads secrets, computes financial metrics, or emits an investment order.
 */
export const AI_MODEL_CATALOG = Object.freeze({
  "mistral:mistral-5-nano": Object.freeze({
    provider: "mistral",
    model: "mistral-5-nano",
    role: "low_cost_triage",
    capabilities: Object.freeze(["classification", "short_explanations", "structured_output"]),
  }),
  "openai:gpt-6-luna": Object.freeze({
    provider: "openai",
    model: "gpt-6-luna",
    role: "low_cost_triage_fallback",
    capabilities: Object.freeze(["classification", "short_explanations", "structured_output"]),
  }),
  "openai:gpt-6.3-astra": Object.freeze({
    provider: "openai",
    model: "gpt-6.3-astra",
    role: "deep_financial_reasoning",
    capabilities: Object.freeze(["complex_reasoning", "research_synthesis", "structured_output"]),
  }),
  "openai:gpt-6.1-terra": Object.freeze({
    provider: "openai",
    model: "gpt-6.1-terra",
    role: "balanced_reasoning",
    capabilities: Object.freeze(["reasoning", "summarization", "structured_output"]),
  }),
  "anthropic:claude-sonnet-5-5": Object.freeze({
    provider: "anthropic",
    model: "claude-sonnet-5-5",
    role: "independent_review",
    capabilities: Object.freeze(["reasoning", "multilingual_review", "tool_use"]),
  }),
  "anthropic:claude-fable-5-2": Object.freeze({
    provider: "anthropic",
    model: "claude-fable-5-2",
    role: "long_horizon_review",
    capabilities: Object.freeze(["deep_reasoning", "long_context", "tool_use"]),
  }),
  "mistral:mistral-ocr-4.1": Object.freeze({
    provider: "mistral",
    model: "mistral-ocr-4-1",
    role: "financial_document_ocr",
    capabilities: Object.freeze(["document_ocr", "table_extraction"]),
  }),
});

export const AI_TASK_ROUTES = Object.freeze({
  market_triage: Object.freeze({
    primary: "mistral:mistral-5-nano",
    fallback: "openai:gpt-6-luna",
    purpose: "Classer les publications et router les documents sans produire de recommandation.",
  }),
  financial_explanation: Object.freeze({
    primary: "openai:gpt-6.3-astra",
    fallback: "anthropic:claude-fable-5-2",
    purpose: "Expliquer les résultats du moteur quantitatif à partir de preuves fournies.",
  }),
  independent_challenge: Object.freeze({
    primary: "anthropic:claude-sonnet-5-5",
    fallback: "openai:gpt-6.3-astra",
    purpose: "Rechercher les contre-arguments, données manquantes et risques ignorés.",
  }),
  document_ocr: Object.freeze({
    primary: "mistral:mistral-ocr-4.1",
    fallback: null,
    purpose: "Extraire tableaux et champs de documents financiers avant validation déterministe.",
  }),
});

function configuredProviderSet(configuredProviders) {
  if (!Array.isArray(configuredProviders)) {
    throw new TypeError("configured_providers_must_be_array");
  }
  return new Set(configuredProviders.filter((provider) => typeof provider === "string"));
}

/**
 * A route is available only when the provider is explicitly configured by a
 * server-side deployment. Never pass API keys to this function or the browser.
 */
export function resolveAiRoute(task, configuredProviders = []) {
  const policy = AI_TASK_ROUTES[task];
  if (!policy) throw new RangeError("unsupported_ai_task");

  const configured = configuredProviderSet(configuredProviders);
  const primary = AI_MODEL_CATALOG[policy.primary];
  if (configured.has(primary.provider)) {
    return Object.freeze({
      task,
      status: "ready",
      selected: primary,
      selectedKey: policy.primary,
      usedFallback: false,
      purpose: policy.purpose,
    });
  }

  if (policy.fallback) {
    const fallback = AI_MODEL_CATALOG[policy.fallback];
    if (configured.has(fallback.provider)) {
      return Object.freeze({
        task,
        status: "ready",
        selected: fallback,
        selectedKey: policy.fallback,
        usedFallback: true,
        purpose: policy.purpose,
      });
    }
  }

  return Object.freeze({
    task,
    status: "not_configured",
    selected: null,
    selectedKey: null,
    usedFallback: false,
    purpose: policy.purpose,
    requiredProvider: primary.provider,
  });
}

export function getAiReadinessSummary(configuredProviders = []) {
  const routes = Object.keys(AI_TASK_ROUTES).map((task) => resolveAiRoute(task, configuredProviders));
  return Object.freeze({
    status: routes.some((route) => route.status === "ready") ? "partially_configured" : "not_configured",
    routes: Object.freeze(routes),
    providerCount: configuredProviderSet(configuredProviders).size,
    safety: Object.freeze({
      financialCalculations: "deterministic_engine_only",
      recommendationsRequireEvidence: true,
      realOrdersEnabled: false,
      browserSecretsAllowed: false,
    }),
  });
}

/**
 * Validates the minimum evidence envelope required before an AI explanation
 * can be displayed as a market-grounded analysis.
 */
export function validateAiEvidenceEnvelope(envelope) {
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) return false;
  if (!Array.isArray(envelope.evidence) || envelope.evidence.length === 0) return false;
  if (typeof envelope.analysisId !== "string" || !envelope.analysisId.trim()) return false;
  return envelope.evidence.every((item) =>
    item &&
    typeof item.sourceName === "string" && item.sourceName.trim() &&
    typeof item.sourceUrl === "string" && item.sourceUrl.startsWith("https://") &&
    typeof item.observedAt === "string" && Number.isFinite(Date.parse(item.observedAt)) &&
    typeof item.claim === "string" && item.claim.trim()
  );
}
