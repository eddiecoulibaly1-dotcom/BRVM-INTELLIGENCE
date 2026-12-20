/**
 * BRVM top/bottom performers transcribed from official BOC n°242.
 * Closing observations dated 2026-12-18; not a live quote feed.
 */
export const BRVM_MARKET_LEADERS_2026_12_18 = Object.freeze({
  observedDate: "2026-12-18",
  bulletinNumber: 242,
  status: "verified_document_snapshot",
  liveFeedConnected: false,
  currency: "XOF",
  source: Object.freeze({
    name: "BRVM — Bulletin officiel de la cote n°242",
    url: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
    publishedDate: "2026-12-18",
    page: 2
  }),
  top: Object.freeze([
    Object.freeze({ symbol: "NEIC", closeXof: 1700, dailyChangePct: 7.26 }),
    Object.freeze({ symbol: "ONTBF", closeXof: 2765, dailyChangePct: 7.17 }),
    Object.freeze({ symbol: "PRSC", closeXof: 3845, dailyChangePct: 6.81 }),
    Object.freeze({ symbol: "SLBC", closeXof: 39970, dailyChangePct: 6.59 }),
    Object.freeze({ symbol: "ORGT", closeXof: 2625, dailyChangePct: 5.00 })
  ]),
  bottom: Object.freeze([
    Object.freeze({ symbol: "UNLC", closeXof: 41625, dailyChangePct: -7.50 }),
    Object.freeze({ symbol: "TTLC", closeXof: 2640, dailyChangePct: -7.21 }),
    Object.freeze({ symbol: "SAFC", closeXof: 2550, dailyChangePct: -6.76 }),
    Object.freeze({ symbol: "CABC", closeXof: 2350, dailyChangePct: -6.75 }),
    Object.freeze({ symbol: "SDSC", closeXof: 2010, dailyChangePct: -6.73 })
  ])
});

function isStrictIsoDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

export function validateBrvmMarketLeaders(snapshot) {
  const errors = [];
  if (!snapshot || snapshot.status !== "verified_document_snapshot") errors.push("document_status_invalid");
  if (snapshot?.liveFeedConnected !== false) errors.push("live_feed_must_not_be_claimed");
  if (snapshot?.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (!isStrictIsoDate(snapshot?.observedDate)) errors.push("observed_date_invalid");
  if (!isStrictIsoDate(snapshot?.source?.publishedDate)) errors.push("source_published_date_invalid");
  if (snapshot?.source?.publishedDate !== snapshot?.observedDate) errors.push("source_date_mismatch");
  if (!Number.isSafeInteger(snapshot?.bulletinNumber) || snapshot.bulletinNumber < 1) errors.push("bulletin_number_invalid");
  if (!Number.isInteger(snapshot?.source?.page) || snapshot.source.page < 1) errors.push("source_page_invalid");
  try {
    const url = new URL(snapshot?.source?.url);
    if (url.protocol !== "https:" || url.hostname !== "bfin.brvm.org") errors.push("official_source_required");
  } catch { errors.push("source_url_invalid"); }

  const allSymbols = new Set();
  for (const side of ["top", "bottom"]) {
    const rows = snapshot?.[side];
    if (!Array.isArray(rows) || rows.length !== 5) {
      errors.push(side + "_must_contain_five_rows");
      continue;
    }
    let previous = side === "top" ? Infinity : -Infinity;
    for (const row of rows) {
      if (typeof row?.symbol !== "string" || !row.symbol.trim()) errors.push("symbol_required");
      else if (allSymbols.has(row.symbol)) errors.push("duplicate_symbol_across_lists");
      else allSymbols.add(row.symbol);
      if (!Number.isSafeInteger(row?.closeXof) || row.closeXof <= 0) errors.push("close_invalid");
      if (!Number.isFinite(row?.dailyChangePct)) errors.push("daily_change_invalid");
      else {
        if (side === "top" && row.dailyChangePct <= 0) errors.push("top_change_must_be_positive");
        if (side === "bottom" && row.dailyChangePct >= 0) errors.push("bottom_change_must_be_negative");
        if (side === "top" && row.dailyChangePct > previous) errors.push("top_not_sorted_descending");
        if (side === "bottom" && row.dailyChangePct < previous) errors.push("bottom_not_sorted_ascending");
        previous = row.dailyChangePct;
      }
    }
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
