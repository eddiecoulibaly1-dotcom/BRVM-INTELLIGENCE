const ALLOWED_HOSTS = new Set(["brvm.org", "www.brvm.org", "bfin.brvm.org"]);
const ISO_DATE = /^\\d{4}-\\d{2}-\\d{2}$/;
const ISO_UTC = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?Z$/;

function validDate(value, pattern) {
  if (typeof value !== "string" || !pattern.test(value)) return false;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return false;
  return pattern === ISO_DATE
    ? date.toISOString().slice(0, 10) === value
    : date.toISOString() === value || date.toISOString().replace(".000Z", "Z") === value;
}

/**
 * Validates metadata for a claimed BRVM official bulletin.
 * This is a provenance gate only: it does not fetch, parse, or authenticate PDF contents.
 */
export function validateOfficialBulletinEvidence({
  publisher,
  bulletinNumber,
  sessionDate,
  documentUrl,
  retrievedAt,
  now = Date.now(),
} = {}) {
  const errors = [];
  if (publisher !== "BRVM") errors.push("publisher_invalid");
  if (!Number.isSafeInteger(bulletinNumber) || bulletinNumber <= 0) errors.push("bulletin_number_invalid");
  if (!validDate(sessionDate, ISO_DATE)) errors.push("session_date_invalid");
  if (!validDate(retrievedAt, ISO_UTC)) errors.push("retrieved_at_invalid");
  if (!Number.isFinite(now)) errors.push("clock_invalid");
  if (validDate(retrievedAt, ISO_UTC) && Number.isFinite(now) && Date.parse(retrievedAt) > now) errors.push("retrieval_in_future");

  let normalizedUrl = null;
  try {
    const url = new URL(documentUrl);
    if (url.protocol !== "https:") errors.push("document_url_https_required");
    if (url.username || url.password || url.port || url.hash) errors.push("document_url_unsafe_components");
    if (!ALLOWED_HOSTS.has(url.hostname.toLowerCase())) errors.push("document_host_not_allowed");
    if (!/\\.pdf$/i.test(url.pathname)) errors.push("document_pdf_required");
    normalizedUrl = url.toString();
  } catch {
    errors.push("document_url_invalid");
  }

  return {
    accepted: errors.length === 0,
    evidenceClass: "claimed_official_bulletin",
    publisher,
    bulletinNumber,
    sessionDate,
    documentUrl: normalizedUrl,
    retrievedAt,
    contentAuthenticated: false,
    errors,
  };
}
