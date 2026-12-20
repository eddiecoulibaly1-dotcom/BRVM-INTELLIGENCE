function parseCalendarDate(value, field) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
    throw new TypeError(field + "_invalid");
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new TypeError(field + "_invalid");
  }
  return date;
}

/**
 * Classify documentary observation age without implying market availability.
 * Thresholds are explicit caller policy; freshness never upgrades verification.
 */
export function classifyMarketDataFreshness({
  observedAt,
  asOfDate,
  currentThroughDays,
  staleAfterDays
}) {
  const observed = parseCalendarDate(observedAt, "observed_at");
  const asOf = parseCalendarDate(asOfDate, "as_of_date");
  if (!Number.isInteger(currentThroughDays) || currentThroughDays < 0 ||
      !Number.isInteger(staleAfterDays) || staleAfterDays < currentThroughDays) {
    throw new TypeError("freshness_thresholds_invalid");
  }
  const ageDays = (asOf.getTime() - observed.getTime()) / 86400000;
  if (ageDays < 0) throw new RangeError("observation_in_future");
  const status = ageDays <= currentThroughDays ? "current" :
    ageDays <= staleAfterDays ? "delayed" : "stale";
  return Object.freeze({
    observedAt,
    asOfDate,
    ageDays,
    status,
    eligibleForLiveDisplay: false,
    verificationUnaffected: true
  });
}
