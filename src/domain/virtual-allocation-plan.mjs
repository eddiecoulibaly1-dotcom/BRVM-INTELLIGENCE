/**
 * Validates a user-supplied virtual allocation plan and allocates XOF cents
 * (whole FCFA units) exactly. It never proposes target weights.
 */
const ASSET_CLASSES = new Set(["cash", "equity", "bond", "bat", "oat", "opcvm"]);

export function validateVirtualAllocationPlan({
  capitalXof = 500000,
  profile = "balanced",
  allocations,
} = {}) {
  const errors = [];
  if (!Number.isSafeInteger(capitalXof) || capitalXof <= 0) {
    errors.push("capital_xof_invalid");
  }
  if (profile !== "balanced") errors.push("unsupported_profile");
  if (!Array.isArray(allocations) || allocations.length === 0) {
    return { valid: false, errors: [...errors, "allocations_required"] };
  }

  const seen = new Set();
  let totalWeightBps = 0;
  for (const item of allocations) {
    if (!item || !ASSET_CLASSES.has(item.assetClass)) {
      errors.push("asset_class_invalid");
      continue;
    }
    if (seen.has(item.assetClass)) errors.push("asset_class_duplicate");
    seen.add(item.assetClass);
    if (!Number.isSafeInteger(item.weightBps) || item.weightBps < 0 || item.weightBps > 10000) {
      errors.push("weight_bps_invalid");
      continue;
    }
    totalWeightBps += item.weightBps;
  }
  if (totalWeightBps !== 10000) errors.push("weights_must_total_10000_bps");
  if (errors.length) return { valid: false, errors: [...new Set(errors)] };

  const rows = allocations.map((item, index) => {
    const numerator = BigInt(capitalXof) * BigInt(item.weightBps);
    return {
      assetClass: item.assetClass,
      weightBps: item.weightBps,
      amountXof: Number(numerator / 10000n),
      remainder: numerator % 10000n,
      index,
    };
  });
  let unallocated = capitalXof - rows.reduce((sum, row) => sum + row.amountXof, 0);
  const ranked = [...rows].sort((a, b) =>
    a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1
  );
  for (let i = 0; i < unallocated; i += 1) ranked[i].amountXof += 1;

  return {
    valid: true,
    currency: "XOF",
    capitalXof,
    profile,
    allocations: rows.map(({ assetClass, weightBps, amountXof }) => ({
      assetClass, weightBps, amountXof,
    })),
    totalAllocatedXof: rows.reduce((sum, row) => sum + row.amountXof, 0),
    source: "user_defined_simulation",
    recommendation: false,
  };
}
