export const BRVM_INDEX_HISTORY = Object.freeze([
  {
    observedDate: "2026-12-04",
    bulletinNumber: 232,
    sourceUrl: "https://www.brvm.org/sites/default/files/boc_20261204_2.pdf",
    indices: [
      { code: "BRVM-C", label: "BRVM Composite", close: 488.53, dailyChangePct: 0.60, annualChangePct: 41.30 },
      { code: "BRVM-30", label: "BRVM 30", close: 237.07, dailyChangePct: 0.49, annualChangePct: 42.61 },
      { code: "BRVM-PRES", label: "BRVM Prestige", close: 182.95, dailyChangePct: 0.70, annualChangePct: 26.83 },
    ],
  },
  {
    observedDate: "2026-12-11",
    bulletinNumber: 237,
    sourceUrl: "https://www.brvm.org/sites/default/files/boc_20261211_2.pdf",
    indices: [
      { code: "BRVM-C", label: "BRVM Composite", close: 483.06, dailyChangePct: -0.14, annualChangePct: 39.71 },
      { code: "BRVM-30", label: "BRVM 30", close: 234.31, dailyChangePct: -0.28, annualChangePct: 40.95 },
      { code: "BRVM-PRES", label: "BRVM Prestige", close: 180.47, dailyChangePct: -0.46, annualChangePct: 25.11 },
    ],
  },
  {
    observedDate: "2026-12-14",
    bulletinNumber: 238,
    sourceUrl: "https://www.brvm.org/sites/default/files/boc_20261214.pdf",
    indices: [
      { code: "BRVM-C", label: "BRVM Composite", close: 483.90, dailyChangePct: 0.17, annualChangePct: 39.96 },
      { code: "BRVM-30", label: "BRVM 30", close: 235.11, dailyChangePct: 0.34, annualChangePct: 41.43 },
      { code: "BRVM-PRES", label: "BRVM Prestige", close: 181.73, dailyChangePct: 0.70, annualChangePct: 25.98 },
    ],
  },
  {
    observedDate: "2026-12-16",
    bulletinNumber: 240,
    sourceUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261216.pdf",
    indices: [
      { code: "BRVM-C", label: "BRVM Composite", close: 482.45, dailyChangePct: -0.57, annualChangePct: 39.54 },
      { code: "BRVM-30", label: "BRVM 30", close: 234.07, dailyChangePct: -0.44, annualChangePct: 40.80 },
      { code: "BRVM-PRES", label: "BRVM Prestige", close: 181.05, dailyChangePct: -0.19, annualChangePct: 25.51 },
    ],
  },
  {
    observedDate: "2026-12-18",
    bulletinNumber: 242,
    sourceUrl: "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
    indices: [
      { code: "BRVM-C", label: "BRVM Composite", close: 476.88, dailyChangePct: 0.25, annualChangePct: 37.93 },
      { code: "BRVM-30", label: "BRVM 30", close: 231.84, dailyChangePct: 0.33, annualChangePct: 39.46 },
      { code: "BRVM-PRES", label: "BRVM Prestige", close: 179.96, dailyChangePct: 0.64, annualChangePct: 24.76 },
    ],
  },
].map((snapshot) => Object.freeze({
  ...snapshot,
  status: "verified_document_snapshot",
  liveFeedConnected: false,
  indices: Object.freeze(snapshot.indices.map((index) => Object.freeze(index))),
})));

export function getBrvmIndexHistory(indexCode) {
  if (typeof indexCode !== "string" || !indexCode.trim()) {
    throw new TypeError("index_code_required");
  }
  return BRVM_INDEX_HISTORY.map((snapshot) => {
    const index = snapshot.indices.find((item) => item.code === indexCode);
    return index ? { observedDate: snapshot.observedDate, bulletinNumber: snapshot.bulletinNumber,
      sourceUrl: snapshot.sourceUrl, status: snapshot.status, liveFeedConnected: false, ...index } : null;
  }).filter(Boolean);
}
