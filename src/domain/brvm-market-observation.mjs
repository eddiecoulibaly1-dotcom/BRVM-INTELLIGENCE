const ALLOWED_HOSTS = new Set(["www.brvm.org", "brvm.org", "bfin.brvm.org"]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(value) {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validateOfficialBrvmObservation(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: ["observation must be an object"] };
  }
  const { instrumentType, symbol, closePrice, currency, sessionDate, sourceUrl, retrievedAt, sourceDocumentSha256 } = input;
  if (!["equity", "bond"].includes(instrumentType)) errors.push("unsupported instrumentType");
  if (typeof symbol !== "string" || !/^[A-Z0-9]{2,12}$/.test(symbol)) errors.push("invalid symbol");
  if (typeof closePrice !== "number" || !Number.isFinite(closePrice) || closePrice <= 0) errors.push("closePrice must be a positive finite number");
  if (currency !== "XOF") errors.push("currency must be XOF");
  if (!validDate(sessionDate)) errors.push("invalid sessionDate");
  const retrieved = typeof retrievedAt === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(retrievedAt) &&
    validDate(retrievedAt.slice(0, 10)) && Number(retrievedAt.slice(11,13)) < 24 &&
    Number(retrievedAt.slice(14,16)) < 60 && Number(retrievedAt.slice(17,19)) < 60
    ? Date.parse(retrievedAt) : NaN;
  if (!Number.isFinite(retrieved)) errors.push("invalid retrievedAt");
  else if (validDate(sessionDate) && Date.parse(sessionDate + "T00:00:00.000Z") > retrieved)
    errors.push("sessionDate must not follow retrieval");
  if (typeof sourceDocumentSha256 !== "string" || !/^[a-f0-9]{64}$/i.test(sourceDocumentSha256)) errors.push("missing or invalid sourceDocumentSha256");
  let parsed;
  try { parsed = new URL(sourceUrl); } catch { errors.push("invalid sourceUrl"); }
  if (parsed && (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname) || parsed.username || parsed.password || parsed.port)) errors.push("sourceUrl is not an approved official HTTPS URL");
  return { valid: errors.length === 0, errors };
}

export function createOfficialBrvmObservation(input) {
  const result = validateOfficialBrvmObservation(input);
  if (!result.valid) {
    const error = new TypeError("Invalid BRVM observation: " + result.errors.join("; "));
    error.details = result.errors;
    throw error;
  }
  return Object.freeze({ ...input, currency: "XOF", verificationStatus: "document-backed-unreviewed" });
}
