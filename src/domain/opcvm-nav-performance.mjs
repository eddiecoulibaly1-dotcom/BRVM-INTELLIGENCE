const OFFICIAL_HOST = "www.brvm.org";
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function validDate(value) {
  if (typeof value !== "string") return false;
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return date.getUTCFullYear() === Number(y) &&
    date.getUTCMonth() === Number(m) - 1 &&
    date.getUTCDate() === Number(d);
}

function validateVerifiedObservation(item) {
  if (!item || typeof item !== "object") throw new TypeError("observation_required");
  if (typeof item.fundId !== "string" || !item.fundId.trim()) throw new TypeError("fund_id_required");
  if (!Number.isFinite(item.nav) || item.nav <= 0) throw new TypeError("positive_nav_required");
  if (item.currency !== "XOF") throw new TypeError("currency_must_be_XOF");
  if (!validDate(item.navDate)) throw new TypeError("nav_date_invalid");
  if (item.verificationStatus !== "verified") throw new TypeError("observation_not_verified");
  if (!item.source || typeof item.source.url !== "string") throw new TypeError("source_required");
  let url;
  try { url = new URL(item.source.url); } catch { throw new TypeError("source_url_invalid"); }
  if (url.protocol !== "https:" || url.hostname !== OFFICIAL_HOST || url.username || url.password) {
    throw new TypeError("source_url_not_allowed");
  }
}

/**
 * Calculate simple NAV change only from explicitly verified BRVM observations.
 * This is not total return: distributions, fees and taxes are not included.
 */
export function calculateOpcvmNavPerformance(observations) {
  if (!Array.isArray(observations) || observations.length < 2) {
    throw new TypeError("at_least_two_observations_required");
  }
  observations.forEach(validateVerifiedObservation);
  const fundId = observations[0].fundId;
  if (observations.some(item => item.fundId !== fundId)) throw new TypeError("mixed_funds_not_allowed");
  const sorted = [...observations].sort((a, b) => a.navDate.localeCompare(b.navDate));
  for (let index = 1; index < sorted.length; index += 1) {
    if (sorted[index - 1].navDate === sorted[index].navDate) throw new TypeError("duplicate_nav_date");
  }
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const absoluteChange = last.nav - first.nav;
  const percentageChange = (absoluteChange / first.nav) * 100;
  if (!Number.isFinite(percentageChange)) throw new RangeError("performance_not_finite");
  return Object.freeze({
    fundId,
    currency: "XOF",
    startDate: first.navDate,
    endDate: last.navDate,
    startNav: first.nav,
    endNav: last.nav,
    absoluteChange,
    percentageChange,
    observationCount: sorted.length,
    metric: "nav_change_only",
    totalReturnCalculated: false,
    distributionsIncluded: false,
    feesAndTaxesIncluded: false,
    annualized: false,
    source: Object.freeze({ name: "BRVM — valeurs liquidatives des OPCVM", url: "https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0" })
  });
}
