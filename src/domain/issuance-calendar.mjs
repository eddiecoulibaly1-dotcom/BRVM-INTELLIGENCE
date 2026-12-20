const UMOA_HOST = "umoatitres.org";

function calendarDate(value, field) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError(field + "_invalid");
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new TypeError(field + "_invalid");
  }
  return value;
}

/**
 * Validate a public UMOA-Titres calendar entry.
 * A planned date is never upgraded to an auction result by elapsed time.
 */
export function validateIssuanceCalendarEntry(entry) {
  const errors = [];
  if (!entry || typeof entry !== "object") {
    return Object.freeze({ valid: false, errors: ["entry_required"] });
  }
  if (!["BAT", "OAT", "MIXED"].includes(entry.instrumentType)) errors.push("instrument_type_invalid");
  if (typeof entry.issuer !== "string" || !entry.issuer.trim()) errors.push("issuer_required");
  try { calendarDate(entry.scheduledDate, "scheduled_date"); } catch { errors.push("scheduled_date_invalid"); }
  try { calendarDate(entry.publishedDate, "published_date"); } catch { errors.push("published_date_invalid"); }
  if (typeof entry.sourceUrl !== "string") {
    errors.push("source_url_required");
  } else {
    try {
      const url = new URL(entry.sourceUrl);
      if (url.protocol !== "https:" || url.hostname !== UMOA_HOST) errors.push("source_url_not_allowed");
    } catch { errors.push("source_url_invalid"); }
  }
  if (!["planned", "announced", "realized", "cancelled", "postponed"].includes(entry.status)) {
    errors.push("status_invalid");
  }
  if (entry.status === "realized" && (!entry.resultsUrl || typeof entry.resultsUrl !== "string")) {
    errors.push("results_document_required");
  }
  if (entry.resultsUrl) {
    try {
      const url = new URL(entry.resultsUrl);
      if (url.protocol !== "https:" || url.hostname !== UMOA_HOST) errors.push("results_url_not_allowed");
    } catch { errors.push("results_url_invalid"); }
  }
  if (errors.length) return Object.freeze({ valid: false, errors });
  return Object.freeze({
    valid: true,
    status: entry.status,
    mayDisplayAsCompleted: entry.status === "realized" && Boolean(entry.resultsUrl),
    sourceVerifiedByAdapter: false,
    entry: Object.freeze({ ...entry })
  });
}

export function classifyIssuanceCalendarEntry(entry) {
  const checked = validateIssuanceCalendarEntry(entry);
  if (!checked.valid) return checked;
  return Object.freeze({
    ...checked,
    displayLabel: ({
      planned: "Planifiée — à confirmer",
      announced: "Avis publié — résultat non encore établi",
      realized: "Réalisée — résultat documentaire fourni",
      cancelled: "Annulée — avis à l'appui requis",
      postponed: "Reportée — avis à l'appui requis"
    })[entry.status]
  });
}
