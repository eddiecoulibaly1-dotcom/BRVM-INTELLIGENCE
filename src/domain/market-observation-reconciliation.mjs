/**
 * Reconciliation gate for BRVM market observations.
 * It compares a normalized row with an independently reviewed transcription.
 * It deliberately NEVER promotes an observation to verified: authorization,
 * reviewer identity and document custody belong to a trusted ingestion service.
 */
const SHA256 = /^[a-f0-9]{64}$/i;
const CORE_FIELDS = ["instrumentId", "instrumentType", "value", "currency", "observedAt"];

export function reconcileMarketObservation(normalized, independent, document) {
  const errors = [];
  if (!normalized || typeof normalized !== "object") errors.push("normalized_observation_required");
  if (!independent || typeof independent !== "object") errors.push("independent_transcription_required");
  if (!document || typeof document !== "object") errors.push("document_evidence_required");

  if (document && !SHA256.test(document.sha256 ?? "")) errors.push("document_sha256_invalid");
  if (document && (!Number.isInteger(document.page) || document.page < 1)) errors.push("document_page_invalid");

  if (normalized && independent) {
    for (const field of CORE_FIELDS) {
      if (normalized[field] !== independent[field]) errors.push(`field_mismatch:${field}`);
    }
    if (normalized.source?.url !== independent.sourceUrl) errors.push("source_url_mismatch");
    if (normalized.verificationStatus !== "unverified") errors.push("normalized_status_not_unverified");
    if (independent.reviewStatus !== "reviewed") errors.push("independent_transcription_not_reviewed");
    if (independent.page !== document?.page) errors.push("page_mismatch");
  }

  if (errors.length) return { reconciled: false, errors, verificationStatus: "unverified" };

  return {
    reconciled: true,
    errors: [],
    verificationStatus: "unverified",
    evidence: {
      documentSha256: document.sha256.toLowerCase(),
      page: document.page,
      sourceUrl: normalized.source.url,
      sessionDate: normalized.observedAt,
      comparedFields: [...CORE_FIELDS],
    },
    nextRequiredAction: "trusted_reviewer_authorization",
  };
}
