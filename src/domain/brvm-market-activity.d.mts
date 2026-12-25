export interface BrvmMarketActivitySide {
  marketCapitalizationXof: number;
  tradedVolume: number;
  tradedValueXof: number;
  tradedSecurities: number;
  advances: number;
  declines: number;
  unchanged: number;
}
export interface BrvmMarketActivitySnapshot {
  observedDate: string;
  bulletinNumber: number;
  status: "verified_document_snapshot";
  liveFeedConnected: false;
  source: { name: string; url: string; page: number; publishedDate: string };
  equities: BrvmMarketActivitySide;
  bonds: BrvmMarketActivitySide;
}
export const BRVM_MARKET_ACTIVITY_2026_12_17: Readonly<BrvmMarketActivitySnapshot>;
export function validateBrvmMarketActivity(snapshot: BrvmMarketActivitySnapshot): {
  readonly valid: boolean;
  readonly errors: readonly string[];
};
