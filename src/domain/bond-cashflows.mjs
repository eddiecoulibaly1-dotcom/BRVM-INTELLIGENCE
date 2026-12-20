const CASHFLOW_TYPES = new Set(["coupon", "principal"]);
const ISO_DATE = /^(\\d{4})-(\\d{2})-(\\d{2})$/;

function isCalendarDate(value) {
  if (typeof value !== "string") return false;
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return date.getUTCFullYear() === Number(y) && date.getUTCMonth() === Number(m) - 1 && date.getUTCDate() === Number(d);
}

/** Validate an explicitly sourced bond cash-flow event; never infer a yield. */
export function validateBondCashflow(event) {
  const errors = [];
  if (!event || typeof event !== "object") return { valid: false, errors: ["event_required"] };
  if (typeof event.id !== "string" || !event.id.trim()) errors.push("event_id_required");
  if (typeof event.instrumentId !== "string" || !event.instrumentId.trim()) errors.push("instrument_id_required");
  if (!CASHFLOW_TYPES.has(event.type)) errors.push("cashflow_type_invalid");
  if (!isCalendarDate(event.paymentDate)) errors.push("payment_date_invalid");
  if (!Number.isSafeInteger(event.amountXof) || event.amountXof <= 0) errors.push("amount_must_be_positive_safe_integer");
  if (event.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (event.verificationStatus !== "verified") errors.push("cashflow_not_verified");
  if (!event.source || typeof event.source.name !== "string" || !event.source.name.trim()) errors.push("source_name_required");
  try {
    const url = new URL(event.source?.url);
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) errors.push("source_url_invalid");
  } catch { errors.push("source_url_invalid"); }
  return { valid: errors.length === 0, errors };
}

/** Summarize only verified, supplied payment amounts; this is not a yield calculation. */
export function summarizeBondCashflows(events, { from, to } = {}) {
  if (!Array.isArray(events)) throw new TypeError("cashflows_must_be_array");
  if (from !== undefined && !isCalendarDate(from)) throw new TypeError("from_date_invalid");
  if (to !== undefined && !isCalendarDate(to)) throw new TypeError("to_date_invalid");
  if (from && to && from > to) throw new RangeError("date_range_invalid");
  const seen = new Set();
  const totals = { coupon: 0, principal: 0 };
  const included = [];
  for (const event of events) {
    const validation = validateBondCashflow(event);
    if (!validation.valid) throw new TypeError(validation.errors.join(","));
    if (seen.has(event.id)) throw new TypeError("duplicate_cashflow_id");
    seen.add(event.id);
    if ((from && event.paymentDate < from) || (to && event.paymentDate > to)) continue;
    const next = totals[event.type] + event.amountXof;
    if (!Number.isSafeInteger(next)) throw new RangeError("cashflow_total_exceeds_safe_integer");
    totals[event.type] = next;
    included.push(Object.freeze({ ...event, source: Object.freeze({ ...event.source }) }));
  }
  const totalCashflowXof = totals.coupon + totals.principal;
  if (!Number.isSafeInteger(totalCashflowXof)) throw new RangeError("cashflow_total_exceeds_safe_integer");
  return Object.freeze({
    currency: "XOF",
    couponTotalXof: totals.coupon,
    principalTotalXof: totals.principal,
    totalCashflowXof,
    eventCount: included.length,
    events: Object.freeze(included),
    valuationBasis: "verified_scheduled_cashflows_only",
    yieldCalculated: false,
  });
}
