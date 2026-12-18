export type AiProvider = "openai" | "anthropic" | "mistral";
export type AiTask = "market_triage" | "financial_explanation" | "independent_challenge" | "document_ocr";
export interface AiModelProfile {
  readonly provider: AiProvider;
  readonly model: string;
  readonly role: string;
  readonly capabilities: readonly string[];
}
export interface AiRoute {
  readonly task: AiTask;
  readonly status: "ready" | "not_configured";
  readonly selected: AiModelProfile | null;
  readonly selectedKey: string | null;
  readonly usedFallback: boolean;
  readonly purpose: string;
  readonly requiredProvider?: AiProvider;
}
export interface AiReadinessSummary {
  readonly status: "partially_configured" | "not_configured";
  readonly routes: readonly AiRoute[];
  readonly providerCount: number;
  readonly safety: {
    readonly financialCalculations: "deterministic_engine_only";
    readonly recommendationsRequireEvidence: true;
    readonly realOrdersEnabled: false;
    readonly browserSecretsAllowed: false;
  };
}
export function resolveAiRoute(task: AiTask, configuredProviders?: string[]): AiRoute;
export function getAiReadinessSummary(configuredProviders?: string[]): AiReadinessSummary;
export function validateAiEvidenceEnvelope(envelope: unknown): boolean;
export const AI_MODEL_CATALOG: Readonly<Record<string, AiModelProfile>>;
export const AI_TASK_ROUTES: Readonly<Record<AiTask, {
  readonly primary: string;
  readonly fallback: string | null;
  readonly purpose: string;
}>>;
