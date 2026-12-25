export interface FixedRateBondAnalyticsInput {
  faceValueXof: number;
  couponRatePercent: number;
  marketYieldPercent: number;
  periodsPerYear?: number;
  periodsToMaturity: number;
}
export interface FixedRateBondAnalytics {
  priceXof: number;
  couponPerPeriodXof: number;
  macaulayDurationYears: number;
  modifiedDurationYears: number;
  dv01Xof: number;
  assumptions: Readonly<FixedRateBondAnalyticsInput & { periodsPerYear: number }>;
  status: "calculated_from_explicit_inputs";
}
export function calculateFixedRateBondAnalytics(input: FixedRateBondAnalyticsInput): FixedRateBondAnalytics;
