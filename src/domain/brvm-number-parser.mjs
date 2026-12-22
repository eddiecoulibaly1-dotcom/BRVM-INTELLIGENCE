const SPACE_GROUPS = /[\u00a0\u202f\s]/g;

/**
 * Parse a numeric cell from an official BRVM table.
 * French decimal commas and grouped spaces are supported. Ambiguous dot-grouped
 * values are rejected rather than guessed. Percent signs require allowPercent.
 */
export function parseBrvmNumber(value, { allowPercent = false } = {}) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  let text = value.trim().replace(/[−–]/g, "-").replace(SPACE_GROUPS, "");
  if (!text || text === "—" || text === "-") return null;
  let percent = false;
  if (text.endsWith("%")) {
    if (!allowPercent) return null;
    percent = true;
    text = text.slice(0, -1);
  }
  if (!/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/.test(text)) return null;
  const normalized = text.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || (Number.isInteger(parsed) && !Number.isSafeInteger(parsed))) return null;
  // Normalize percentage fractions to avoid binary floating-point noise in downstream comparisons.
  return percent ? Number((parsed / 100).toPrecision(12)) : parsed;
}
