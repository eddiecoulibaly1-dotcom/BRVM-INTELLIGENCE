import test from "node:test";
import assert from "node:assert/strict";
import {
  BRVM_SOURCE_CATALOG,
  getSourceForInstrumentType,
  getSourceConnectionSummary,
} from "../src/domain/brvm-source-catalog.mjs";

test("catalogue references only HTTPS official BRVM pages", () => {
  assert.equal(BRVM_SOURCE_CATALOG.length, 4);
  for (const source of BRVM_SOURCE_CATALOG) {
    assert.equal(new URL(source.url).protocol, "https:");
    assert.equal(new URL(source.url).hostname, "www.brvm.org");
    assert.equal(source.connection, "not_connected");
  }
});

test("instrument families resolve to their official consultation source", () => {
  assert.equal(getSourceForInstrumentType("equity")[0].id, "brvm-equities");
  assert.equal(getSourceForInstrumentType("treasury_bill")[0].id, "brvm-bonds");
  assert.equal(getSourceForInstrumentType("mutual_fund")[0].id, "brvm-funds");
  assert.deepEqual(getSourceForInstrumentType("unknown"), []);
});

test("no source is treated as a live quote feed before integration approval", () => {
  assert.deepEqual(getSourceConnectionSummary(), {
    total: 4,
    connected: 0,
    pending: 4,
    usableForLiveQuotes: false,
  });
});
