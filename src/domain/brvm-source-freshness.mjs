/**
 * Classifies BRVM source freshness without conflating session data and official bulletins.
 * It never upgrades an aggregator/session record to an official bulletin.
 */
const SOURCE_CLASSES = new Set(["official_bulletin", "session_database", "third_party_aggregator"]);
const ISO_UTC = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?Z$/;
const ISO_DATE = /^\\d{4}-\\d{2}-\\d{2}$/;

function validIso(value, pattern) {
  if (typeof value !== "string" || !pattern.test(value)) return false;
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return false;
  return pattern === ISO_DATE ? parsed.toISOString().slice(0, 10) === value :
    parsed.toISOString() === value || parsed.toISOString().replace(".000Z", "Z") === value;
}

/** Retrieval freshness is not proof of market-data accuracy or official status. */
export function classifyBrvmSourceFreshness({ sourceId, sourceClass, retrievedAt, latestSessionDate = null, latestOfficialBulletinDate = null, now = Date.now(), maxAgeMs } = {}) {
  const errors = [];
  if (typeof sourceId !== "string" || !sourceId.trim()) errors.push("source_id_required");
  if (!SOURCE_CLASSES.has(sourceClass)) errors.push("source_class_invalid");
  if (!validIso(retrievedAt, ISO_UTC)) errors.push("retrieved_at_invalid");
  if (latestSessionDate !== null && !validIso(latestSessionDate, ISO_DATE)) errors.push("latest_session_date_invalid");
  if (latestOfficialBulletinDate !== null && !validIso(latestOfficialBulletinDate, ISO_DATE)) errors.push("official_bulletin_date_invalid");
  if (!Number.isFinite(now)) errors.push("clock_invalid");
  if (!Number.isFinite(maxAgeMs) || maxAgeMs < 0) errors.push("freshness_policy_required");
  if (validIso(retrievedAt, ISO_UTC) && Number.isFinite(now) && Date.parse(retrievedAt) > now) errors.push("retrieval_in_future");
  const ageMs = validIso(retrievedAt, ISO_UTC) && Number.isFinite(now) ? Math.max(0, now - Date.parse(retrievedAt)) : null;
  const fresh = errors.length === 0 && ageMs <= maxAgeMs;
  return { sourceId, sourceClass, retrievalStatus: errors.length ? "unknown" : fresh ? "current" : "stale", ageMs, latestSessionDate, latestOfficialBulletinDate, officialBulletinConfirmed: sourceClass === "official_bulletin" && latestOfficialBulletinDate !== null, errors };
}