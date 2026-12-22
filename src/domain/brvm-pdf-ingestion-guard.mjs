import { createHash } from "node:crypto";

const ALLOWED_HOSTS = new Set(["www.brvm.org", "brvm.org", "bfin.brvm.org"]);
const DEFAULT_MAX_BYTES = 20 * 1024 * 1024;

export function validateBrvmBulletinUrl(value) {
  let url;
  try { url = new URL(value); } catch { return { valid: false, reason: "invalid-url" }; }
  if (url.protocol !== "https:" || !ALLOWED_HOSTS.has(url.hostname) ||
      url.username || url.password || url.port || url.search || url.hash ||
      !url.pathname.toLowerCase().endsWith(".pdf")) {
    return { valid: false, reason: "url-not-allowlisted" };
  }
  return { valid: true, url: url.toString() };
}

/**
 * Validate bytes received by an external downloader and derive provenance.
 * This module intentionally does not perform network requests or follow redirects.
 */
export function archiveBrvmBulletinBytes({ sourceUrl, finalUrl = sourceUrl, bytes, contentType, retrievedAt, maxBytes = DEFAULT_MAX_BYTES }) {
  const initial = validateBrvmBulletinUrl(sourceUrl);
  const final = validateBrvmBulletinUrl(finalUrl);
  if (!initial.valid) throw new TypeError("source URL is not an approved BRVM PDF URL");
  if (!final.valid) throw new TypeError("final URL is not an approved BRVM PDF URL");
  if (typeof contentType !== "string" || !/^application\/pdf(?:\s*;|\s*$)/i.test(contentType)) {
    throw new TypeError("response content type must be application/pdf");
  }
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 8) {
    throw new TypeError("PDF bytes are missing or too short");
  }
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 8 || bytes.byteLength > maxBytes) {
    throw new RangeError("PDF size exceeds the configured limit");
  }
  const signature = Buffer.from(bytes.subarray(0, 5)).toString("ascii");
  if (signature !== "%PDF-") throw new TypeError("response does not have a PDF signature");
  if (typeof retrievedAt !== "string" || !Number.isFinite(Date.parse(retrievedAt)) ||
      !/(Z|[+-]\d{2}:\d{2})$/.test(retrievedAt)) {
    throw new TypeError("retrievedAt must be an ISO timestamp with timezone");
  }
  const sourceDocumentSha256 = createHash("sha256").update(bytes).digest("hex");
  return Object.freeze({
    sourceUrl: initial.url,
    finalUrl: final.url,
    contentType: "application/pdf",
    byteLength: bytes.byteLength,
    retrievedAt,
    sourceDocumentSha256,
    verificationStatus: "downloaded-unreviewed"
  });
}
