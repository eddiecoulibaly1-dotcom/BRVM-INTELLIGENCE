const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function validTimestamp(value) {
  if (typeof value !== "string" || !ISO_UTC.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) &&
    (date.toISOString() === value || date.toISOString().replace(".000Z", "Z") === value);
}

/**
 * Replays a virtual portfolio journal using integer XOF amounts only.
 * Movements are simulations, never brokerage or settlement instructions.
 * Input order is significant and timestamps must be non-decreasing.
 */
export function replayVirtualPortfolioLedger({ openingCashXof, movements } = {}) {
  const errors = [];
  if (!Number.isSafeInteger(openingCashXof) || openingCashXof < 0) {
    return { valid: false, errors: ["opening_cash_invalid"] };
  }
  if (!Array.isArray(movements)) return { valid: false, errors: ["movements_required"] };

  let cashXof = openingCashXof;
  let lastOccurredAt = null;
  const positions = new Map();
  const ids = new Set();
  const applied = [];

  for (const movement of movements) {
    if (!movement || typeof movement !== "object") {
      errors.push("movement_invalid");
      continue;
    }
    if (typeof movement.id !== "string" || !movement.id.trim() || ids.has(movement.id)) {
      errors.push("movement_id_invalid_or_duplicate");
      continue;
    }
    ids.add(movement.id);
    const beforeErrors = errors.length;
    if (!validTimestamp(movement.occurredAt)) {
      errors.push("movement_timestamp_invalid");
    } else {
      const occurredAt = Date.parse(movement.occurredAt);
      if (lastOccurredAt !== null && occurredAt < lastOccurredAt) {
        errors.push("movement_timestamp_out_of_order");
      }
      lastOccurredAt = occurredAt;
    }

    let cashDelta = 0;
    let instrumentId = null;
    let quantityDelta = 0;

    if (movement.type === "deposit" || movement.type === "distribution" || movement.type === "fee") {
      if (!Number.isSafeInteger(movement.amountXof) || movement.amountXof <= 0) {
        errors.push("movement_amount_invalid");
      } else {
        cashDelta = movement.type === "fee" ? -movement.amountXof : movement.amountXof;
      }
      if (movement.type === "distribution") {
        if (typeof movement.instrumentId !== "string" || !movement.instrumentId.trim()) {
          errors.push("instrument_id_required");
        } else if ((positions.get(movement.instrumentId) ?? 0) <= 0) {
          errors.push("distribution_without_position");
        }
      }
    } else if (movement.type === "buy" || movement.type === "sell") {
      instrumentId = movement.instrumentId;
      if (typeof instrumentId !== "string" || !instrumentId.trim()) errors.push("instrument_id_required");
      if (!Number.isSafeInteger(movement.quantity) || movement.quantity <= 0) errors.push("quantity_invalid");
      if (!Number.isSafeInteger(movement.unitPriceXof) || movement.unitPriceXof <= 0) errors.push("unit_price_invalid");
      const fee = movement.feeXof ?? 0;
      if (!Number.isSafeInteger(fee) || fee < 0) errors.push("fee_invalid");
      if (errors.length === beforeErrors) {
        const gross = movement.quantity * movement.unitPriceXof;
        if (!Number.isSafeInteger(gross)) errors.push("gross_amount_out_of_range");
        else {
          const total = gross + fee;
          if (!Number.isSafeInteger(total)) errors.push("movement_total_out_of_range");
          else {
            cashDelta = movement.type === "buy" ? -total : gross - fee;
            quantityDelta = movement.type === "buy" ? movement.quantity : -movement.quantity;
          }
        }
      }
    } else {
      errors.push("movement_type_unsupported");
    }

    if (errors.length !== beforeErrors) continue;
    const nextCash = cashXof + cashDelta;
    if (!Number.isSafeInteger(nextCash) || nextCash < 0) {
      errors.push("cash_balance_insufficient_or_out_of_range");
      continue;
    }
    if (instrumentId && quantityDelta < 0 && (positions.get(instrumentId) ?? 0) < -quantityDelta) {
      errors.push("position_quantity_insufficient");
      continue;
    }
    cashXof = nextCash;
    if (instrumentId && quantityDelta !== 0) {
      const nextQuantity = (positions.get(instrumentId) ?? 0) + quantityDelta;
      if (nextQuantity === 0) positions.delete(instrumentId);
      else positions.set(instrumentId, nextQuantity);
    }
    applied.push(movement.id);
  }

  if (errors.length) return { valid: false, errors: [...new Set(errors)], appliedMovementIds: applied };
  return {
    valid: true,
    currency: "XOF",
    openingCashXof,
    cashXof,
    positions: [...positions.entries()].sort(([a], [b]) => a.localeCompare(b))
      .map(([instrumentId, quantity]) => ({ instrumentId, quantity })),
    appliedMovementIds: applied,
    valuationStatus: "requires_admissible_market_observations",
  };
}
