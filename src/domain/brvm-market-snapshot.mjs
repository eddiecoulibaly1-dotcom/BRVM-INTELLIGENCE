/**
 * Contract for delayed BRVM market snapshots.
 * Values remain unverified until reconciled with an official bulletin.
 */
const ISO_INSTANT = /^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.(\\d{1,3}))?Z$/;
const SYMBOL = /^[A-Z0-9]{2,12}$/;
const OFFICIAL_BRVM_HOSTS = new Set(["brvm.org", "www.brvm.org"]);

function isValidIsoInstant(value) {
  if (typeof value !== "string") return false;
  const match = ISO_INSTANT.exec(value);
  if (!match) return false;
  const [, year, month, day, hour, minute, second, fraction = "0"] = match;
  const date = new Date(Date.UTC(
    Number(year), Number(month) - 1, Number(day),
    Number(hour), Number(minute), Number(second),
    Number(fraction.padEnd(3, "0"))
  ));
  return date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day) &&
    date.getUTCHours() === Number(hour) &&
    date.getUTCMinutes() === Number(minute) &&
    date.getUTCSeconds() === Number(second);
}

function isOfficialBrvmSourceUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      OFFICIAL_BRVM_HOSTS.has(url.hostname.toLowerCase()) &&
      url.username === "" &&
      url.password === "" &&
      url.port === "";
  } catch {
    return false;
  }
}

export function normalizeBrvmMarketSnapshot(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { accepted: false, errors: ["snapshot_required"] };
  }
  if (typeof input.sourceUrl !== "string" || !/^https:\\/\\//i.test(input.sourceUrl)) {
    errors.push("official_https_source_required");
  } else if (!isOfficialBrvmSourceUrl(input.sourceUrl)) {
    errors.push("official_brvm_host_required");
  }
  if (!isValidIsoInstant(input.observedAt)) errors.push("observed_at_invalid");
  if (!Number.isInteger(input.delayedMinutes) || input.delayedMinutes < 0) errors.push("delay_minutes_invalid");
  if (!["open", "closed", "unknown"].includes(input.sessionStatus)) errors.push("session_status_invalid");
  if (!Array.isArray(input.instruments) || input.instruments.length === 0) errors.push("instruments_required");

  const instruments = [];
  const seenSymbols = new Set();
  if (Array.isArray(input.instruments)) {
    input.instruments.forEach((row, index) => {
      if (!row || typeof row !== "object" || Array.isArray(row) || !SYMBOL.test(row.symbol ?? "")) {
        errors.push("instrument_symbol_invalid:" + index);
        return;
      }
      if (seenSymbols.has(row.symbol)) errors.push("instrument_symbol_duplicate:" + index);
      seenSymbols.add(row.symbol);
      if (typeof row.price !== "number" || !Number.isFinite(row.price) || row.price <= 0) errors.push("instrument_price_invalid:" + index);
      if (row.changePct !== null && row.changePct !== undefined && (typeof row.changePct !== "number" || !Number.isFinite(row.changePct))) errors.push("instrument_change_invalid:" + index);
      instruments.push({
        symbol: row.symbol,
        price: row.price,
        changePct: row.changePct ?? null,
        currency: "XOF",
        dataStatus: "unverified",
      });
    });
  }
  if (errors.length) return { accepted: false, errors };

  return {
    accepted: true,
    sourceUrl: input.sourceUrl,
    observedAt: input.observedAt,
    delayedMinutes: input.delayedMinutes,
    sessionStatus: input.sessionStatus,
    currency: "XOF",
    dataStatus: "unverified",
    instruments,
    nextRequiredAction: "official_bulletin_reconciliation",
  };
}
