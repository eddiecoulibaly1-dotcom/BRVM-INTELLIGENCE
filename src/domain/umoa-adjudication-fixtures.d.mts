export interface UmoaSovereignIssueRow {
  type: "BAT" | "OAT";
  isin: string;
  maturityDate: string;
  tenorLabel: string;
  faceValueXof: number;
  couponRatePercent: number | null;
  bidsMillionsXof: number;
  acceptedMillionsXof: number;
  rejectedMillionsXof: number;
  weightedAverageYieldPercent: number | null;
  weightedAveragePricePercent: number | null;
}
export interface UmoaAdjudicationSnapshot {
  auctionDate: string;
  valueDate: string;
  issuer: string;
  source: { title: string; url: string; documentDate: string; pages: number[] };
  global: { amountOfferedMillionsXof: number; bidsMillionsXof: number; acceptedMillionsXof: number; rejectedMillionsXof: number; coveragePercent: number; absorptionPercent: number };
  issues: readonly UmoaSovereignIssueRow[];
}
export const UMOA_CI_ADJUDICATION_2026_12_15: UmoaAdjudicationSnapshot;
export function getDocumentedCoteDIvoireIssues(): unknown[];
