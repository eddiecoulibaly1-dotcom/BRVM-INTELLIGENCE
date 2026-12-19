/**
 * Sourced sovereign issuance terms only; not a quote feed or yield calculator.
 * Missing financial fields remain null and are never inferred.
 */
const ALLOWED_TYPES = new Set(["BAT", "OAT"]);
function validIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
function validHttps(value) {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}
export function validateSovereignIssue(issue) {
  const errors = [];
  if (!issue || typeof issue !== "object" || Array.isArray(issue)) return { valid: false, errors: ["issue_required"] };
  if (!ALLOWED_TYPES.has(issue.type)) errors.push("type_invalid");
  if (typeof issue.issuer !== "string" || !issue.issuer.trim()) errors.push("issuer_required");
  if (typeof issue.isin !== "string" || !/^[A-Z]{2}[A-Z0-9]{10}$/.test(issue.isin)) errors.push("isin_invalid");
  if (!validIsoDate(issue.auctionDate)) errors.push("auction_date_invalid");
  if (!validIsoDate(issue.valueDate)) errors.push("value_date_invalid");
  if (!validIsoDate(issue.maturityDate)) errors.push("maturity_date_invalid");
  if (validIsoDate(issue.valueDate) && validIsoDate(issue.maturityDate) && issue.maturityDate <= issue.valueDate) errors.push("maturity_must_follow_value_date");
  if (typeof issue.tenorLabel !== "string" || !issue.tenorLabel.trim()) errors.push("tenor_required");
  if (issue.faceValueXof !== null && (!Number.isSafeInteger(issue.faceValueXof) || issue.faceValueXof <= 0)) errors.push("face_value_invalid");
  if (issue.couponRatePercent !== null && (typeof issue.couponRatePercent !== "number" || !Number.isFinite(issue.couponRatePercent) || issue.couponRatePercent < 0 || issue.couponRatePercent > 100)) errors.push("coupon_rate_invalid");
  if (issue.yieldToMaturityPercent !== null) errors.push("yield_must_not_be_assumed");
  if (!issue.source || typeof issue.source.title !== "string" || !issue.source.title.trim()) errors.push("source_title_required");
  if (!validHttps(issue.source?.url)) errors.push("source_url_https_required");
  if (!validIsoDate(issue.source?.documentDate)) errors.push("source_document_date_invalid");
  if (issue.dataStatus !== "documented_not_market_quote") errors.push("data_status_invalid");
  return { valid: errors.length === 0, errors };
}
export function createSovereignIssue(input) {
  if (input?.yieldToMaturityPercent !== undefined && input.yieldToMaturityPercent !== null) {
    throw new TypeError("yield_to_maturity_requires_separate_verified_calculation");
  }
  const issue = { ...input, faceValueXof: input?.faceValueXof ?? null, couponRatePercent: input?.couponRatePercent ?? null, yieldToMaturityPercent: null };
  const validation = validateSovereignIssue(issue);
  if (!validation.valid) {
    const error = new TypeError("invalid_sovereign_issue");
    error.validationErrors = validation.errors;
    throw error;
  }
  return Object.freeze({ ...issue, source: Object.freeze({ ...issue.source }) });
}
export function listEligibleSovereignIssues(issues) {
  if (!Array.isArray(issues)) throw new TypeError("issues_must_be_array");
  return issues.filter((issue) => validateSovereignIssue(issue).valid);
}
