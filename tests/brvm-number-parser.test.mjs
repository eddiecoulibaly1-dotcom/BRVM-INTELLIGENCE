import test from "node:test";
import assert from "node:assert/strict";
import { parseBrvmNumber } from "../src/domain/brvm-number-parser.mjs";

test("parses grouped XOF values from BRVM tables", () => {
  assert.equal(parseBrvmNumber("28 150"), 28150);
  assert.equal(parseBrvmNumber("5\u202f225\u00a0401\u00a0958"), 5225401958);
});
test("parses French decimal and negative percentage notation", () => {
  assert.equal(parseBrvmNumber("−0,07 %", { allowPercent: true }), -0.0007);
  assert.equal(parseBrvmNumber("2,36 %", { allowPercent: true }), 0.0236);
});
test("does not guess missing or ambiguous values", () => {
  for (const value of ["—", "-", "", "12.34", "N/A", "1,2,3", "1 2x"]) {
    assert.equal(parseBrvmNumber(value, { allowPercent: true }), null);
  }
});
test("requires explicit permission for percentages", () => {
  assert.equal(parseBrvmNumber("2,36 %"), null);
});
test("rejects non-finite numeric values", () => {
  assert.equal(parseBrvmNumber(Infinity), null);
  assert.equal(parseBrvmNumber("999999999999999999999999999999999999999999"), null);
});
