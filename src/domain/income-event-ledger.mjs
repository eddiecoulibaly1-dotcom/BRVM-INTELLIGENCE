const ALLOWED_HOSTS = new Set(["www.brvm.org", "brvm.org", "umoatitres.org", "www.umoatitres.org"]);

function validDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function toMinorUnits(amount) {
  if (!Number.isFinite(amount) || amount <= 0 || amount > Number.MAX_SAFE_INTEGER / 100) return null;
  const minor = Math.round(amount * 100);
  return Number.isSafeInteger(minor) && Math.abs(amount * 100 - minor) < 1e-7 ? minor : null;
}

/**
 * Validate a documented income event. Announced or merely confirmed events
 * are never credited to simulated cash; only paid + human-verified events are.
 * Amounts are XOF with at most two decimal places, aggregated in centimes.
 */
export function validateIncomeEvent(event) {
  const errors = [];
  if (!event || typeof event !== "object") return Object.freeze({ valid: false, errors: ["event_required"] });
  if (typeof event.eventId !== "string" || !event.eventId.trim()) errors.push("event_id_required");
  if (typeof event.instrumentId !== "string" || !event.instrumentId.trim()) errors.push("instrument_id_required");
  if (!["dividend", "coupon", "redemption", "opcvm_distribution"].includes(event.eventType)) errors.push("event_type_invalid");
  if (!["announced", "confirmed", "paid", "cancelled"].includes(event.status)) errors.push("status_invalid");
  if (toMinorUnits(event.amountXof) === null) errors.push("amount_must_be_positive_xof_with_max_two_decimals");
  if (event.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (!validDate(event.eventDate)) errors.push("event_date_invalid");
  if (event.paymentDate != null && !validDate(event.paymentDate)) errors.push("payment_date_invalid");
  if (event.status === "paid" && !event.paymentDate) errors.push("payment_date_required_for_paid");
  if (!["pending_human_verification", "verified"].includes(event.verificationStatus)) errors.push("verification_status_invalid");
  if (!event.source || typeof event.source.url !== "string") {
    errors.push("source_required");
  } else {
    try {
      const url = new URL(event.source.url);
      if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname) || url.username || url.password) {
        errors.push("source_url_not_allowed");
      }
    } catch { errors.push("source_url_invalid"); }
  }
  if (errors.length) return Object.freeze({ valid: false, errors });
  const cashEligible = event.status === "paid" && event.verificationStatus === "verified";
  return Object.freeze({
    valid: true,
    event: Object.freeze({ ...event }),
    cashEligible,
    cashCreditXof: cashEligible ? event.amountXof : 0,
    requiresHumanVerification: event.verificationStatus !== "verified"
  });
}

/** Build an idempotent cash-flow view; aggregate in integer centimes. */
export function summarizeVerifiedIncomeEvents(events) {
  if (!Array.isArray(events)) throw new TypeError("events_array_required");
  const seen = new Set();
  let creditedMinorUnits = 0;
  const rows = events.map(event => {
    const checked = validateIncomeEvent(event);
    if (!checked.valid) throw new TypeError(checked.errors[0]);
    if (seen.has(event.eventId)) throw new TypeError("duplicate_event_id");
    seen.add(event.eventId);
    const creditMinorUnits = checked.cashEligible ? toMinorUnits(event.amountXof) : 0;
    creditedMinorUnits += creditMinorUnits;
    if (!Number.isSafeInteger(creditedMinorUnits)) throw new RangeError("cash_total_out_of_safe_range");
    return Object.freeze({
      eventId: event.eventId,
      eventType: event.eventType,
      status: event.status,
      cashEligible: checked.cashEligible,
      cashCreditXof: checked.cashEligible ? creditMinorUnits / 100 : 0
    });
  });
  return Object.freeze({
    currency: "XOF",
    creditedXof: creditedMinorUnits / 100,
    eventCount: rows.length,
    events: Object.freeze(rows)
  });
}
