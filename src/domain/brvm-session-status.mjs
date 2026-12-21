/**
 * Official BRVM market-session metadata observed on 21 December 2026.
 * The page reports a closed session; the latest underlying market data
 * remains the 18 December 2026 close. This is not a live quote feed.
 */
export const BRVM_SESSION_STATUS_2026_12_21 = Object.freeze({
  observedAt: "2026-12-21T04:12:00+00:00",
  sessionStatus: "closed",
  latestMarketDataDate: "2026-12-18",
  source: Object.freeze({
    name: "BRVM — page officielle des obligations classiques",
    url: "https://www.brvm.org/fr/obligations-classiques",
    checkedAt: "2026-12-21",
  }),
  liveFeedConnected: false,
});

export function validateBrvmSessionStatus(status) {
  const errors = [];
  if (!status || typeof status !== "object") return { valid: false, errors: ["status_required"] };
  if (!["open", "closed", "unknown"].includes(status.sessionStatus)) errors.push("session_status_invalid");
  const observed = Date.parse(status.observedAt);
  if (!Number.isFinite(observed)) errors.push("observed_at_invalid");
  const latest = Date.parse(`${status.latestMarketDataDate}T00:00:00Z`);
  if (!Number.isFinite(latest)) errors.push("latest_market_date_invalid");
  if (Number.isFinite(observed) && Number.isFinite(latest) && latest > observed) errors.push("market_data_cannot_be_future_dated");
  if (status.liveFeedConnected !== false) errors.push("live_feed_must_not_be_claimed");
  try {
    const url = new URL(status.source?.url);
    if (url.protocol !== "https:" || url.hostname !== "www.brvm.org") errors.push("official_brvm_source_required");
  } catch { errors.push("source_url_invalid"); }
  if (status.source?.checkedAt !== status.observedAt?.slice(0, 10)) errors.push("source_check_date_mismatch");
  return { valid: errors.length === 0, errors };
}
