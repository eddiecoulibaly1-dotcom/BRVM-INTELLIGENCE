const ALLOWED_HOSTS = new Set(["brvm.org", "www.brvm.org"]);
const SYMBOL = /^[A-Z0-9]{2,8}$/;
const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function isStrictIsoUtc(value) {
  if (typeof value !== "string" || !ISO_UTC.test(value)) return false;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return false;
  const canonical = new Date(parsed).toISOString();
  const normalized = value.replace(/(\.\d{1,2})Z$/, (_, fraction) => `${fraction.padEnd(4, "0")}Z`);
  return normalized === canonical || normalized === canonical.replace(".000Z", "Z");
}

/**
 * Normalize a caller-supplied snapshot transcribed from the official BRVM page.
 * This function performs structural/provenance checks only: it does not fetch,
 * scrape, cryptographically authenticate, or certify the underlying page data.
 */
export function normalizeOfficialBrvmSnapshot(snapshot) {
  const errors = [];
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    return { valid: false, errors: ["snapshot_required"] };
  }

  let url;
  try {
    url = new URL(snapshot.sourceUrl);
    if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname.toLowerCase()) ||
        url.username || url.password || url.port || url.hash) {
      errors.push("source_url_not_allowed");
    }
  } catch {
    errors.push("source_url_invalid");
  }

  if (!isStrictIsoUtc(snapshot.retrievedAt)) errors.push("retrieved_at_must_be_utc_iso");
  if (!isStrictIsoUtc(snapshot.observedAt)) errors.push("observed_at_must_be_utc_iso");
  if (isStrictIsoUtc(snapshot.retrievedAt) && isStrictIsoUtc(snapshot.observedAt) &&
      Date.parse(snapshot.observedAt) > Date.parse(snapshot.retrievedAt)) {
    errors.push("observation_after_retrieval");
  }
  if (!Number.isSafeInteger(snapshot.delayMinutes) || snapshot.delayMinutes < 0) {
    errors.push("delay_minutes_invalid");
  }
  if (snapshot.sessionState !== "open" && snapshot.sessionState !== "closed") {
    errors.push("session_state_invalid");
  }
  if (!Array.isArray(snapshot.quotes) || snapshot.quotes.length === 0) {
    errors.push("quotes_required");
  }

  const seen = new Set();
  const quotes = [];
  for (const quote of Array.isArray(snapshot.quotes) ? snapshot.quotes : []) {
    if (!quote || typeof quote.symbol !== "string" || !SYMBOL.test(quote.symbol)) {
      errors.push("quote_symbol_invalid");
      continue;
    }
    if (seen.has(quote.symbol)) errors.push("duplicate_quote_symbol");
    seen.add(quote.symbol);
    if (!Number.isSafeInteger(quote.priceXof) || quote.priceXof <= 0) {
      errors.push("quote_price_invalid");
    }
    if (typeof quote.dailyChangePct !== "number" ||
        !Number.isFinite(quote.dailyChangePct) || Math.abs(quote.dailyChangePct) > 1000) {
      errors.push("quote_daily_change_invalid");
    }
    quotes.push({
      symbol: quote.symbol,
      priceXof: quote.priceXof,
      dailyChangePct: quote.dailyChangePct
    });
  }

  if (errors.length) return { valid: false, errors };
  return {
    valid: true,
    currency: "XOF",
    sessionState: snapshot.sessionState,
    observedAt: snapshot.observedAt,
    retrievedAt: snapshot.retrievedAt,
    delayMinutes: snapshot.delayMinutes,
    sourceUrl: url.href,
    sourceDomain: url.hostname,
    verification: "official_domain_metadata_only_content_not_cryptographically_authenticated",
    quotes
  };
}
