/**
 * Ledger for a virtual XOF portfolio. No broker, exchange or payment API is called.
 * Orders require an explicitly verified, dated price observation.
 */
const INITIAL_CAPITAL_XOF = 500_000;
const PROFILE = "balanced";
function validPriceEvidence(evidence) {
  if (!evidence || evidence.status !== "verified_market_observation") throw new TypeError("verified_price_evidence_required");
  if (!Number.isFinite(Date.parse(evidence.observedAt)) || !/^\d{4}-\d{2}-\d{2}T/.test(evidence.observedAt)) throw new TypeError("price_observation_date_required");
  let url;
  try { url = new URL(evidence.sourceUrl); } catch { throw new TypeError("price_source_url_invalid"); }
  if (url.protocol !== "https:") throw new TypeError("price_source_https_required");
}
export function createVirtualPortfolio() {
  return Object.freeze({ currency: "XOF", profile: PROFILE, initialCapitalXof: INITIAL_CAPITAL_XOF, entries: Object.freeze([]) });
}
export function recordVirtualTrade(portfolio, trade) {
  if (!portfolio || portfolio.currency !== "XOF" || !Array.isArray(portfolio.entries)) throw new TypeError("portfolio_invalid");
  if (!trade || !/^[A-Z0-9._-]{2,24}$/.test(trade.instrumentId || "")) throw new TypeError("instrument_id_invalid");
  if (!["buy", "sell"].includes(trade.side)) throw new TypeError("trade_side_invalid");
  if (!Number.isSafeInteger(trade.quantity) || trade.quantity <= 0) throw new RangeError("quantity_must_be_positive_integer");
  if (!Number.isFinite(trade.unitPriceXof) || trade.unitPriceXof <= 0) throw new RangeError("unit_price_must_be_positive");
  const feesXof = trade.feesXof ?? 0;
  if (!Number.isFinite(feesXof) || feesXof < 0) throw new RangeError("fees_invalid");
  validPriceEvidence(trade.priceEvidence);
  const total = trade.quantity * trade.unitPriceXof;
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(total + feesXof)) throw new RangeError("trade_amount_overflow");
  const signed = trade.side === "buy" ? -(total + feesXof) : total - feesXof;
  const current = summarizeVirtualPortfolio(portfolio);
  const held = current.positions[trade.instrumentId] ?? 0;
  if (trade.side === "buy" && current.cashXof + signed < 0) throw new RangeError("insufficient_virtual_cash");
  if (trade.side === "sell" && held < trade.quantity) throw new RangeError("insufficient_virtual_position");
  if (trade.side === "sell" && total < feesXof) throw new RangeError("fees_exceed_proceeds");
  const entry = Object.freeze({
    id: trade.id || `sim-${portfolio.entries.length + 1}`,
    instrumentId: trade.instrumentId, side: trade.side, quantity: trade.quantity,
    unitPriceXof: trade.unitPriceXof, feesXof, cashDeltaXof: signed,
    priceEvidence: Object.freeze({ ...trade.priceEvidence }),
    executionMode: "simulation_only",
  });
  return Object.freeze({ ...portfolio, entries: Object.freeze([...portfolio.entries, entry]) });
}
export function summarizeVirtualPortfolio(portfolio) {
  if (!portfolio || portfolio.currency !== "XOF" || !Array.isArray(portfolio.entries)) throw new TypeError("portfolio_invalid");
  let cashXof = portfolio.initialCapitalXof;
  const positions = Object.create(null);
  for (const entry of portfolio.entries) {
    cashXof += entry.cashDeltaXof;
    positions[entry.instrumentId] = (positions[entry.instrumentId] ?? 0) + (entry.side === "buy" ? entry.quantity : -entry.quantity);
  }
  for (const [id, quantity] of Object.entries(positions)) if (quantity < 0) throw new RangeError(`negative_position:${id}`);
  return Object.freeze({ currency: "XOF", profile: portfolio.profile, initialCapitalXof: portfolio.initialCapitalXof, cashXof, positions: Object.freeze(positions), entryCount: portfolio.entries.length, executionMode: "simulation_only" });
}
