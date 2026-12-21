const OFFICIAL_SOURCES = Object.freeze([
  { id: "brvm-equities", name: "BRVM — bulletins officiels de la cote", url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote", domain: "www.brvm.org", instruments: ["equity", "listed_bond"], ingestion: "manual_document_import", connected: false },
  { id: "brvm-government-bonds", name: "BRVM — obligations d'État", url: "https://www.brvm.org/fr/cours-obligations/20", domain: "www.brvm.org", instruments: ["government_bond"], ingestion: "manual_document_import", connected: false },
  { id: "brvm-all-listed-bonds", name: "BRVM — toutes les obligations cotées", url: "https://www.brvm.org/fr/cours-obligations/0", domain: "www.brvm.org", instruments: ["listed_bond", "government_bond", "regional_bond", "corporate_bond"], ingestion: "manual_document_import", connected: false },
  { id: "brvm-regional-bonds", name: "BRVM — obligations régionales", url: "https://www.brvm.org/fr/cours-obligations/21", domain: "www.brvm.org", instruments: ["regional_bond"], ingestion: "manual_document_import", connected: false },
  { id: "umoa-titres-issuance", name: "UMOA-Titres — émissions et adjudications", url: "https://umoatitres.org/emissions/", domain: "umoatitres.org", instruments: ["BAT", "OAT"], ingestion: "manual_document_import", connected: false }
]);

export function listMarketSources() {
  return OFFICIAL_SOURCES.map((source) => ({ ...source }));
}

function isCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function assessMarketObservation(observation) {
  const errors = [];
  if (!observation || typeof observation !== "object") {
    return Object.freeze({ accepted: false, status: "rejected", errors: ["observation_required"] });
  }
  const source = OFFICIAL_SOURCES.find((item) => item.id === observation.sourceId);
  if (!source) errors.push("source_not_registered");
  if (typeof observation.instrumentId !== "string" || !observation.instrumentId.trim()) errors.push("instrument_id_required");
  if (typeof observation.metric !== "string" || !observation.metric.trim()) errors.push("metric_required");
  if (!Number.isFinite(observation.value)) errors.push("finite_value_required");
  if (typeof observation.unit !== "string" || !observation.unit.trim()) errors.push("unit_required");
  for (const field of ["observedAt", "publishedAt"]) {
    if (!isCalendarDate(observation[field])) errors.push(field + "_invalid");
  }
  if (isCalendarDate(observation.observedAt) && isCalendarDate(observation.publishedAt) &&
      observation.publishedAt > observation.observedAt) errors.push("publication_after_observation");
  if (observation.evidenceUrl) {
    try {
      const url = new URL(observation.evidenceUrl);
      if (url.protocol !== "https:" || (source && url.hostname !== source.domain)) errors.push("evidence_url_not_allowed");
    } catch { errors.push("evidence_url_invalid"); }
  } else {
    errors.push("evidence_url_required");
  }
  if (errors.length) return Object.freeze({ accepted: false, status: "rejected", errors });
  return Object.freeze({
    accepted: true,
    status: "pending_human_verification",
    sourceId: source.id,
    sourceConnected: source.connected,
    verificationRequired: true,
    observation: Object.freeze({ ...observation })
  });
}
