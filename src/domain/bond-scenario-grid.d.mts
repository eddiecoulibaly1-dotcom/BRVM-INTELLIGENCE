export interface BondCashFlow {
  timeYears: number;
  amountXof: number;
}
export interface BondYieldShock {
  shockBps: number;
  annualYieldPercent: number;
  priceXof: number;
  changeXof: number;
  changePercent: number;
  status: "simulation_scenario_not_market_quote";
}
export interface BondYieldShockGrid {
  status: "simulation_scenario_not_market_quote";
  currency: "XOF";
  baseYieldPercent: number;
  basePriceXof: number;
  scenarios: readonly BondYieldShock[];
}
export function buildBondYieldShockGrid(input: {
  cashFlows: BondCashFlow[];
  baseYieldPercent: number;
  shocksBps?: number[];
}): BondYieldShockGrid;
