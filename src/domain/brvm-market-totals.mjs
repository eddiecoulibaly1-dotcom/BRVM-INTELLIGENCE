/**
 * Market-wide totals transcribed from BRVM BOC n°242 (2026-12-18), page 1.
 * The bulletin reports aggregate transaction value and separate capitalizations.
 * It does not provide a market-wide volume split here; no split is inferred.
 */
export const BRVM_MARKET_TOTALS_2026_12_18 = Object.freeze({
  observedDate: "2026-12-18",
  bulletinNumber: 242,
  status: "verified_document_snapshot",
  liveFeedConnected: false,
  currency: "XOF",
  source: Object.freeze({
    name: "BRVM — Bulletin officiel de la cote n°242",
    url: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
    page: 1,
    publishedDate: "2026-12-18",
  }),
  transactionValueXof: 7993175419,
  equityCapitalizationXof: 18701007074659,
  bondCapitalizationXof: 13506901794386,
});

export function validateBrvmMarketTotals(snapshot) {
  const errors = [];
  if (!snapshot || snapshot.status !== "verified_document_snapshot") errors.push("invalid_document_status");
  if (snapshot?.liveFeedConnected !== false) errors.push("live_feed_must_remain_disconnected");
  if (snapshot?.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(snapshot?.observedDate ?? "")) errors.push("invalid_observed_date");
  if (!Number.isInteger(snapshot?.bulletinNumber) || snapshot.bulletinNumber <= 0) errors.push("invalid_bulletin_number");
  try {
    const url = new URL(snapshot?.source?.url);
    if (url.protocol !== "https:" || url.hostname !== "bfin.brvm.org") errors.push("official_source_required");
  } catch { errors.push("source_url_invalid"); }
  if (snapshot?.source?.publishedDate !== snapshot?.observedDate) errors.push("source_date_mismatch");
  for (const field of ["transactionValueXof", "equityCapitalizationXof", "bondCapitalizationXof"]) {
    if (!Number.isSafeInteger(snapshot?.[field]) || snapshot[field] <= 0) errors.push(field + "_invalid");
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
