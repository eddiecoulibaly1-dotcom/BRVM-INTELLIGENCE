const OFFICIAL_HOSTS = new Set(["www.brvm.org", "brvm.org"]);
const BOND_CODE = /^[A-Z0-9]{2,8}\\.O[0-9]{1,2}$/;

function parseDate(value, field, optional = false) {
  if ((value === null || value === undefined || value === "") && optional) return null;
  if (typeof value !== "string") throw new TypeError(field + "_date_required");
  let iso = value;
  const fr = /^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/.exec(value);
  if (fr) iso = fr[3] + "-" + fr[2] + "-" + fr[1];
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(iso)) throw new TypeError(field + "_date_invalid");
  const d = new Date(iso + "T00:00:00Z");
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== iso) throw new TypeError(field + "_date_invalid");
  return iso;
}

function amount(value, field, optional = false) {
  if ((value === null || value === undefined || value === "") && optional) return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/\\s/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n < 0) throw new RangeError(field + "_amount_invalid");
  return n;
}

/** Normalize one row from the BRVM public bond table. No yield is inferred. */
export function normalizeOfficialBrvmBondRow(row, provenance) {
  if (!row || typeof row !== "object" || Array.isArray(row)) throw new TypeError("bond_row_required");
  const code = String(row.code ?? "").trim().toUpperCase();
  if (!BOND_CODE.test(code)) throw new TypeError("bond_code_invalid");
  const name = String(row.name ?? "").trim();
  if (!name) throw new TypeError("bond_name_required");
  const sourceUrl = provenance?.sourceUrl;
  let url;
  try { url = new URL(sourceUrl); } catch { throw new TypeError("official_source_url_invalid"); }
  if (url.protocol !== "https:" || !OFFICIAL_HOSTS.has(url.hostname) || url.username || url.password || url.port) throw new TypeError("official_source_url_not_allowed");
  const retrievedAt = provenance?.retrievedAt;
  if (typeof retrievedAt !== "string" || !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{1,3})?Z$/.test(retrievedAt) || !Number.isFinite(Date.parse(retrievedAt))) throw new TypeError("retrieved_at_invalid");
  const lastPaymentDate = parseDate(row.lastPaymentDate, "last_payment", true);
  const lastPaymentAmountXof = amount(row.lastPaymentAmountXof, "last_payment", true);
  if ((lastPaymentDate === null) !== (lastPaymentAmountXof === null)) throw new TypeError("last_payment_fields_must_be_paired");
  return Object.freeze({
    instrumentType: "bond", code, name,
    issueDate: parseDate(row.issueDate, "issue"),
    maturityDate: parseDate(row.maturityDate, "maturity", true),
    marketValueXof: amount(row.marketValueXof, "market_value"),
    accruedCouponXof: amount(row.accruedCouponXof, "accrued_coupon"),
    lastPaymentDate, lastPaymentAmountXof,
    currency: "XOF", sourceUrl: url.toString(), retrievedAt,
    verificationStatus: "official-page-observation-unreviewed",
    yieldAnnualEffectivePct: null,
    yieldStatus: "not_calculated_missing_verified_cashflows_and_settlement_convention",
  });
}
