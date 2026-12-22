import { archiveBrvmBulletinBytes, validateBrvmBulletinUrl } from "./brvm-pdf-ingestion-guard.mjs";

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

function readContentLength(value) {
  if (value === null) return null;
  if (!/^\d+$/.test(value.trim())) throw new TypeError("invalid Content-Length");
  const length = Number(value);
  if (!Number.isSafeInteger(length)) throw new RangeError("Content-Length is not a safe integer");
  return length;
}

async function readBoundedBody(body, maxBytes) {
  if (!body || typeof body.getReader !== "function") throw new TypeError("PDF response body is unavailable");
  const reader = body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!(value instanceof Uint8Array)) throw new TypeError("response stream yielded invalid bytes");
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel("maximum PDF size exceeded");
        throw new RangeError("PDF response exceeds the configured size limit");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

/**
 * Download one official BRVM PDF without automatically following redirects.
 * fetchImpl is injectable for deterministic tests. The returned bytes are
 * validated by the existing ingestion guard and remain unreviewed.
 */
export async function downloadBrvmBulletin({
  sourceUrl,
  fetchImpl = globalThis.fetch,
  maxBytes = 20 * 1024 * 1024,
  maxRedirects = 3,
  timeoutMs = 15000,
  retrievedAt = new Date().toISOString()
}) {
  const approved = validateBrvmBulletinUrl(sourceUrl);
  if (!approved.valid) throw new TypeError("source URL is not an approved BRVM PDF URL");
  if (typeof fetchImpl !== "function") throw new TypeError("fetch implementation is unavailable");
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 8) throw new RangeError("maxBytes is invalid");
  if (!Number.isSafeInteger(maxRedirects) || maxRedirects < 0 || maxRedirects > 3) {
    throw new RangeError("maxRedirects must be between 0 and 3");
  }
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000) {
    throw new RangeError("timeoutMs must be between 1 and 60000");
  }

  let currentUrl = approved.url;
  for (let redirects = 0; redirects <= maxRedirects; redirects += 1) {
    const response = await fetchImpl(currentUrl, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { accept: "application/pdf" }
    });

    if (REDIRECT_STATUSES.has(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new TypeError("redirect response has no Location header");
      if (redirects === maxRedirects) throw new RangeError("maximum redirect count exceeded");
      const nextUrl = new URL(location, currentUrl).toString();
      if (!validateBrvmBulletinUrl(nextUrl).valid) {
        throw new TypeError("redirect destination is not an approved BRVM PDF URL");
      }
      currentUrl = nextUrl;
      continue;
    }

    if (response.status !== 200) throw new Error(`BRVM PDF request failed with HTTP ${response.status}`);
    const contentLength = readContentLength(response.headers.get("content-length"));
    if (contentLength !== null && contentLength > maxBytes) {
      throw new RangeError("PDF Content-Length exceeds the configured size limit");
    }
    const contentType = response.headers.get("content-type") ?? "";
    const bytes = await readBoundedBody(response.body, maxBytes);
    const manifest = archiveBrvmBulletinBytes({
      sourceUrl: approved.url,
      finalUrl: currentUrl,
      bytes,
      contentType,
      retrievedAt,
      maxBytes
    });
    if (contentLength !== null && contentLength !== bytes.byteLength) {
      throw new TypeError("PDF Content-Length does not match received bytes");
    }
    return Object.freeze({ bytes, manifest });
  }
  throw new RangeError("maximum redirect count exceeded");
}
