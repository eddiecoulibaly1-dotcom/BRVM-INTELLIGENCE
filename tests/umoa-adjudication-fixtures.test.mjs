import test from "node:test";
import assert from "node:assert/strict";
import { UMOA_CI_ADJUDICATION_2026_12_15, getDocumentedCoteDIvoireIssues } from "../src/domain/umoa-adjudication-fixtures.mjs";

test("publishes four sourced sovereign instruments with exact identifiers", () => {
  const issues = getDocumentedCoteDIvoireIssues();
  assert.deepEqual(issues.map((issue) => issue.isin), [
    "CI0000011144", "CI0000011151", "CI0000011169", "CI0000011177",
  ]);
  assert.ok(issues.every((issue) => issue.dataStatus === "documented_not_market_quote"));
  assert.ok(issues.every((issue) => issue.source.documentDate === "2026-12-15"));
});

test("preserves official nominal values and announced fixed rates", () => {
  const [bat, oat3, oat5, oat7] = UMOA_CI_ADJUDICATION_2026_12_15.issues;
  assert.equal(bat.faceValueXof, 1000000);
  assert.equal(bat.couponRatePercent, null);
  assert.equal(oat3.faceValueXof, 10000);
  assert.equal(oat3.couponRatePercent, 5.2);
  assert.equal(oat5.couponRatePercent, 5.45);
  assert.equal(oat7.couponRatePercent, 5.7);
});

test("keeps adjudication outcomes distinct from coupon and secondary-market yield", () => {
  const [bat, oat3, oat5, oat7] = UMOA_CI_ADJUDICATION_2026_12_15.issues;
  assert.equal(bat.acceptedMillionsXof, 0);
  assert.equal(oat3.acceptedMillionsXof, 0);
  assert.equal(oat5.acceptedMillionsXof, 65561.45);
  assert.equal(oat7.acceptedMillionsXof, 44438.55);
  assert.equal(oat5.weightedAverageYieldPercent, 6.98);
  assert.equal(oat7.weightedAverageYieldPercent, 7.18);
  assert.equal(bat.weightedAverageYieldPercent, null);
  assert.equal(oat3.weightedAverageYieldPercent, null);
});

test("does not mutate the documented source record", () => {
  const issue = getDocumentedCoteDIvoireIssues()[0];
  assert.equal(issue.source.url, "https://umoatitres.org/wp-content/uploads/2026/10/Compte-Rendu-CI-ES-15.12.2026.pdf");
  assert.equal(issue.source.documentDate, "2026-12-15");
  assert.equal(issue.yieldToMaturityPercent, null);
});
