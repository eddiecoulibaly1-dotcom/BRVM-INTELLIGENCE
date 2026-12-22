const SOURCE_URL = "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf";
const ISO_DATE = /^\\d{4}-\\d{2}-\\d{2}$/;
const ISO_TIME = /^\\d{2}:\\d{2}$/;

export const BRVM_SESSION_NOTICES_2026 = Object.freeze([
  Object.freeze({
    id: "brvm-2026-12-24-special-hours",
    date: "2026-12-24",
    status: "special-session",
    phases: Object.freeze([
      Object.freeze({ name: "Pré-ouverture", startUtc: "09:00", endUtc: "09:30" }),
      Object.freeze({ name: "Fixing d'ouverture", atUtc: "09:30" }),
      Object.freeze({ name: "Négociation en continu", startUtc: "09:30", endUtc: "11:00" }),
      Object.freeze({ name: "Pré-clôture", startUtc: "11:00", endUtc: "11:30" }),
      Object.freeze({ name: "Fixing de clôture", atUtc: "11:30" }),
      Object.freeze({ name: "Négociation au dernier cours", startUtc: "11:30", endUtc: "12:00" }),
      Object.freeze({ name: "Fermeture et officialisation", atUtc: "12:00" })
    ]),
    randomizationSeconds: 60,
    source: Object.freeze({ url: SOURCE_URL, publicationDate: "2026-12-21", page: 22, notice: "Avis n° 368-2026/BRVM/DG" }),
    statusLabel: "Publié par la BRVM — horaires exceptionnels"
  }),
  Object.freeze({
    id: "brvm-2026-12-25-market-closed",
    date: "2026-12-25",
    status: "closed",
    phases: Object.freeze([]),
    source: Object.freeze({ url: SOURCE_URL, publicationDate: "2026-12-21", page: 21, notice: "Avis n° 367-2026/BRVM/DG" }),
    statusLabel: "Marché fermé — jour férié"
  }),
  Object.freeze({
    id: "brvm-2026-12-28-resumption",
    date: "2026-12-28",
    status: "scheduled-session",
    phases: Object.freeze([]),
    source: Object.freeze({ url: SOURCE_URL, publicationDate: "2026-12-21", page: 21, notice: "Avis n° 367-2026/BRVM/DG" }),
    statusLabel: "Reprise des séances annoncée par la BRVM"
  })
]);

export function validateBrvmSessionNotice(notice) {
  if (!notice || typeof notice !== "object" || Array.isArray(notice)) {
    throw new TypeError("session notice must be an object");
  }
  if (typeof notice.id !== "string" || !/^[a-z0-9-]{8,100}$/.test(notice.id)) {
    throw new TypeError("session notice id is invalid");
  }
  if (typeof notice.date !== "string" || !ISO_DATE.test(notice.date) ||
      new Date(`${notice.date}T00:00:00Z`).toISOString().slice(0, 10) !== notice.date) {
    throw new TypeError("session notice date must be a real ISO calendar date");
  }
  if (!["special-session", "closed", "scheduled-session"].includes(notice.status)) {
    throw new TypeError("session notice status is unsupported");
  }
  if (!notice.source || notice.source.url !== SOURCE_URL ||
      !ISO_DATE.test(notice.source.publicationDate) ||
      !Number.isSafeInteger(notice.source.page) || notice.source.page < 1 ||
      typeof notice.source.notice !== "string" || notice.source.notice.length < 8) {
    throw new TypeError("session notice source provenance is invalid");
  }
  if (!Array.isArray(notice.phases)) throw new TypeError("session notice phases must be an array");
  for (const phase of notice.phases) {
    if (!phase || typeof phase.name !== "string" || !phase.name.trim()) {
      throw new TypeError("session phase name is required");
    }
    for (const key of ["startUtc", "endUtc", "atUtc"]) {
      if (phase[key] !== undefined && (typeof phase[key] !== "string" || !ISO_TIME.test(phase[key]))) {
        throw new TypeError("session phase time must use HH:mm UTC");
      }
    }
    if (phase.startUtc && phase.endUtc && phase.startUtc >= phase.endUtc) {
      throw new RangeError("session phase end must follow start");
    }
  }
  if (notice.status === "closed" && notice.phases.length !== 0) {
    throw new TypeError("closed session cannot contain trading phases");
  }
  if (notice.status === "special-session" &&
      (!Number.isSafeInteger(notice.randomizationSeconds) || notice.randomizationSeconds < 0 ||
       notice.randomizationSeconds > 300 || notice.phases.length === 0)) {
    throw new TypeError("special session requires bounded randomization and phases");
  }
  return true;
}

export function getBrvmSessionNotice(date) {
  if (typeof date !== "string" || !ISO_DATE.test(date)) {
    throw new TypeError("date must use YYYY-MM-DD");
  }
  const notice = BRVM_SESSION_NOTICES_2026.find((item) => item.date === date);
  return notice ?? null;
}
