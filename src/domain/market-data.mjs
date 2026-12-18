/**
 * Market-data trust boundary.
 * This module validates provenance and structure; it does not fetch or invent quotes.
 */

const INSTRUMENT_TYPES = new Set([
  "equity",
  "corporate_bond",
  "sovereign_bond",
  "treasury_bill",
  "government_bond",
  "mutual_fund",
]);

const VERIFICATION_STATES = new Set(["verified", "unverified", "rejected"]);
const ISO_DATE_ONLY = /^(\\d{4})-(\\d{2})-(\\d{2})$/;
const ISO_UTC_TIMESTAMP = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.\\d{1,3})?Z$/;

function isStrictIsoDate(value) {
  if (typeof value !== "string") return false;
  const dateOnly = ISO_DATE_ONLY.exec(value);
  const timestamp = ISO_UTC_TIMESTAMP.exec(value);
  const parts = dateOnly ?? timestamp;
  if (!parts) return false;
  const [, year, month, day] = parts;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.getUTCFullYear() !== Number(year) ||
      date.getUTCMonth() !== Number(month) - 1 ||
      date.getUTCDate() !== Number(day)) return false;
  if (timestamp) {
    const [, , , hour, minute, second] = timestamp;
    if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return false;
  }
  return true;
}

export function validateMarketObservation(observation) {
  const errors = [];

  if (!observation || typeof observation !== "object") {
    return { valid: false, errors: ["observation_required"] };
  }

  if (typeof observation.instrumentId !== "string" || !observation.instrumentId.trim()) {
    errors.push("instrument_id_required");
  }
  if (!INSTRUMENT_TYPES.has(observation.instrumentType)) {
    errors.push("instrument_type_invalid");
  }
  if (typeof observation.value !== "number" || !Number.isFinite(observation.value) || observation.value <= 0) {
    errors.push("value_must_be_positive_number");
  }
  if (observation.currency !== "XOF") {
    errors.push("currency_must_be_XOF");
  }

  const observedAt = Date.parse(observation.observedAt);
  if (!isStrictIsoDate(observation.observedAt) || !Number.isFinite(observedAt)) {
    errors.push("observed_at_must_be_iso_date");
  } else if (observedAt > Date.now()) {
    errors.push("observation_cannot_be_in_future");
  }

  if (!observation.source || typeof observation.source.name !== "string" || !observation.source.name.trim()) {
    errors.push("source_name_required");
  }
  try {
    const sourceUrl = new URL(observation.source?.url);
    if (sourceUrl.protocol !== "https:") errors.push("source_url_must_use_https");
    if (!sourceUrl.hostname || sourceUrl.username || sourceUrl.password) errors.push("source_url_credentials_or_host_invalid");
  } catch {
    errors.push("source_url_invalid");
  }

  if (!VERIFICATION_STATES.has(observation.verificationStatus)) {
    errors.push("verification_status_invalid");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Only structurally valid observations explicitly verified by the trusted
 * ingestion process may feed calculations or recommendations.
 */
export function isEligibleForAnalysis(observation) {
  return validateMarketObservation(observation).valid &&
    observation.verificationStatus === "verified";
}

/**
 * Freshness is policy-driven: callers must provide a maximum age instead of
 * relying on an implicit universal market-data expiry.
 */
export function isObservationFresh(observation, { now = Date.now(), maxAgeMs } = {}) {
  if (!Number.isFinite(maxAgeMs) || maxAgeMs < 0) return false;
  const timestamp = Date.parse(observation?.observedAt);
  if (!Number.isFinite(timestamp) || timestamp > now) return false;
  return now - timestamp <= maxAgeMs;
}

export { INSTRUMENT_TYPES };
