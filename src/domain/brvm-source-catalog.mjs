/**
 * Catalogue des points de consultation BRVM.
 * Ce registre ne constitue pas un connecteur et ne contient aucune cotation.
 * Les intégrations réseau restent désactivées tant qu'un contrat/accord n'est pas validé.
 */
export const BRVM_SOURCE_CATALOG = Object.freeze([
  {
    id: "brvm-equities",
    label: "Actions",
    instrumentTypes: ["equity"],
    url: "https://www.brvm.org/fr/cours-actions/0",
    connection: "not_connected",
    dataPolicy: "official_page_requires_review",
  },
  {
    id: "brvm-bonds",
    label: "Obligations",
    instrumentTypes: ["corporate_bond", "sovereign_bond", "government_bond", "treasury_bill"],
    url: "https://www.brvm.org/fr/cours-obligations/0",
    connection: "not_connected",
    dataPolicy: "official_page_requires_review",
  },
  {
    id: "brvm-funds",
    label: "OPCVM",
    instrumentTypes: ["mutual_fund"],
    url: "https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0",
    connection: "not_connected",
    dataPolicy: "official_page_requires_review",
  },
  {
    id: "brvm-bulletins",
    label: "Bulletins officiels",
    instrumentTypes: [],
    url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote",
    connection: "not_connected",
    dataPolicy: "document_audit_source",
  },
]);

export function getSourceForInstrumentType(instrumentType) {
  return BRVM_SOURCE_CATALOG.filter((source) => source.instrumentTypes.includes(instrumentType));
}

export function getSourceConnectionSummary() {
  return {
    total: BRVM_SOURCE_CATALOG.length,
    connected: BRVM_SOURCE_CATALOG.filter((source) => source.connection === "connected").length,
    pending: BRVM_SOURCE_CATALOG.filter((source) => source.connection === "not_connected").length,
    usableForLiveQuotes: false,
  };
}
