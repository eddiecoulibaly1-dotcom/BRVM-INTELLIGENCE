export interface BrvmIndexHistoryPoint {
  code: string;
  label: string;
  close: number;
  dailyChangePct: number;
  annualChangePct: number;
}
export interface BrvmIndexHistorySnapshot {
  observedDate: string;
  bulletinNumber: number;
  sourceUrl: string;
  status: "verified_document_snapshot";
  liveFeedConnected: false;
  indices: readonly BrvmIndexHistoryPoint[];
}
export const BRVM_INDEX_HISTORY: readonly BrvmIndexHistorySnapshot[];
export function getBrvmIndexHistory(indexCode: string): Array<{
  observedDate: string;
  bulletinNumber: number;
  sourceUrl: string;
  status: "verified_document_snapshot";
  liveFeedConnected: false;
} & BrvmIndexHistoryPoint>;
