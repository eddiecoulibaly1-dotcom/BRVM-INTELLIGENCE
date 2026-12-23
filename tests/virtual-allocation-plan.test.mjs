import test from "node:test";
import assert from "node:assert/strict";
import { validateVirtualAllocationPlan } from "../src/domain/virtual-allocation-plan.mjs";

test("validates a user-entered balanced plan against the 500000 XOF simulation capital", () => {
  const result = validateVirtualAllocationPlan({
    allocations: [
      { assetClass: "cash", weightBps: 2500 },
      { assetClass: "equity", weightBps: 2500 },
      { assetClass: "bond", weightBps: 2500 },
      { assetClass: "opcvm", weightBps: 2500 },
    ],
  });
  assert.equal(result.valid, true);
  assert.equal(result.capitalXof, 500000);
  assert.equal(result.totalAllocatedXof, 500000);
  assert.equal(result.recommendation, false);
});

test("uses deterministic largest-remainder rounding without losing FCFA", () => {
  const result = validateVirtualAllocationPlan({
    capitalXof: 100,
    allocations: [
      { assetClass: "cash", weightBps: 3333 },
      { assetClass: "equity", weightBps: 3333 },
      { assetClass: "bond", weightBps: 3334 },
    ],
  });
  assert.equal(result.valid, true);
  assert.equal(result.totalAllocatedXof, 100);
  assert.deepEqual(result.allocations.map(x => x.amountXof), [33, 33, 34]);
});

test("rejects weights that do not total 10000 basis points", () => {
  const result = validateVirtualAllocationPlan({
    allocations: [{ assetClass: "cash", weightBps: 9999 }],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("weights_must_total_10000_bps"));
});

test("rejects duplicate and unsupported asset classes", () => {
  const result = validateVirtualAllocationPlan({
    allocations: [
      { assetClass: "cash", weightBps: 5000 },
      { assetClass: "cash", weightBps: 2500 },
      { assetClass: "crypto", weightBps: 2500 },
    ],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("asset_class_duplicate"));
  assert.ok(result.errors.includes("asset_class_invalid"));
});

test("rejects invalid capital, profile and non-integer weights", () => {
  const result = validateVirtualAllocationPlan({
    capitalXof: -1,
    profile: "aggressive",
    allocations: [{ assetClass: "cash", weightBps: 10000.5 }],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes("capital_xof_invalid"));
  assert.ok(result.errors.includes("unsupported_profile"));
  assert.ok(result.errors.includes("weight_bps_invalid"));
});
