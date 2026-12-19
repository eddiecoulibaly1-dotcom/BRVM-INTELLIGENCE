export interface BrvmIndexObservation {
  readonly code: string;
  readonly label: string;
  readonly close: number;
  readonly dailyChangePct: number;
  readonly annualChangePct: number;
}

export interface BrvmBulletinSnapshot {
  readonly bulletinNumber: number;
  readonly observedDate: string;
  readonly source: {
    readonly name: string;
    readonly url: string;
    readonly publishedDate: string;
  };
  readonly currency: "XOF";
  readonly dataStatus: "verified_document_snapshot";
  readonly liveFeedConnected: false;
  readonly indices: readonly BrvmIndexObservation[];
}

export const BRVM_BOC_2026_12_18: BrvmBulletinSnapshot;

export function validateBrvmBulletinSnapshot(
  snapshot: BrvmBulletinSnapshot
): { valid: boolean; errors: string[] };
