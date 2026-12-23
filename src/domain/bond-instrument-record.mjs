const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

function validUtc(value) {
  if (typeof value !== "string" || !ISO_UTC.test(value)) return false;
  const date = new Date(value);
  const canonical = value.replace(/\.(\d{1,3})Z$/, (_, fraction) => `.${fraction.padEnd(3, "0")}Z`).replace(/Z$/, value.includes(".") ? "Z" : ".000Z");
  return Number.isFinite(date.getTime()) && date.toISOString() === canonical;
}

function positiveFinite(value, field) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${field}_must_be_positive_finite`);
  }
}

function optionalRate(value, field) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value >= 100) {
    throw new RangeError(`${field}_must_be_between_0_and_100_or_null`);
  }
}

/**
 * Validates the shape and internal consistency of bond contract metadata.
 * It deliberately does not authenticate the source or make the record eligible
 * for pricing. A verified document-ingestion process must do that separately.
 */
export function validateBondInstrumentRecord(input) {
  const value = input ?? {};
  const code = typeof value.code === "string" ? value.code.trim() : "";
  const issuer = typeof value.issuer === "string" ? value.issuer.trim() : "";
  if (!/^[A-Z0-9][A-Z0-9._-]{1,31}$/.test(code)) throw new TypeError("bond_code_invalid");
  if (issuer.length < 2 || issuer.length > 160) throw new TypeError("bond_issuer_invalid");
  if (value.currency !== "XOF") throw new TypeError("bond_currency_must_be_XOF");
  positiveFinite(value.faceValueXof, "face_value_xof");
  if (!validUtc(value.issueDate)) throw new TypeError("bond_issue_date_invalid");
  if (!validUtc(value.maturityDate)) throw new TypeError("bond_maturity_date_invalid");
  if (Date.parse(value.maturityDate) <= Date.parse(value.issueDate)) {
    throw new RangeError("bond_maturity_must_follow_issue");
  }
  optionalRate(value.couponRatePercent, "coupon_rate_percent");
  const frequency = value.couponFrequencyPerYear ?? null;
  if (frequency !== null && (!Number.isInteger(frequency) || frequency < 1 || frequency > 12)) {
    throw new RangeError("bond_coupon_frequency_invalid");
  }
  const source = value.source ?? {};
  if (typeof source.name !== "string" || source.name.trim().length < 2) throw new TypeError("bond_source_name_required");
  let url;
  try { url = new URL(source.url); } catch { throw new TypeError("bond_source_url_invalid"); }
  if (url.protocol !== "https:") throw new TypeError("bond_source_https_required");
  if (!validUtc(source.observedAt) || !validUtc(source.retrievedAt)) throw new TypeError("bond_source_timestamps_invalid");
  if (Date.parse(source.retrievedAt) < Date.parse(source.observedAt)) throw new RangeError("bond_retrieval_before_observation");
  return Object.freeze({
    code, issuer, currency: "XOF", faceValueXof: value.faceValueXof,
    issueDate: value.issueDate, maturityDate: value.maturityDate,
    couponRatePercent: value.couponRatePercent ?? null,
    couponFrequencyPerYear: frequency,
    source: Object.freeze({ name: source.name.trim(), url: url.toString(), observedAt: source.observedAt, retrievedAt: source.retrievedAt }),
    status: "structure_validated_not_authenticated",
    pricingEligible: false,
  });
}
