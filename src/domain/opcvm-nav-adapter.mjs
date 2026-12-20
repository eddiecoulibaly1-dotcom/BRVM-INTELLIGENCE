const OFFICIAL_OPCVM_SOURCE = Object.freeze({
  id: "brvm-opcvm-nav",
  name: "BRVM — valeurs liquidatives des OPCVM",
  url: "https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0",
  domain: "www.brvm.org",
  connected: false,
  ingestion: "manual_document_import"
});

function validDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function getOpcvmNavSource() {
  return { ...OFFICIAL_OPCVM_SOURCE };
}

/**
 * Admit a manually transcribed NAV observation for human review.
 * This does not fetch BRVM data, authenticate a document, or calculate returns.
 */
export function assessOpcvmNavObservation(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return Object.freeze({ accepted: false, status: "rejected", errors: ["observation_required"] });
  }
  if (typeof input.fundId !== "string" || !input.fundId.trim()) errors.push("fund_id_required");
  if (typeof input.fundName !== "string" || !input.fundName.trim()) errors.push("fund_name_required");
  if (!Number.isFinite(input.nav) || input.nav <= 0) errors.push("positive_nav_required");
  if (input.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (!validDate(input.navDate)) errors.push("nav_date_invalid");
  if (!validDate(input.publishedAt)) errors.push("publication_date_invalid");
  if (validDate(input.navDate) && validDate(input.publishedAt) && input.publishedAt < input.navDate) {
    errors.push("publication_before_nav_date");
  }
  if (typeof input.evidenceUrl !== "string") {
    errors.push("evidence_url_required");
  } else {
    try {
      const url = new URL(input.evidenceUrl);
      if (url.protocol !== "https:" || url.hostname !== OFFICIAL_OPCVM_SOURCE.domain) {
        errors.push("evidence_url_not_allowed");
      }
    } catch {
      errors.push("evidence_url_invalid");
    }
  }
  if (errors.length) return Object.freeze({ accepted: false, status: "rejected", errors });
  return Object.freeze({
    accepted: true,
    status: "pending_human_verification",
    sourceId: OFFICIAL_OPCVM_SOURCE.id,
    sourceConnected: false,
    verificationRequired: true,
    performanceCalculationAllowed: false,
    observation: Object.freeze({ ...input })
  });
}
