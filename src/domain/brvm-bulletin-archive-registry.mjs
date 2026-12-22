const SHA256_PATTERN = /^[a-f0-9]{64}$/;

function validateDownload(download) {
  if (!download || typeof download !== "object") throw new TypeError("download result is required");
  const { bytes, manifest } = download;
  if (!(bytes instanceof Uint8Array)) throw new TypeError("download bytes must be Uint8Array");
  if (!manifest || typeof manifest !== "object") throw new TypeError("download manifest is required");
  if (manifest.verificationStatus !== "downloaded-unreviewed") {
    throw new TypeError("only downloaded-unreviewed documents can enter the archive");
  }
  if (!SHA256_PATTERN.test(manifest.sourceDocumentSha256 ?? "")) {
    throw new TypeError("manifest SHA-256 is invalid");
  }
  if (manifest.byteLength !== bytes.byteLength) {
    throw new TypeError("manifest byte length does not match downloaded bytes");
  }
  if (manifest.contentType !== "application/pdf") {
    throw new TypeError("archive accepts PDF documents only");
  }
  if (typeof manifest.sourceUrl !== "string" || typeof manifest.finalUrl !== "string") {
    throw new TypeError("source and final URLs are required");
  }
  return { bytes, manifest };
}

/**
 * Build a content-addressed archive record from a guarded downloader result.
 * No market data is extracted and no persistence backend is bundled here.
 */
export function createBrvmBulletinArchiveRecord(download) {
  const { bytes, manifest } = validateDownload(download);
  const digest = manifest.sourceDocumentSha256;
  return Object.freeze({
    key: `brvm/bulletins/sha256/${digest}.pdf`,
    sha256: digest,
    byteLength: bytes.byteLength,
    contentType: "application/pdf",
    sourceUrl: manifest.sourceUrl,
    finalUrl: manifest.finalUrl,
    retrievedAt: manifest.retrievedAt,
    verificationStatus: "downloaded-unreviewed"
  });
}

/**
 * Persist through an explicitly supplied backend implementing putIfAbsent.
 * The adapter must return { created: boolean }; this function never overwrites.
 */
export async function persistBrvmBulletin(download, storage) {
  const { bytes, manifest } = validateDownload(download);
  if (!storage || typeof storage.putIfAbsent !== "function") {
    throw new TypeError("storage adapter with putIfAbsent is required");
  }
  const record = createBrvmBulletinArchiveRecord(download);
  const result = await storage.putIfAbsent({
    key: record.key,
    bytes,
    contentType: record.contentType,
    metadata: record
  });
  if (!result || typeof result.created !== "boolean") {
    throw new TypeError("storage adapter must return a boolean created field");
  }
  return Object.freeze({
    ...record,
    storageStatus: result.created ? "stored" : "already-present"
  });
}
