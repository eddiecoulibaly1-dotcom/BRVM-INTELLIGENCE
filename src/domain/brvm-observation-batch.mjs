import { createOfficialBrvmObservation } from "./brvm-market-observation.mjs";
import { parseBrvmNumber } from "./brvm-number-parser.mjs";

/**
 * Normalize rows extracted from one already archived BRVM bulletin.
 * This function never authenticates a PDF: it preserves the conservative
 * document-backed-unreviewed status assigned by the observation contract.
 */
export function normalizeBrvmObservationBatch({ rows, document }) {
  if (!Array.isArray(rows)) throw new TypeError("rows must be an array");
  if (!document || typeof document !== "object" || Array.isArray(document)) {
    throw new TypeError("document metadata is required");
  }

  const seen = new Set();
  const accepted = [];
  const rejected = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 1;
    const errors = [];
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      rejected.push({ rowNumber, errors: ["row must be an object"] });
      return;
    }

    const symbol = typeof row.symbol === "string" ? row.symbol.trim().toUpperCase() : "";
    if (seen.has(symbol) && symbol) errors.push("duplicate symbol in document");
    if (symbol) seen.add(symbol);

    const closePrice = typeof row.closePrice === "number"
      ? row.closePrice
      : parseBrvmNumber(row.closePrice);
    if (closePrice === null) errors.push("closePrice is missing or not parseable");

    if (errors.length) {
      rejected.push({ rowNumber, symbol: symbol || null, errors });
      return;
    }

    try {
      const observation = createOfficialBrvmObservation({
        instrumentType: row.instrumentType,
        symbol,
        closePrice,
        currency: "XOF",
        sessionDate: document.sessionDate,
        sourceUrl: document.sourceUrl,
        retrievedAt: document.retrievedAt,
        sourceDocumentSha256: document.sourceDocumentSha256
      });
      accepted.push(Object.freeze({ rowNumber, observation }));
    } catch (error) {
      rejected.push({
        rowNumber,
        symbol: symbol || null,
        errors: Array.isArray(error.details) ? error.details : ["invalid observation"]
      });
    }
  });

  return Object.freeze({
    total: rows.length,
    accepted: Object.freeze(accepted),
    rejected: Object.freeze(rejected),
    verificationStatus: "document-backed-unreviewed"
  });
}
