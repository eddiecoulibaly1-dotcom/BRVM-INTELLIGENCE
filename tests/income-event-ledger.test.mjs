import test from "node:test";
import assert from "node:assert/strict";
import { validateIncomeEvent, summarizeVerifiedIncomeEvents } from "../src/domain/income-event-ledger.mjs";

const base = {
  eventId: "EVT-001", instrumentId: "CRRH.O8", eventType: "coupon",
  status: "announced", amountXof: 111.56, currency: "XOF",
  eventDate: "2026-12-21", paymentDate: null,
  verificationStatus: "pending_human_verification",
  source: { url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote" }
};

test("announced coupon never increases simulated cash", () => {
  const result = validateIncomeEvent(base);
  assert.equal(result.valid, true);
  assert.equal(result.cashEligible, false);
  assert.equal(result.cashCreditXof, 0);
});

test("only paid and human-verified event is cash eligible", () => {
  const result = validateIncomeEvent({ ...base, status: "paid", paymentDate: "2026-12-21", verificationStatus: "verified" });
  assert.equal(result.cashEligible, true);
  assert.equal(result.cashCreditXof, 111.56);
});

test("rejects paid event without payment date and invalid amount", () => {
  assert.match(validateIncomeEvent({ ...base, status: "paid", verificationStatus: "verified" }).errors.join(","), /payment_date_required_for_paid/);
  assert.match(validateIncomeEvent({ ...base, amountXof: 0 }).errors.join(","), /positive_amount_required/);
});

test("rejects untrusted source and impossible date", () => {
  assert.match(validateIncomeEvent({ ...base, source: { url: "https://example.com/event" } }).errors.join(","), /source_url_not_allowed/);
  assert.match(validateIncomeEvent({ ...base, eventDate: "2026-02-30" }).errors.join(","), /event_date_invalid/);
});

test("aggregates paid verified events once and rejects duplicate identifiers", () => {
  const paid = { ...base, status: "paid", paymentDate: "2026-12-21", verificationStatus: "verified" };
  const result = summarizeVerifiedIncomeEvents([base, paid]);
  assert.equal(result.creditedXof, 111.56);
  assert.equal(result.eventCount, 2);
  assert.throws(() => summarizeVerifiedIncomeEvents([paid, paid]), /duplicate_event_id/);
});
