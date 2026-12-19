/**
 * Source-transcribed sovereign issues from one UMOA-Titres adjudication.
 * These are issuance terms, not secondary-market prices or investment offers.
 * All values below are transcribed from the cited PDF and carry its document date.
 */
import { createSovereignIssue } from "./sovereign-issues.mjs";

export const UMOA_CI_ADJUDICATION_2026_12_15 = Object.freeze({
  auctionDate: "2026-12-15",
  valueDate: "2026-12-16",
  issuer: "État de Côte d'Ivoire",
  source: Object.freeze({
    title: "Compte rendu d'adjudication UMOA-Titres — Côte d'Ivoire",
    url: "https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf",
    documentDate: "2026-12-15",
    pages: [1, 2],
  }),
  global: Object.freeze({
    amountOfferedMillionsXof: 100000,
    bidsMillionsXof: 187712.8,
    acceptedMillionsXof: 110000,
    rejectedMillionsXof: 77712.8,
    coveragePercent: 187.71,
    absorptionPercent: 58.6,
  }),
  issues: Object.freeze([
    Object.freeze({
      type: "BAT", isin: "CI0000011144", maturityDate: "2027-12-14",
      tenorLabel: "364 jours", faceValueXof: 1000000, couponRatePercent: null,
      bidsMillionsXof: 9000, acceptedMillionsXof: 0, rejectedMillionsXof: 9000,
      weightedAverageYieldPercent: null, weightedAveragePricePercent: null,
    }),
    Object.freeze({
      type: "OAT", isin: "CI0000011151", maturityDate: "2029-12-16",
      tenorLabel: "3 ans", faceValueXof: 10000, couponRatePercent: 5.2,
      bidsMillionsXof: 61530, acceptedMillionsXof: 0, rejectedMillionsXof: 61530,
      weightedAverageYieldPercent: null, weightedAveragePricePercent: null,
    }),
    Object.freeze({
      type: "OAT", isin: "CI0000011169", maturityDate: "2031-12-16",
      tenorLabel: "5 ans", faceValueXof: 10000, couponRatePercent: 5.45,
      bidsMillionsXof: 72744.27, acceptedMillionsXof: 65561.45, rejectedMillionsXof: 7182.82,
      weightedAverageYieldPercent: 6.98, weightedAveragePricePercent: 93.7255,
    }),
    Object.freeze({
      type: "OAT", isin: "CI0000011177", maturityDate: "2033-12-16",
      tenorLabel: "7 ans", faceValueXof: 10000, couponRatePercent: 5.7,
      bidsMillionsXof: 44438.55, acceptedMillionsXof: 44438.55, rejectedMillionsXof: 0,
      weightedAverageYieldPercent: 7.18, weightedAveragePricePercent: 92.0924,
    }),
  ]),
});

export function getDocumentedCoteDIvoireIssues() {
  return UMOA_CI_ADJUDICATION_2026_12_15.issues.map((row) => createSovereignIssue({
    type: row.type,
    issuer: UMOA_CI_ADJUDICATION_2026_12_15.issuer,
    isin: row.isin,
    auctionDate: UMOA_CI_ADJUDICATION_2026_12_15.auctionDate,
    valueDate: UMOA_CI_ADJUDICATION_2026_12_15.valueDate,
    maturityDate: row.maturityDate,
    tenorLabel: row.tenorLabel,
    faceValueXof: row.faceValueXof,
    couponRatePercent: row.couponRatePercent,
    source: UMOA_CI_ADJUDICATION_2026_12_15.source,
    dataStatus: "documented_not_market_quote",
  }));
}
