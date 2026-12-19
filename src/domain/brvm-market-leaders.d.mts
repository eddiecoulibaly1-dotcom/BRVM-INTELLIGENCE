export interface BrvmMarketLeaderRow {
  symbol: string;
  closeXof: number;
  dailyChangePct: number;
}
export interface BrvmMarketLeadersSnapshot {
  observedDate: string;
  bulletinNumber: number;
  status: "verified_document_snapshot";
  liveFeedConnected: false;
  currency: "XOF";
  source: {
    name: string;
    url: string;
    publishedDate: string;
    page: number;
  };
  top: readonly BrvmMarketLeaderRow[];
  bottom: readonly BrvmMarketLeaderRow[];
}
export const BRVM_MARKET_LEADERS_2026_12_18: Readonly<BrvmMarketLeadersSnapshot>;
export function validateBrvmMarketLeaders(snapshot: BrvmMarketLeadersSnapshot): Readonly<{
  valid: boolean;
  errors: readonly string[];
}>;
