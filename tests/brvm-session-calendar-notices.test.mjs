import test from "node:test";
import assert from "node:assert/strict";
import {
  BRVM_SESSION_NOTICES_2026,
  getBrvmSessionNotice,
  validateBrvmSessionNotice
} from "../src/domain/brvm-session-calendar-notices.mjs";

test("contains only the three session notices published in BRVM notice 367/368", () => {
  assert.deepEqual(BRVM_SESSION_NOTICES_2026.map((item) => item.date), [
    "2026-12-24", "2026-12-25", "2026-12-28"
  ]);
  for (const notice of BRVM_SESSION_NOTICES_2026) assert.equal(validateBrvmSessionNotice(notice), true);
});

test("models the exceptional 24 December schedule in UTC", () => {
  const notice = getBrvmSessionNotice("2026-12-24");
  assert.equal(notice.status, "special-session");
  assert.equal(notice.phases[0].startUtc, "09:00");
  assert.equal(notice.phases.at(-1).atUtc, "12:00");
  assert.equal(notice.randomizationSeconds, 60);
  assert.equal(notice.source.page, 22);
});

test("models the 25 December closure and 28 December resumption", () => {
  assert.equal(getBrvmSessionNotice("2026-12-25").status, "closed");
  assert.equal(getBrvmSessionNotice("2026-12-28").status, "scheduled-session");
});

test("returns null for a date with no published notice", () => {
  assert.equal(getBrvmSessionNotice("2026-12-23"), null);
});

test("rejects an invalid calendar date", () => {
  assert.throws(() => validateBrvmSessionNotice({
    ...BRVM_SESSION_NOTICES_2026[0], date: "2026-02-31"
  }), /real ISO calendar date/);
});

test("rejects untrusted or missing provenance", () => {
  assert.throws(() => validateBrvmSessionNotice({
    ...BRVM_SESSION_NOTICES_2026[0],
    source: { ...BRVM_SESSION_NOTICES_2026[0].source, url: "https://example.com/fake.pdf" }
  }), /source provenance/);
});

test("rejects malformed times and reversed phases", () => {
  const base = BRVM_SESSION_NOTICES_2026[0];
  assert.throws(() => validateBrvmSessionNotice({
    ...base, phases: [{ name: "test", startUtc: "9:00", endUtc: "10:00" }]
  }), /HH:mm UTC/);
  assert.throws(() => validateBrvmSessionNotice({
    ...base, phases: [{ name: "test", startUtc: "11:00", endUtc: "10:00" }]
  }), /end must follow start/);
});

test("does not permit trading phases on a closed day", () => {
  assert.throws(() => validateBrvmSessionNotice({
    ...BRVM_SESSION_NOTICES_2026[1],
    phases: [{ name: "Négociation", startUtc: "09:00", endUtc: "12:00" }]
  }), /closed session/);
});
