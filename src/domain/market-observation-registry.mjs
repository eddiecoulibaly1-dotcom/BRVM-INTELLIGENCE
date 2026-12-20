/**
 * Normalized registry for sourced market observations.
 * It deliberately preserves conflicting values instead of selecting a winner.
 */
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function validDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function validateMarketObservation(item) {
  const errors = [];
  if (!item || typeof item !== "object") return { valid: false, errors: ["observation_required"] };
  if (typeof item.instrumentId !== "string" || !item.instrumentId.trim()) errors.push("instrument_id_required");
  if (!["equity", "bond", "treasury_bill", "fund", "index"].includes(item.instrumentType)) errors.push("instrument_type_invalid");
  if (!Number.isFinite(item.value) || item.value <= 0) errors.push("value_must_be_positive");
  if (typeof item.unit !== "string" || !item.unit.trim()) errors.push("unit_required");
  if (typeof item.metric !== "string" || !item.metric.trim()) errors.push("metric_required");
  if (!validDate(item.observedAt)) errors.push("observed_date_invalid");
  if (!validDate(item.publishedAt)) errors.push("published_date_invalid");
  if (item.publishedAt && item.observedAt && validDate(item.publishedAt) && validDate(item.observedAt) && item.publishedAt < item.observedAt) errors.push("publication_before_observation");
  if (!item.source || typeof item.source.name !== "string" || !item.source.name.trim()) errors.push("source_name_required");
  try {
    const url = new URL(item.source?.url);
    if (url.protocol !== "https:") errors.push("source_https_required");
  } catch { errors.push("source_url_invalid"); }
  if (item.status !== "verified_document" && item.status !== "unverified") errors.push("status_invalid");
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}

/**
 * Groups valid observations by instrument/date/metric. Different values
 * remain visible as conflicts, even when they originate from official pages.
 */
export function reconcileMarketObservations(observations) {
  if (!Array.isArray(observations)) throw new TypeError("observations_must_be_array");
  const accepted = [];
  const rejected = [];
  for (const observation of observations) {
    const result = validateMarketObservation(observation);
    if (result.valid) accepted.push(Object.freeze({ ...observation, source: Object.freeze({ ...observation.source }) }));
    else rejected.push(Object.freeze({ observation, errors: result.errors }));
  }
  const groups = new Map();
  for (const observation of accepted) {
    const key = [observation.instrumentId, observation.observedAt, observation.metric, observation.unit].join("|");
    const group = groups.get(key) || [];
    group.push(observation);
    groups.set(key, group);
  }
  const records = [...groups.entries()].map(([key, items]) => {
    const values = [...new Set(items.map(item => item.value))];
    return Object.freeze({
      key,
      observations: Object.freeze(items),
      conflict: values.length > 1,
      values: Object.freeze(values),
      resolution: values.length > 1 ? "manual_review_required" : "consistent"
    });
  });
  return Object.freeze({
    acceptedCount: accepted.length,
    rejectedCount: rejected.length,
    conflictCount: records.filter(record => record.conflict).length,
    records: Object.freeze(records),
    rejected: Object.freeze(rejected)
  });
}
