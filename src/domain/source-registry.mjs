/**
 * Public source registry. Discovery metadata only: no quote is ingested here.
 * Keep adapters disconnected until parsing, provenance and reconciliation tests exist.
 */
export const BRVM_SOURCE_REGISTRY = Object.freeze([
  Object.freeze({
    id: "brvm-equity-bulletins",
    label: "Bulletins officiels de la cote",
    instrumentTypes: Object.freeze(["equity"]),
    url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote",
    authority: "BRVM",
    status: "disconnected",
    dataMode: "session-bulletin",
  }),
  Object.freeze({
    id: "brvm-bond-quotes",
    label: "Cours des obligations",
    instrumentTypes: Object.freeze(["corporate_bond", "sovereign_bond"]),
    url: "https://brvm.org/fr/cours-obligations/0",
    authority: "BRVM",
    status: "disconnected",
    dataMode: "published-snapshot",
  }),
  Object.freeze({
    id: "brvm-issuer-notices",
    label: "Avis et publications",
    instrumentTypes: Object.freeze(["corporate_bond", "sovereign_bond", "treasury_bill", "government_bond", "mutual_fund"]),
    url: "https://www.brvm.org/fr",
    authority: "BRVM",
    status: "disconnected",
    dataMode: "issuer-event",
  }),
]);

export function getSourcesForInstrument(instrumentType) {
  return BRVM_SOURCE_REGISTRY.filter((source) => source.instrumentTypes.includes(instrumentType));
}

export function getConnectedSources() {
  return BRVM_SOURCE_REGISTRY.filter((source) => source.status === "connected");
}
