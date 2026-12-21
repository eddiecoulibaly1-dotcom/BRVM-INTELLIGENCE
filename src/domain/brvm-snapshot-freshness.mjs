const ISO_INSTANT = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?Z$/;

/**
 * Classifies an official-source snapshot by age only.
 * This never authenticates the source or upgrades quote verification.
 */
export function classifyBrvmSnapshotFreshness({
  observedAt,
  now = Date.now(),
  currentThroughMs,
  staleAfterMs
}) {
  if (typeof observedAt !== "string" || !ISO_INSTANT.test(observedAt) ||
      !Number.isFinite(Date.parse(observedAt))) {
    throw new TypeError("snapshot_observed_at_invalid");
  }
  if (!Number.isFinite(now) ||
      !Number.isFinite(currentThroughMs) ||
      !Number.isFinite(staleAfterMs) ||
      currentThroughMs < 0 ||
      staleAfterMs < currentThroughMs) {
    throw new TypeError("snapshot_freshness_thresholds_invalid");
  }

  const ageMs = now - Date.parse(observedAt);
  if (ageMs < 0) throw new RangeError("snapshot_observed_in_future");

  const status = ageMs <= currentThroughMs
    ? "current"
    : ageMs <= staleAfterMs
      ? "delayed"
      : "stale";

  return Object.freeze({
    observedAt,
    asOf: new Date(now).toISOString(),
    ageMs,
    status,
    eligibleForLiveDisplay: false,
    verificationStatus: "unverified",
    verificationUnaffected: true
  });
}
