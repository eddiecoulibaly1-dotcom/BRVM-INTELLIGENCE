import test from "node:test";
import assert from "node:assert/strict";
import {
  BRVM_SOURCE_REGISTRY,
  getConnectedSources,
  getSourcesForInstrument,
} from "../src/domain/source-registry.mjs";

test("every registered source uses HTTPS and names its authority", () => {
  assert.ok(BRVM_SOURCE_REGISTRY.length >= 2);
  for (const source of BRVM_SOURCE_REGISTRY) {
    assert.equal(new URL(source.url).protocol, "https:");
    assert.equal(source.authority, "BRVM");
    assert.equal(source.status, "disconnected");
  }
});

test("equity bulletin and bond quote sources are discoverable by instrument", () => {
  assert.ok(getSourcesForInstrument("equity").some((source) => source.id === "brvm-equity-bulletins"));
  assert.ok(getSourcesForInstrument("sovereign_bond").some((source) => source.id === "brvm-bond-quotes"));
});

test("unconnected public pages cannot be mistaken for active data feeds", () => {
  assert.deepEqual(getConnectedSources(), []);
});

test("unknown instrument types have no assumed source", () => {
  assert.deepEqual(getSourcesForInstrument("unknown"), []);
});
