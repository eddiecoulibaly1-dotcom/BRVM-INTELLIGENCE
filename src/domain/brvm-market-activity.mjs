export const BRVM_MARKET_ACTIVITY_2026_12_17 = Object.freeze({
  observedDate: "2026-12-17",
  bulletinNumber: 241,
  status: "verified_document_snapshot",
  liveFeedConnected: false,
  source: Object.freeze({
    name: "BRVM — Bulletin officiel de la cote n° 241",
    url: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261217.pdf",
    page: 1,
    publishedDate: "2026-12-17",
  }),
  equities: Object.freeze({
    marketCapitalizationXof: 18655102249851,
    tradedVolume: 706523,
    tradedValueXof: 963434082,
    tradedSecurities: 45,
    advances: 4,
    declines: 33,
    unchanged: 8,
  }),
  bonds: Object.freeze({
    marketCapitalizationXof: 13485945484006,
    tradedVolume: 1033,
    tradedValueXof: 9376333,
    tradedSecurities: 12,
    advances: 1,
    declines: 2,
    unchanged: 9,
  }),
});

export function validateBrvmMarketActivity(snapshot) {
  const errors = [];
  if (!snapshot || snapshot.status !== "verified_document_snapshot") errors.push("invalid_document_status");
  if (snapshot?.liveFeedConnected !== false) errors.push("snapshot_must_not_claim_live_feed");
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(snapshot?.observedDate ?? "")) errors.push("invalid_observed_date");
  if (!snapshot?.source?.url?.startsWith("https://")) errors.push("https_source_required");
  if (!Number.isInteger(snapshot?.bulletinNumber) || snapshot.bulletinNumber <= 0) errors.push("invalid_bulletin_number");
  for (const market of ["equities", "bonds"]) {
    const item = snapshot?.[market];
    if (!item) { errors.push(market + "_missing"); continue; }
    for (const field of ["marketCapitalizationXof", "tradedVolume", "tradedValueXof", "tradedSecurities", "advances", "declines", "unchanged"]) {
      if (!Number.isSafeInteger(item[field]) || item[field] < 0) errors.push(market + "_" + field + "_invalid");
    }
    if ([item.advances, item.declines, item.unchanged].every(Number.isSafeInteger)
      && item.advances + item.declines + item.unchanged !== item.tradedSecurities) {
      errors.push(market + "_breadth_total_mismatch");
    }
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}
