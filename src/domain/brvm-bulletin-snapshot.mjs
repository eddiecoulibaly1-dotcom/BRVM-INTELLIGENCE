/**
 * Official BRVM index snapshot transcribed from BOC n°242 (2026-12-18).
 * Index points and percentage changes are documentary observations, not equity prices.
 * No live feed is connected; consumers must display the source date.
 */
export const BRVM_BOC_2026_12_18 = Object.freeze({
  bulletinNumber: 242,
  observedDate: "2026-12-18",
  source: Object.freeze({
    name: "BRVM — Bulletin officiel de la cote n°242",
    url: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
    publishedDate: "2026-12-18",
  }),
  currency: "XOF",
  dataStatus: "verified_document_snapshot",
  liveFeedConnected: false,
  indices: Object.freeze([
    Object.freeze({ code: "BRVM-C", label: "BRVM Composite", close: 476.88, dailyChangePct: 0.25, annualChangePct: 37.93 }),
    Object.freeze({ code: "BRVM-30", label: "BRVM 30", close: 231.84, dailyChangePct: 0.33, annualChangePct: 39.46 }),
    Object.freeze({ code: "BRVM-PRES", label: "BRVM Prestige", close: 179.96, dailyChangePct: 0.64, annualChangePct: 24.76 }),
  ]),
});

function isRealIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function validateBrvmBulletinSnapshot(snapshot) {
  const errors = [];
  if (!snapshot || typeof snapshot !== "object") return { valid: false, errors: ["snapshot_required"] };
  if (!isRealIsoDate(snapshot.observedDate)) errors.push("observed_date_invalid");
  if (snapshot.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (snapshot.dataStatus !== "verified_document_snapshot") errors.push("document_status_invalid");
  if (snapshot.liveFeedConnected !== false) errors.push("live_feed_must_not_be_claimed");
  try {
    const url = new URL(snapshot.source?.url);
    if (url.protocol !== "https:" || url.hostname !== "bfin.brvm.org") errors.push("official_brvm_source_required");
  } catch { errors.push("source_url_invalid"); }
  if (!isRealIsoDate(snapshot.source?.publishedDate) || snapshot.source?.publishedDate !== snapshot.observedDate) errors.push("source_date_mismatch");
  if (!Array.isArray(snapshot.indices) || snapshot.indices.length === 0) errors.push("indices_required");
  else {
    const codes = new Set();
    for (const item of snapshot.indices) {
      if (!item || typeof item.code !== "string" || !item.code) errors.push("index_code_required");
      else if (codes.has(item.code)) errors.push("duplicate_index_code");
      else codes.add(item.code);
      for (const field of ["close", "dailyChangePct", "annualChangePct"]) {
        if (!Number.isFinite(item?.[field])) errors.push(`index_${field}_invalid`);
      }
      if (Number.isFinite(item?.close) && item.close <= 0) errors.push("index_close_must_be_positive");
    }
  }
  return { valid: errors.length === 0, errors };
}
