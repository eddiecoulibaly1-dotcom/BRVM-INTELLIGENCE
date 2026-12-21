/**
 * BRVM bulletin extraction contract.
 * This module normalizes text already extracted from a bulletin; it does not
 * download PDFs, infer missing columns, or certify market observations.
 */
const OFFICIAL_BULLETIN_HOSTS = new Set(["www.brvm.org", "bfin.brvm.org"]);

function parseFrenchNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(/[\u00a0\u202f]/g, " ");
  if (!normalized || normalized === "—" || normalized === "-") return null;
  const match = normalized.match(/^(-?)(\d+|\d{1,3}(?: \d{3})+)(?:,(\d+))?$/);
  if (!match) return null;
  const integer = match[2].replace(/ /g, "");
  const canonical = match[1] + integer + (match[3] === undefined ? "" : "." + match[3]);
  const parsed = Number(canonical);
  return Number.isFinite(parsed) ? parsed : null;
}

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateBulletinSource(bulletin, errors) {
  if (!bulletin || !isValidDate(bulletin.sessionDate)) errors.push("session_date_invalid");
  try {
    const sourceUrl = new URL(bulletin?.documentUrl);
    if (sourceUrl.protocol !== "https:" ||
        !OFFICIAL_BULLETIN_HOSTS.has(sourceUrl.hostname.toLowerCase()) ||
        sourceUrl.username !== "" || sourceUrl.password !== "" || sourceUrl.port !== "") {
      errors.push("document_url_not_official_https");
      return null;
    }
    return sourceUrl.toString();
  } catch {
    errors.push("document_url_invalid");
    return null;
  }
}

export function normalizeBulletinEquityRow(row, bulletin) {
  const errors = [];
  if (!row || typeof row !== "object") return { accepted: false, errors: ["row_required"] };
  const documentUrl = validateBulletinSource(bulletin, errors);
  const symbol = typeof row.symbol === "string" ? row.symbol.trim().toUpperCase() : "";
  if (!/^[A-Z0-9]{2,12}$/.test(symbol)) errors.push("symbol_invalid");
  const close = parseFrenchNumber(row.close);
  if (close === null || close <= 0) errors.push("close_price_invalid");
  const volume = parseFrenchNumber(row.volume);
  if (volume === null || volume < 0 || !Number.isInteger(volume)) errors.push("volume_invalid");
  const variation = parseFrenchNumber(row.dailyVariation);
  if (variation === null) errors.push("daily_variation_invalid");
  if (errors.length) return { accepted: false, errors };
  return {
    accepted: true,
    observation: {
      instrumentId: symbol,
      instrumentType: "equity",
      value: close,
      currency: "XOF",
      observedAt: bulletin.sessionDate,
      source: { name: "BRVM — Bulletin officiel de la cote", url: documentUrl, documentUrl },
      verificationStatus: "unverified",
      extractedFields: { volume, dailyVariationPercent: variation },
      provenance: { extractionStatus: "normalized-not-reconciled", page: Number.isInteger(row.page) && row.page > 0 ? row.page : null },
    },
  };
}

const BOND_TYPES = new Set(["corporate_bond", "sovereign_bond", "government_bond", "treasury_bill"]);

export function normalizeBulletinBondRow(row, bulletin) {
  const errors = [];
  if (!row || typeof row !== "object") return { accepted: false, errors: ["row_required"] };
  const documentUrl = validateBulletinSource(bulletin, errors);
  const instrumentId = typeof row.code === "string" ? row.code.trim().toUpperCase() : "";
  if (!/^[A-Z0-9][A-Z0-9.-]{1,23}$/.test(instrumentId)) errors.push("instrument_code_invalid");
  if (!BOND_TYPES.has(row.instrumentType)) errors.push("bond_instrument_type_invalid");
  const price = parseFrenchNumber(row.price);
  if (price === null || price <= 0) errors.push("bond_price_invalid");
  const accruedCoupon = row.accruedCoupon === undefined || row.accruedCoupon === null
    ? null : parseFrenchNumber(row.accruedCoupon);
  if (row.accruedCoupon !== undefined && row.accruedCoupon !== null &&
      (accruedCoupon === null || accruedCoupon < 0)) errors.push("accrued_coupon_invalid");
  if (row.maturityDate !== undefined && row.maturityDate !== null &&
      !isValidDate(row.maturityDate)) errors.push("maturity_date_invalid");
  if (errors.length) return { accepted: false, errors };
  return {
    accepted: true,
    observation: {
      instrumentId,
      instrumentType: row.instrumentType,
      value: price,
      currency: "XOF",
      observedAt: bulletin.sessionDate,
      source: { name: "BRVM — Cours des obligations", url: documentUrl, documentUrl },
      verificationStatus: "unverified",
      extractedFields: { accruedCoupon },
      provenance: {
        extractionStatus: "normalized-not-reconciled",
        page: Number.isInteger(row.page) && row.page > 0 ? row.page : null,
        maturityDate: row.maturityDate ?? null,
      },
    },
  };
}

export { parseFrenchNumber };
