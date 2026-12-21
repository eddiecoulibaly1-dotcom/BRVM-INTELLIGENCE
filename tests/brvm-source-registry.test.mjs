import test from "node:test";
import assert from "node:assert/strict";
import {
  getBrvmSource,
  listBrvmSources,
  validateBrvmSourceUrl,
} from "../src/domain/brvm-source-registry.mjs";

test("registers official BRVM discovery sources as explicitly disconnected", () => {
  const sources = listBrvmSources();
  assert.deepEqual(
    sources.map((source) => source.id),
    ["brvm-bulletins", "brvm-equities", "brvm-bonds", "brvm-bulletin-pdf"],
  );
  for (const source of sources) {
    assert.equal(source.connected, false);
    assert.equal(source.ingestionStatus, "not_connected");
  }
});

test("returns defensive copies of source metadata", () => {
  const source = getBrvmSource("brvm-bulletins");
  source.allowedHosts.push("attacker.example");
  assert.deepEqual(getBrvmSource("brvm-bulletins").allowedHosts, ["www.brvm.org"]);
  assert.equal(getBrvmSource("unknown"), null);
});

test("accepts the registered HTTPS authority without claiming data verification", () => {
  const result = validateBrvmSourceUrl(
    "brvm-bulletin-pdf",
    "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
  );
  assert.equal(result.accepted, true);
  assert.equal(result.connected, false);
  assert.equal(result.reason, "authority_only_not_data_verification");
});

test("rejects lookalike hosts, credentials, ports and plaintext HTTP", () => {
  const candidates = [
    "https://bfin.brvm.org.attacker.example/boc.pdf",
    "https://user:secret@bfin.brvm.org/boc.pdf",
    "https://bfin.brvm.org:8443/boc.pdf",
    "http://bfin.brvm.org/boc.pdf",
  ];
  for (const candidate of candidates) {
    assert.equal(
      validateBrvmSourceUrl("brvm-bulletin-pdf", candidate).accepted,
      false,
      candidate,
    );
  }
});

test("does not accept a PDF host for the public equities page source", () => {
  const result = validateBrvmSourceUrl(
    "brvm-equities",
    "https://bfin.brvm.org/boc/BOC_JOUR/BOC_20261218.pdf",
  );
  assert.deepEqual(result, { accepted: false, reason: "source_authority_rejected" });
});

test("rejects unknown source identifiers and malformed URLs", () => {
  assert.deepEqual(
    validateBrvmSourceUrl("missing", "https://www.brvm.org/"),
    { accepted: false, reason: "unknown_source" },
  );
  assert.deepEqual(
    validateBrvmSourceUrl("brvm-bulletins", "not a URL"),
    { accepted: false, reason: "invalid_url" },
  );
});
