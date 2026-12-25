export interface BrvmMarketTotalsSnapshot {
  observedDate: string;
  bulletinNumber: number;
  status: "verified_document_snapshot";
  liveFeedConnected: false;
  currency: "XOF";
  source: { name: string; url: string; page: number; publishedDate: string };
  transactionValueXof: number;
  equityCapitalizationXof: number;
  bondCapitalizationXof: number;
}
export const BRVM_MARKET_TOTALS_2026_12_18: Readonly<BrvmMarketTotalsSnapshot>;
export function validateBrvmMarketTotals(snapshot: BrvmMarketTotalsSnapshot): Readonly<{ valid: boolean; errors: readonly string[] }>;
