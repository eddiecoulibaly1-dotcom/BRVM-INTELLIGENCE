import test from "node:test";
import assert from "node:assert/strict";
import { calculateOpcvmNavPerformance } from "../src/domain/opcvm-nav-performance.mjs";

const source = { name: "BRVM", url: "https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0" };
const row = (overrides = {}) => ({
  fundId: "FCP-001", nav: 1000, currency: "XOF", navDate: "2026-12-01",
  verificationStatus: "verified", source, ...overrides
});

test("calculates dated NAV change from verified observations, independent of input order", () => {
  const result = calculateOpcvmNavPerformance([
    row({ nav: 1100, navDate: "2026-12-15" }),
    row({ nav: 1000, navDate: "2026-12-01" })
  ]);
  assert.equal(result.startNav, 1000);
  assert.equal(result.endNav, 1100);
  assert.equal(result.absoluteChange, 100);
  assert.equal(result.percentageChange, 10);
  assert.equal(result.metric, "nav_change_only");
  assert.equal(result.totalReturnCalculated, false);
  assert.equal(result.annualized, false);
});

test("requires at least two observations and explicit verification", () => {
  assert.throws(() => calculateOpcvmNavPerformance([row()]), /at_least_two_observations_required/);
  assert.throws(() => calculateOpcvmNavPerformance([row(), row({ navDate: "2026-12-02", verificationStatus: "pending_human_verification" })]), /observation_not_verified/);
});

test("rejects mixed funds, duplicate dates and invalid currency", () => {
  assert.throws(() => calculateOpcvmNavPerformance([row(), row({ navDate: "2026-12-02", fundId: "FCP-002" })]), /mixed_funds_not_allowed/);
  assert.throws(() => calculateOpcvmNavPerformance([row(), row()]), /duplicate_nav_date/);
  assert.throws(() => calculateOpcvmNavPerformance([row(), row({ navDate: "2026-12-02", currency: "EUR" })]), /currency_must_be_XOF/);
});

test("rejects invalid values, impossible dates and non-BRVM evidence", () => {
  assert.throws(() => calculateOpcvmNavPerformance([row(), row({ navDate: "2026-12-02", nav: 0 })]), /positive_nav_required/);
  assert.throws(() => calculateOpcvmNavPerformance([row(), row({ navDate: "2026-02-30" })]), /nav_date_invalid/);
  assert.throws(() => calculateOpcvmNavPerformance([row(), row({ navDate: "2026-12-02", source: { url: "https://example.com/nav" } })]), /source_url_not_allowed/);
});
