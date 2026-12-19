/**
 * Public-source registry for BRVM/UEMOA.
 * Metadata only: this module does not fetch, parse, or publish market values.
 * A source marked not_connected must never be treated as a data feed.
 */
const SOURCES = Object.freeze([
  {
    id: "brvm-official-bulletins",
    name: "BRVM — Bulletins officiels de la cote",
    domain: "equities_and_listed_bonds",
    url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote",
    status: "reference_only",
    observedAt: "2026-12-18",
    primary: true,
    limitations: ["Publication documentaire", "Pas de flux API contractuel confirmé"],
  },
  {
    id: "umoa-titres-adjudications",
    name: "UMOA-Titres — Résultats des adjudications",
    domain: "treasury_bills_and_bonds",
    url: "https://www.umoatitres.org/",
    status: "reference_only",
    observedAt: "2026-12-18",
    primary: true,
    limitations: ["Les résultats doivent être extraits du compte rendu daté", "Coupon facial distinct du rendement à échéance"],
  },
  {
    id: "brvm-opcvm",
    name: "BRVM — Valeurs liquidatives OPCVM",
    domain: "mutual_funds",
    url: "https://www.brvm.org/fr/valeurs-liquidatives-des-opcvm-0",
    status: "not_connected",
    observedAt: "2026-12-18",
    primary: true,
    limitations: ["Date propre à chaque VL à contrôler", "Aucun connecteur applicatif actif"],
  },
]);

export function listMarketSources() {
  return SOURCES.map((source) => ({ ...source, limitations: [...source.limitations] }));
}

export function getMarketSource(sourceId) {
  const source = SOURCES.find((item) => item.id === sourceId);
  return source ? { ...source, limitations: [...source.limitations] } : null;
}

export function isSourceUsableForLiveIngestion(source) {
  return Boolean(source && source.status === "connected" && source.primary === true);
}

export function getSourceReadinessSummary() {
  const connected = SOURCES.filter((source) => source.status === "connected").length;
  return {
    total: SOURCES.length,
    connected,
    referenceOnly: SOURCES.filter((source) => source.status === "reference_only").length,
    notConnected: SOURCES.filter((source) => source.status === "not_connected").length,
    liveIngestionReady: connected > 0,
  };
}
