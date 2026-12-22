const ALLOWED_HOSTS = new Set(["www.brvm.org", "brvm.org"]);
const ISO_INSTANT = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})$/;

function finiteNonNegative(value, field) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${field} must be a finite non-negative number`);
  }
  return value;
}

function validateSource(source) {
  if (!source || typeof source !== "object") throw new TypeError("source is required");
  let url;
  try { url = new URL(source.url); } catch { throw new TypeError("source URL is invalid"); }
  if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname) || url.username || url.password) {
    throw new TypeError("source must be an approved HTTPS BRVM page");
  }
  if (typeof source.label !== "string" || !source.label.trim()) {
    throw new TypeError("source label is required");
  }
  return Object.freeze({ url: url.toString(), label: source.label.trim() });
}

/**
 * Normalize an extraction of the BRVM public market page.
 * Open-session observations remain indicative and must never be treated as closing prices.
 */
export function normalizeBrvmMarketSessionSnapshot(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("snapshot input must be an object");
  }
  if (!ISO_INSTANT.test(input.observedAt) || !Number.isFinite(Date.parse(input.observedAt))) {
    throw new TypeError("observedAt must be an ISO timestamp with timezone");
  }
  if (!["open", "closed"].includes(input.sessionStatus)) {
    throw new TypeError("sessionStatus must be open or closed");
  }
  const delayMinutes = finiteNonNegative(input.delayMinutes, "delayMinutes");
  const source = validateSource(input.source);
  if (!input.indices || typeof input.indices !== "object" || Array.isArray(input.indices)) {
    throw new TypeError("indices are required");
  }
  const indices = {};
  for (const code of ["BRVM-C", "BRVM-30", "BRVM-PRES"]) {
    const item = input.indices[code];
    if (!item || typeof item !== "object") throw new TypeError(`missing index ${code}`);
    indices[code] = Object.freeze({
      level: finiteNonNegative(item.level, `${code}.level`),
      dailyChangePercent: typeof item.dailyChangePercent === "number" &&
        Number.isFinite(item.dailyChangePercent) ? item.dailyChangePercent : null
    });
  }
  const activity = input.activity ?? {};
  const turnoverXof = activity.turnoverXof === null || activity.turnoverXof === undefined
    ? null : finiteNonNegative(activity.turnoverXof, "turnoverXof");
  const equityCapitalizationXof = finiteNonNegative(
    activity.equityCapitalizationXof, "equityCapitalizationXof"
  );
  const bondCapitalizationXof = finiteNonNegative(
    activity.bondCapitalizationXof, "bondCapitalizationXof"
  );

  return Object.freeze({
    observedAt: input.observedAt,
    sessionStatus: input.sessionStatus,
    delayMinutes,
    valuationStatus: input.sessionStatus === "open" ? "intraday-indicative" : "session-page-observation",
    closingPriceEligible: false,
    currency: "XOF",
    indices: Object.freeze(indices),
    activity: Object.freeze({ turnoverXof, equityCapitalizationXof, bondCapitalizationXof }),
    source
  });
}
