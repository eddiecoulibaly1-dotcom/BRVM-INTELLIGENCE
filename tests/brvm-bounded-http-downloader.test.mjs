import test from "node:test";
import assert from "node:assert/strict";
import { downloadBrvmBulletin } from "../src/domain/brvm-bounded-http-downloader.mjs";

const sourceUrl = "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261221.pdf";
const pdf = new TextEncoder().encode("%PDF-1.7\nBRVM fixture");
const retrievedAt = "2026-12-22T10:00:00Z";

function pdfResponse(bytes = pdf, headers = {}) {
  return new Response(bytes, {
    status: 200,
    headers: { "content-type": "application/pdf", "content-length": String(bytes.byteLength), ...headers }
  });
}

test("downloads a PDF and returns its integrity manifest", async () => {
  let calls = 0;
  const result = await downloadBrvmBulletin({
    sourceUrl, retrievedAt,
    fetchImpl: async (_url, options) => {
      calls += 1;
      assert.equal(options.redirect, "manual");
      return pdfResponse();
    }
  });
  assert.equal(calls, 1);
  assert.equal(result.manifest.byteLength, pdf.byteLength);
  assert.equal(result.manifest.verificationStatus, "downloaded-unreviewed");
});

test("follows an approved redirect manually", async () => {
  const visited = [];
  const result = await downloadBrvmBulletin({
    sourceUrl, retrievedAt,
    fetchImpl: async (url) => {
      visited.push(url);
      if (visited.length === 1) return new Response(null, {
        status: 302, headers: { location: "/boc/BOC_JOUR/BOC_20261221.pdf" }
      });
      return pdfResponse();
    }
  });
  assert.equal(visited.length, 2);
  assert.equal(result.manifest.finalUrl, sourceUrl);
});

test("rejects redirects to hosts outside the allowlist", async () => {
  await assert.rejects(downloadBrvmBulletin({
    sourceUrl, retrievedAt,
    fetchImpl: async () => new Response(null, { status: 302, headers: { location: "https://evil.example/file.pdf" } })
  }), /redirect destination/);
});

test("rejects oversized Content-Length before reading the body", async () => {
  await assert.rejects(downloadBrvmBulletin({
    sourceUrl, retrievedAt, maxBytes: 16,
    fetchImpl: async () => new Response(pdf, {
      status: 200, headers: { "content-type": "application/pdf", "content-length": "999" }
    })
  }), /Content-Length/);
});

test("rejects oversized streamed bodies and mismatched lengths", async () => {
  await assert.rejects(downloadBrvmBulletin({
    sourceUrl, retrievedAt, maxBytes: 16,
    fetchImpl: async () => new Response(pdf, { status: 200, headers: { "content-type": "application/pdf" } })
  }), /size limit/);
  await assert.rejects(downloadBrvmBulletin({
    sourceUrl, retrievedAt,
    fetchImpl: async () => new Response(pdf, {
      status: 200, headers: { "content-type": "application/pdf", "content-length": "999" }
    })
  }), /Content-Length/);
});

test("rejects HTTP errors and excessive redirects", async () => {
  await assert.rejects(downloadBrvmBulletin({
    sourceUrl, retrievedAt, fetchImpl: async () => new Response(null, { status: 503 })
  }), /HTTP 503/);
  await assert.rejects(downloadBrvmBulletin({
    sourceUrl, retrievedAt, maxRedirects: 0,
    fetchImpl: async () => new Response(null, { status: 302, headers: { location: sourceUrl } })
  }), /redirect count/);
});
