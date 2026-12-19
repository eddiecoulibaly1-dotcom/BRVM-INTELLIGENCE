import test from "node:test";
import assert from "node:assert/strict";
import { createSovereignIssue, validateSovereignIssue, listEligibleSovereignIssues } from "../src/domain/sovereign-issues.mjs";
const source = { title: "Compte rendu d'adjudication UMOA-Titres — Côte d'Ivoire", url: "https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf", documentDate: "2026-12-15" };
const base = { type: "BAT", issuer: "État de Côte d'Ivoire", isin: "CI0000011144", auctionDate: "2026-12-15", valueDate: "2026-12-16", maturityDate: "2027-12-14", tenorLabel: "364 jours", faceValueXof: null, couponRatePercent: null, source, dataStatus: "documented_not_market_quote" };
test("accepts sourced issuance terms with unavailable financial fields null", () => {
 const issue = createSovereignIssue(base);
 assert.equal(issue.yieldToMaturityPercent, null);
 assert.equal(issue.couponRatePercent, null);
 assert.equal(validateSovereignIssue(issue).valid, true);
});
test("rejects invalid ISIN and maturity ordering", () => {
 assert.ok(validateSovereignIssue({ ...base, isin: "not-an-isin" }).errors.includes("isin_invalid"));
 assert.ok(validateSovereignIssue({ ...base, maturityDate: "2026-12-01" }).errors.includes("maturity_must_follow_value_date"));
});
test("rejects non-HTTPS provenance and impossible dates", () => {
 const result = validateSovereignIssue({ ...base, source: { ...source, url: "http://example.org/file.pdf" }, auctionDate: "2026-02-30" });
 assert.ok(result.errors.includes("source_url_https_required"));
 assert.ok(result.errors.includes("auction_date_invalid"));
});
test("rejects inferred yield to maturity", () => {
 assert.ok(validateSovereignIssue({ ...base, yieldToMaturityPercent: 5.4 }).errors.includes("yield_must_not_be_assumed"));
 assert.throws(() => createSovereignIssue({ ...base, yieldToMaturityPercent: 5.4 }), /yield_to_maturity_requires_separate_verified_calculation/);
});
test("throws for invalid records and filters invalid catalogue entries", () => {
 assert.throws(() => createSovereignIssue({ ...base, isin: "bad" }), /invalid_sovereign_issue/);
 assert.equal(listEligibleSovereignIssues([base, { ...base, isin: "bad" }]).length, 1);
 assert.throws(() => listEligibleSovereignIssues({}), /issues_must_be_array/);
});
