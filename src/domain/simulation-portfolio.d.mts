export type RiskProfile = "balanced";
export type InstrumentType = "equity" | "bond" | "treasury_bill" | "treasury_bond" | "fund";

export interface SimulationPosition {
  readonly instrumentId: string;
  readonly instrumentType: InstrumentType;
  readonly quantity: number;
  readonly invested: number;
  readonly currency: "XOF";
  readonly source: { readonly name: string; readonly url: string };
  readonly observedAt: string;
}

export interface SimulationPortfolio {
  readonly id: "simulation-local";
  readonly currency: "XOF";
  readonly riskProfile: RiskProfile;
  readonly initialCapital: number;
  readonly cash: number;
  readonly positions: readonly SimulationPosition[];
  readonly createdAt: string;
  readonly mode: "simulation_only";
}

export interface VerifiedMarketObservation {
  readonly instrumentId: string;
  readonly instrumentType: InstrumentType;
  readonly value: number;
  readonly currency: "XOF";
  readonly observedAt: string;
  readonly source: { readonly name: string; readonly url: string };
  readonly verificationStatus: "verified";
}

export interface SimulationSummary {
  readonly initialCapital: number;
  readonly cash: number;
  readonly invested: number;
  readonly accountedCapital: number;
  readonly currency: "XOF";
  readonly riskProfile: RiskProfile;
  readonly mode: "simulation_only";
}

export declare const DEFAULT_SIMULATION_CAPITAL_XOF: 500000;
export declare const DEFAULT_RISK_PROFILE: RiskProfile;

export declare function createSimulationPortfolio(options?: {
  initialCapital?: number;
  riskProfile?: RiskProfile;
  createdAt?: string;
}): SimulationPortfolio;

export declare function simulateBuy(
  portfolio: SimulationPortfolio,
  observation: VerifiedMarketObservation,
  quantity: number
): SimulationPortfolio;

export declare function getSimulationSummary(
  portfolio: SimulationPortfolio
): SimulationSummary;
