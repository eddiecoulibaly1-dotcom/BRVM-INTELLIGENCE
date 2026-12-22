const DEFAULT_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Classifies source freshness without modifying or inventing observations.
 * observedAt and collectedAt must be explicit ISO timestamps with timezone.
 */
export function classifySourceFreshness({ observedAt, collectedAt, maxAgeMs = DEFAULT_MAX_AGE_MS }) {
  const observed = Date.parse(observedAt);
  const collected = Date.parse(collectedAt);
  const hasTimezone = (value) => typeof value === "string"
    && /(Z|[+-]\d{2}:\d{2})$/i.test(value);

  if (!Number.isFinite(observed) || !Number.isFinite(collected)
      || !hasTimezone(observedAt) || !hasTimezone(collectedAt)) {
    return Object.freeze({ status: "unknown", ageMs: null, reason: "timestamp_missing_or_invalid" });
  }
  if (!Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
    throw new RangeError("max_age_invalid");
  }
  const ageMs = collected - observed;
  if (ageMs < 0) {
    return Object.freeze({ status: "invalid", ageMs, reason: "observation_after_collection" });
  }
  return Object.freeze({
    status: ageMs > maxAgeMs ? "stale" : "fresh",
    ageMs,
    reason: ageMs > maxAgeMs ? "source_age_exceeds_limit" : "within_freshness_limit"
  });
}
