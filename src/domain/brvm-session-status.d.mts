export interface BrvmSessionStatus {
  observedAt: string;
  sessionStatus: "open" | "closed" | "unknown";
  latestMarketDataDate: string;
  source: {
    name: string;
    url: string;
    checkedAt: string;
  };
  liveFeedConnected: false;
}

export const BRVM_SESSION_STATUS_2026_12_21: Readonly<BrvmSessionStatus>;

export function validateBrvmSessionStatus(
  status: BrvmSessionStatus | Record<string, unknown> | null | undefined
): { valid: boolean; errors: string[] };
