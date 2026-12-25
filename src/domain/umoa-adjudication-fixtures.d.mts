export interface UmoaAdjudicationIssue {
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
export const UMOA_CI_ADJUDICATION_2026_12_15: Readonly<{
  auctionDate: string;
  valueDate: string;
  issuer: string;
  source: Readonly<{ title: string; url: string; documentDate: string; pages: readonly number[] }>;
  global: Readonly<Record<string, number>>;
  issues: readonly UmoaAdjudicationIssue[];
}>;
export function getDocumentedCoteDIvoireIssues(): UmoaAdjudicationIssue[];
