/**
 * Fail-closed readiness gate for the public BRVMData catalogue adapter.
 * Third-party aggregated data, not an official BRVM API.
 * This module does not fetch, parse, authenticate, or invent observations.
 */
const ALLOWED_HOSTS = new Set(["brvmdata.com", "www.brvmdata.com"]);
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value, pattern) {
  if (typeof value !== "string" || !pattern.test(value)) return false;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return false;
  if (pattern === ISO_DATE) return date.toISOString().slice(0, 10) === value;
  return date.toISOString() === value || date.toISOString().replace(".000Z", "Z") === value;
}

function validateCatalogueUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      ALLOWED_HOSTS.has(url.hostname.toLowerCase()) &&
      !url.username && !url.password && !url.port && !url.hash;
  } catch {
    return false;
  }
}

/**
 * Human review of terms must explicitly approve the intended use.
 * Public URL accessibility is not evidence of a reuse licence.
 */
export function assessBrvmDataProviderReadiness({
  catalogueUrl = "https://brvmdata.com/donnees/",
  intendedUse = "commercial",
  authorizationStatus = "not_reviewed",
  transportConfigured = false,
  dataAsOf = null,
  lastSessionDate = null,
  now = Date.now(),
  maxAgeMs,
} = {}) {
  const errors = [];
  if (!validateCatalogueUrl(catalogueUrl)) errors.push("catalogue_url_not_allowlisted");
  if (!["personal_research", "commercial"].includes(intendedUse)) errors.push("intended_use_invalid");
  if (authorizationStatus !== "approved_for_intended_use") errors.push("source_terms_not_approved");
  if (transportConfigured !== true) errors.push("transport_not_configured");
  if (!validDate(dataAsOf, ISO_UTC)) errors.push("data_as_of_invalid");
  if (!validDate(lastSessionDate, ISO_DATE)) errors.push("last_session_date_invalid");
  if (!Number.isFinite(now)) errors.push("clock_invalid");
  if (!Number.isFinite(maxAgeMs) || maxAgeMs < 0) errors.push("freshness_policy_required");
  if (validDate(dataAsOf, ISO_UTC) && Number.isFinite(now) &&
      Date.parse(dataAsOf) > now) errors.push("catalogue_snapshot_in_future");
  if (validDate(dataAsOf, ISO_UTC) && Number.isFinite(now) &&
      Number.isFinite(maxAgeMs) && maxAgeMs >= 0 &&
      now - Date.parse(dataAsOf) > maxAgeMs) errors.push("catalogue_snapshot_stale");

  return {
    ready: errors.length === 0,
    provider: "brvmdata_catalogue",
    providerClass: "third_party_aggregator",
    officialBrvmApi: false,
    intendedUse,
    ingestionAllowed: errors.length === 0,
    errors,
    sourceUrl: catalogueUrl,
    observationsCreated: 0,
  };
}
