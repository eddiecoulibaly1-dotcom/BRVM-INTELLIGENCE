import { createHash } from "node:crypto";
import { validateBrvmSourceUrl } from "./brvm-source-registry.mjs";

const SHA256_PATTERN = /^[a-f0-9]{64}$/;

function isCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isTimestamp(value) {
  return typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
    Number.isFinite(Date.parse(value));
}

export function sha256Hex(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError("document_bytes_required");
  return createHash("sha256").update(bytes).digest("hex");
}

/**
 * Create a provenance manifest for a downloaded official document.
 * Hash integrity is recorded; source authority is checked separately.
 * This does not establish that the PDF is authentic or its extracted data correct.
 */
export function createBrvmDocumentManifest({
  sourceId,
  sourceUrl,
  documentDate,
  fetchedAt,
  bytes,
}) {
  const authority = validateBrvmSourceUrl(sourceId, sourceUrl);
  if (!authority.accepted) throw new TypeError("document_source_url_rejected");
  if (!isCalendarDate(documentDate)) throw new TypeError("document_date_invalid");
  if (!isTimestamp(fetchedAt)) throw new TypeError("fetch_timestamp_invalid");
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
    throw new TypeError("document_bytes_required");
  }

  return Object.freeze({
    schemaVersion: 1,
    sourceId,
    sourceUrl,
    documentDate,
    fetchedAt,
    byteLength: bytes.byteLength,
    sha256: sha256Hex(bytes),
    authenticityStatus: "not_independently_verified",
    extractionStatus: "not_extracted",
  });
}

export function verifyBrvmDocumentManifest(manifest, bytes) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    return { valid: false, reason: "manifest_required" };
  }
  if (!(bytes instanceof Uint8Array) || bytes.byteLength === 0) {
    return { valid: false, reason: "document_bytes_required" };
  }
  const authority = validateBrvmSourceUrl(manifest.sourceId, manifest.sourceUrl);
  if (!authority.accepted) return { valid: false, reason: "manifest_source_rejected" };
  if (!isCalendarDate(manifest.documentDate)) {
    return { valid: false, reason: "manifest_document_date_invalid" };
  }
  if (!isTimestamp(manifest.fetchedAt)) {
    return { valid: false, reason: "manifest_fetch_timestamp_invalid" };
  }
  if (!Number.isSafeInteger(manifest.byteLength) || manifest.byteLength !== bytes.byteLength) {
    return { valid: false, reason: "manifest_byte_length_mismatch" };
  }
  if (typeof manifest.sha256 !== "string" || !SHA256_PATTERN.test(manifest.sha256)) {
    return { valid: false, reason: "manifest_sha256_invalid" };
  }
  const actual = sha256Hex(bytes);
  if (actual !== manifest.sha256) return { valid: false, reason: "document_hash_mismatch" };
  return {
    valid: true,
    reason: "integrity_and_provenance_shape_valid_authenticity_not_verified",
    sha256: actual,
    authenticityStatus: "not_independently_verified",
  };
}
