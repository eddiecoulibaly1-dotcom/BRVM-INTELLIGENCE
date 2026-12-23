import test from "node:test";
import assert from "node:assert/strict";
import { replayVirtualPortfolioLedger } from "../src/domain/virtual-portfolio-ledger.mjs";

const at = "2026-12-23T10:00:00Z";
const movement = (id, type, extra = {}) => ({ id, type, occurredAt: at, ...extra });

test("starts with the balanced simulation capital without inventing positions", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500000, movements: [] });
  assert.equal(result.valid, true);
  assert.equal(result.cashXof, 500000);
  assert.deepEqual(result.positions, []);
});

test("replays a buy and sell with fees in integer XOF", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500000, movements: [
    movement("b1", "buy", { instrumentId: "TEST", quantity: 10, unitPriceXof: 1000, feeXof: 100 }),
    movement("s1", "sell", { instrumentId: "TEST", quantity: 4, unitPriceXof: 1200, feeXof: 100 }),
  ] });
  assert.equal(result.valid, true);
  assert.equal(result.cashXof, 494600);
  assert.deepEqual(result.positions, [{ instrumentId: "TEST", quantity: 6 }]);
});

test("rejects a purchase that exceeds available cash", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500, movements: [
    movement("b1", "buy", { instrumentId: "TEST", quantity: 1, unitPriceXof: 501 }),
  ] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("cash_balance_insufficient_or_out_of_range"));
});

test("rejects a sale exceeding the simulated position", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500000, movements: [
    movement("s1", "sell", { instrumentId: "TEST", quantity: 1, unitPriceXof: 100 }),
  ] });
  assert.ok(result.errors.includes("position_quantity_insufficient"));
});

test("records distributions as cash without assuming a yield", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500000, movements: [
    movement("b1", "buy", { instrumentId: "TEST", quantity: 2, unitPriceXof: 1000 }),
    movement("d1", "distribution", { instrumentId: "TEST", amountXof: 2500 }),
  ] });
  assert.equal(result.valid, true);
  assert.equal(result.cashXof, 500500);
});

test("rejects distributions when the instrument is not held", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500000, movements: [
    movement("d1", "distribution", { instrumentId: "TEST", amountXof: 2500 }),
  ] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("distribution_without_position"));
});

test("applies explicit fees and rejects a negative cash balance", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 100, movements: [
    movement("f1", "fee", { amountXof: 101 }),
  ] });
  assert.ok(result.errors.includes("cash_balance_insufficient_or_out_of_range"));
});

test("rejects duplicate ids and unsupported movement types", () => {
  const item = movement("x", "deposit", { amountXof: 10 });
  const result = replayVirtualPortfolioLedger({ openingCashXof: 100, movements: [item, item, movement("z", "trade", {})] });
  assert.ok(result.errors.includes("movement_id_invalid_or_duplicate"));
  assert.ok(result.errors.includes("movement_type_unsupported"));
});

test("rejects invalid timestamps, fractional money and unsafe quantities", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 100, movements: [
    movement("x", "deposit", { amountXof: 1.5, occurredAt: "yesterday" }),
  ] });
  assert.ok(result.errors.includes("movement_timestamp_invalid"));
  assert.ok(result.errors.includes("movement_amount_invalid"));
});

test("rejects out-of-order movement timestamps", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 500000, movements: [
    movement("later", "deposit", { amountXof: 100, occurredAt: "2026-12-23T11:00:00Z" }),
    movement("earlier", "deposit", { amountXof: 100, occurredAt: "2026-12-23T10:30:00Z" }),
  ] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("movement_timestamp_out_of_order"));
});

test("rejects malformed opening balances and missing movement collections", () => {
  assert.equal(replayVirtualPortfolioLedger({ openingCashXof: -1, movements: [] }).valid, false);
  assert.equal(replayVirtualPortfolioLedger({ openingCashXof: 100 }).valid, false);
});

test("returns no trusted balance when any movement fails", () => {
  const result = replayVirtualPortfolioLedger({ openingCashXof: 100, movements: [
    movement("ok", "deposit", { amountXof: 10 }),
    movement("bad", "fee", { amountXof: 999 }),
  ] });
  assert.equal(result.valid, false);
  assert.deepEqual(result.appliedMovementIds, ["ok"]);
  assert.equal(result.cashXof, undefined);
});
