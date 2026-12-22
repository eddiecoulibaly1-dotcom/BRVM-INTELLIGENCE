const MAX_HTML_LENGTH = 2_000_000;
const MAX_ROWS = 1_000;

function textOf(cell) {
  return cell
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function keyOf(value) {
  return textOf(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const ALIASES = Object.freeze({
  code: ["code", "code valeur", "symbole"],
  name: ["designation", "désignation", "libelle", "libelle valeur", "valeur"],
  issueDate: ["date emission", "date d emission", "emission"],
  maturityDate: ["date echeance", "date d echeance", "maturite"],
  marketValueXof: ["cours en valeur", "cours valeur", "cours"],
  accruedCouponXof: ["coupon couru", "interets courus"],
  lastPaymentDate: ["date dernier paiement", "dernier paiement date"],
  lastPaymentAmountXof: ["valeur dernier paiement", "dernier paiement valeur"]
});

/**
 * Extracts raw rows from one already-fetched BRVM bond HTML table.
 * This function performs no network request and does not certify the rows.
 */
export function extractOfficialBrvmBondTable(html) {
  if (typeof html !== "string" || html.length === 0 || html.length > MAX_HTML_LENGTH) {
    throw new TypeError("bond_html_invalid_or_too_large");
  }
  const tables = html.match(/<table\b[^>]*>[\s\S]*?<\/table\s*>/gi) ?? [];
  for (const table of tables) {
    const rowHtml = table.match(/<tr\b[^>]*>[\s\S]*?<\/tr\s*>/gi) ?? [];
    // A header-only table is valid: it represents an empty observation, not a missing table.
    if (rowHtml.length < 1) continue;
    const cells = rowHtml.map(row => (row.match(/<t[hd]\b[^>]*>[\s\S]*?<\/t[hd]\s*>/gi) ?? []).map(textOf));
    const headerIndex = cells.findIndex(row => row.some(cell => ALIASES.code.includes(keyOf(cell))));
    if (headerIndex < 0) continue;
    const headers = cells[headerIndex].map(keyOf);
    const indexes = {};
    for (const [field, aliases] of Object.entries(ALIASES)) {
      indexes[field] = headers.findIndex(header => aliases.includes(header));
    }
    for (const required of ["code", "name", "issueDate", "marketValueXof", "accruedCouponXof"]) {
      if (indexes[required] < 0) throw new TypeError("bond_table_missing_" + required);
    }
    const result = [];
    for (const row of cells.slice(headerIndex + 1)) {
      if (row.length === 0) continue;
      const get = field => indexes[field] < 0 ? null : (row[indexes[field]] ?? null);
      const code = get("code");
      if (!code) continue;
      if (result.length >= MAX_ROWS) throw new RangeError("bond_table_row_limit_exceeded");
      result.push({
        code, name: get("name"), issueDate: get("issueDate"),
        maturityDate: get("maturityDate"), marketValueXof: get("marketValueXof"),
        accruedCouponXof: get("accruedCouponXof"),
        lastPaymentDate: get("lastPaymentDate"),
        lastPaymentAmountXof: get("lastPaymentAmountXof")
      });
    }
    return Object.freeze(result.map(row => Object.freeze(row)));
  }
  throw new TypeError("official_bond_table_not_found");
}
