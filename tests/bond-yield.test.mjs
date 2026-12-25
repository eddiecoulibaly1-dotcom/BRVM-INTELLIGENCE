import test from "node:test";
import assert from "node:assert/strict";
import { calculateBondYield } from "../src/domain/bond-yield.mjs";

test("solves a one-year bullet yield from explicit cash flows", () => {
  const result = calculateBondYield({
    settlementDate: "2026-01-01",
    cleanPriceXof: 950,
    accruedInterestXof: 0,
    cashflows: [{ date: "2027-01-01", amountXof: 1000 }],
  });
  assert.ok(Math.abs(result.yieldAnnualEffective - (1000 / 950 - 1)) < 1e-8);
  assert.equal(result.dayCountConvention, "ACT/365F");
  assert.equal(result.sourceStatus, "requires_verified_inputs");
  assert.equal(result.recommendation, false);
});

test("uses dirty price including explicitly supplied accrued interest", () => {
  const result = calculateBondYield({
    settlementDate: "2026-01-01",
    cleanPriceXof: 900,
    accruedInterestXof: 50,
    cashflows: [{ date: "2027-01-01", amountXof: 1000 }],
  });
  assert.ok(Math.abs(result.dirtyPriceXof - 950) < 1e-10);
  assert.ok(Math.abs(result.yieldAnnualEffective - (1000 / 950 - 1)) < 1e-8);
});

test("rejects missing, invalid or non-future cash flows", () => {
  assert.throws(() => calculateBondYield({ settlementDate: "2026-01-01", cleanPriceXof: 900, cashflows: [] }), /future_cashflows_required/);
  assert.throws(() => calculateBondYield({ settlementDate: "2026-02-30", cleanPriceXof: 900, cashflows: [{ date: "2027-01-01", amountXof: 1000 }] }), /settlement_date_invalid/);
  assert.throws(() => calculateBondYield({ settlementDate: "2026-01-01", cleanPriceXof: 900, cashflows: [{ date: "2026-01-01", amountXof: 1000 }] }), /cashflow_date_must_follow_settlement/);
  assert.throws(() => calculateBondYield({ settlementDate: "2026-01-01", cleanPriceXof: 900, cashflows: [{ date: "2027-01-01", amountXof: 0 }] }), /cashflow_amount_must_be_positive/);
});

test("rejects an unbracketed yield rather than fabricating a result", () => {
  assert.throws(() => calculateBondYield({
    settlementDate: "2026-01-01",
    cleanPriceXof: 1,
    cashflows: [{ date: "2027-01-01", amountXof: 1000 }],
    maxIterations: 1,
  }), /yield_solver_did_not_converge|yield_not_bracketed_by_supported_bounds/);
});

test("supports negative yields without treating them as missing data", () => {
  const result = calculateBondYield({
    settlementDate: "2026-01-01", cleanPriceXof: 1100,
    cashflows: [{ date: "2027-01-01", amountXof: 1000 }],
  });
  assert.ok(Math.abs(result.yieldAnnualEffective - (1000 / 1100 - 1)) < 1e-8);
});

test("discounts multiple explicit payments independently of input order", () => {
  const result = calculateBondYield({
    settlementDate: "2025-01-01", cleanPriceXof: 1000,
    cashflows: [{ date: "2027-01-01", amountXof: 1100 }, { date: "2026-01-01", amountXof: 100 }],
  });
  assert.ok(Math.abs(result.yieldAnnualEffective - 0.1) < 1e-8);
  assert.equal(result.cashflowCount, 2);
});
