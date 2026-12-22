import { validateBrvmSourceUrl } from "./brvm-source-registry.mjs";

export const DEFAULT_BRVM_PDF_MAX_BYTES = 25 * 1024 * 1024;
export const DEFAULT_BRVM_MAX_REDIRECTS = 3;

/**
 * Validate a redirect destination before following it.
 * Relative Location values are resolved against the response URL.
 * This function never performs network access.
 */
export function validateBrvmDocumentRedirect(sourceId, location, currentUrl, redirectCount = 0, maxRedirects = DEFAULT_BRVM_MAX_REDIRECTS) {
  if (!Number.isInteger(redirectCount) || redirectCount < 0 ||
      !Number.isInteger(maxRedirects) || maxRedirects < 0 ||
      redirectCount >= maxRedirects) {
    return { accepted: false, reason: "redirect_limit_exceeded" };
  }
  if (typeof location !== "string" || location.trim() === "") {
    return { accepted: false, reason: "redirect_location_missing" };
  }
  let destination;
  try {
    destination = new URL(location, currentUrl).toString();
  } catch {
    return { accepted: false, reason: "redirect_location_invalid" };
  }
  const authority = validateBrvmSourceUrl(sourceId, destination);
  if (!authority.accepted) {
    return { accepted: false, reason: "redirect_destination_rejected" };
  }
  return {
    accepted: true,
    reason: "redirect_destination_allowed_not_fetched",
    destination,
  };
}

/**
 * Validate an already downloaded response body before PDF parsing/storage.
 * The caller must still enforce network timeouts and stream limits while reading.
 */
export function validateBrvmPdfPayload({
  status,
  contentType,
  contentLength,
  bytes,
  maxBytes = DEFAULT_BRVM_PDF_MAX_BYTES,
}) {
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) {
    return { accepted: false, reason: "max_bytes_invalid" };
  }
  if (status !== 200) return { accepted: false, reason: "http_status_not_success" };
  if (typeof contentType !== "string" ||
      contentType.split(";")[0].trim().toLowerCase() !== "application/pdf") {
    return { accepted: false, reason: "content_type_not_pdf" };
  }
  if (!(bytes instanceof Uint8Array)) {
    return { accepted: false, reason: "document_bytes_required" };
  }
  if (bytes.byteLength === 0 || bytes.byteLength > maxBytes) {
    return { accepted: false, reason: "document_size_out_of_bounds" };
  }
  if (contentLength !== undefined && contentLength !== null &&
      (!Number.isSafeInteger(contentLength) || contentLength !== bytes.byteLength)) {
    return { accepted: false, reason: "content_length_mismatch" };
  }
  if (bytes.byteLength < 5 ||
      bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 ||
      bytes[3] !== 0x46 || bytes[4] !== 0x2d) {
    return { accepted: false, reason: "pdf_signature_missing" };
  }
  return {
    accepted: true,
    reason: "pdf_payload_shape_valid_not_authenticity_verified",
    byteLength: bytes.byteLength,
  };
}
