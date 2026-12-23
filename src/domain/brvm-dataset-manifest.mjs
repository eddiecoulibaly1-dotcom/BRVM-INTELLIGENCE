const DATASET_SOURCES = Object.freeze({
  "brvm-official": { domain: "www.brvm.org", trust: "official_primary" },
  "brvm-session-database": { domain: "bfin.brvm.org", trust: "official_primary" },
  "brvmdata-aggregator": { domain: "brvmdata.com", trust: "third_party_unverified" }
});

function validDateOnly(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function validTimestamp(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?(?:Z|[+-]\\d{2}:\\d{2})$/.test(value)) return false;
  return validDateOnly(value.slice(0, 10)) && Number.isFinite(Date.parse(value));
}

export function assessDatasetManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    return Object.freeze({ accepted: false, errors: ["manifest_required"] });
  }
  const source = DATASET_SOURCES[manifest.sourceId];
  if (!source) errors.push("source_not_registered");
  if (typeof manifest.table !== "string" || !/^[a-z][a-z0-9_]{1,63}$/.test(manifest.table)) errors.push("table_name_invalid");
  if (!validTimestamp(manifest.retrievedAt)) errors.push("retrieved_at_invalid");
  if (!Number.isSafeInteger(manifest.rowCount) || manifest.rowCount < 0) errors.push("row_count_invalid");
  if (typeof manifest.datasetUrl !== "string") {
    errors.push("dataset_url_required");
  } else {
    try {
      const url = new URL(manifest.datasetUrl);
      if (!source || url.protocol !== "https:" || url.username || url.password || url.port || url.hostname !== source.domain) {
        errors.push("dataset_url_not_allowed");
      }
    } catch {
      errors.push("dataset_url_invalid");
    }
  }
  const hasDateFrom = manifest.dateFrom !== undefined;
  const hasDateTo = manifest.dateTo !== undefined;
  if (hasDateFrom !== hasDateTo) errors.push("date_range_incomplete");
  if (hasDateFrom && !validDateOnly(manifest.dateFrom)) errors.push("date_from_invalid");
  if (hasDateTo && !validDateOnly(manifest.dateTo)) errors.push("date_to_invalid");
  if (hasDateFrom && hasDateTo && manifest.dateFrom > manifest.dateTo) errors.push("date_range_inverted");
  if (errors.length) return Object.freeze({ accepted: false, errors });
  return Object.freeze({
    accepted: true,
    trust: source.trust,
    publishable: false,
    requiresRowLevelValidation: true,
    manifest: Object.freeze({ ...manifest })
  });
}
