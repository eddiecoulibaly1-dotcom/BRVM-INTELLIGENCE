const ALLOWED_HOSTS = new Set(["www.brvm.org", "brvm.org", "bfin.brvm.org"]);

function validDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function validHttpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ALLOWED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

/**
 * Validate a coupon date transcribed from an official BRVM document.
 * A scheduled coupon is a forecast only; it never credits simulated cash.
 */
export function validateBondCouponEvent(event) {
  const errors = [];
  if (!event || typeof event !== "object") return Object.freeze({ valid: false, errors: ["event_required"] });
  for (const field of ["id", "instrumentCode", "issuer"]) {
    if (typeof event[field] !== "string" || !event[field].trim()) errors.push(field + "_required");
  }
  if (!validDate(event.dueDate)) errors.push("due_date_invalid");
  if (!validDate(event.publishedDate)) errors.push("published_date_invalid");
  if (event.currency !== "XOF") errors.push("currency_must_be_XOF");
  if (!Number.isFinite(event.netAmount) || event.netAmount <= 0 ||
      Math.round(event.netAmount * 100) !== event.netAmount * 100) errors.push("net_amount_invalid");
  if (!validHttpsUrl(event.sourceUrl)) errors.push("official_source_required");
  if (event.status !== "scheduled" && event.status !== "paid_verified") errors.push("status_invalid");
  if (event.status === "paid_verified") {
    if (!validDate(event.paidAt)) errors.push("paid_date_required");
    if (!validHttpsUrl(event.paymentProofUrl)) errors.push("payment_proof_required");
  }
  return Object.freeze({ valid: errors.length === 0, errors: Object.freeze(errors) });
}

/**
 * Returns expected and proven receipts separately. Only payment evidence can
 * move an amount into verifiedReceivedXof; elapsed due dates do not.
 */
export function summarizeBondCoupons(events, asOfDate) {
  if (!validDate(asOfDate)) throw new TypeError("as_of_date_invalid");
  if (!Array.isArray(events)) throw new TypeError("events_must_be_array");
  const ids = new Set();
  let scheduledXof = 0;
  let verifiedReceivedXof = 0;
  const invalid = [];
  for (const event of events) {
    const validation = validateBondCouponEvent(event);
    if (!validation.valid) {
      invalid.push({ id: event?.id ?? null, errors: validation.errors });
      continue;
    }
    if (ids.has(event.id)) {
      invalid.push({ id: event.id, errors: ["duplicate_event_id"] });
      continue;
    }
    ids.add(event.id);
    if (event.status === "paid_verified") verifiedReceivedXof += Math.round(event.netAmount * 100);
    else if (event.dueDate >= asOfDate) scheduledXof += Math.round(event.netAmount * 100);
  }
  return Object.freeze({
    asOfDate,
    currency: "XOF",
    scheduledXof: scheduledXof / 100,
    verifiedReceivedXof: verifiedReceivedXof / 100,
    invalidEvents: Object.freeze(invalid),
    cashCreditAllowed: verifiedReceivedXof > 0,
    liveFeedConnected: false
  });
}
