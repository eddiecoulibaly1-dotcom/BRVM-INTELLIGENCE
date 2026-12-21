/**
 * BRVM public-source registry.
 * Endpoints are documented discovery locations only; no market feed is connected.
 * A URL being listed here never authenticates extracted prices or instrument data.
 */
const SOURCES = [
  {
    id: "brvm-bulletins",
    label: "Bulletins officiels de la cote",
    kind: "official_publication_index",
    url: "https://www.brvm.org/fr/bulletins-officiels-de-la-cote",
    allowedHosts: ["www.brvm.org"],
    connected: false,
    ingestionStatus: "not_connected",
    dataStatus: "documents_require_independent_validation",
  },
  {
    id: "brvm-equities",
    label: "Cours des actions",
    kind: "official_market_page",
    url: "https://www.brvm.org/fr/cours-actions/0",
    allowedHosts: ["www.brvm.org"],
    connected: false,
    ingestionStatus: "not_connected",
    dataStatus: "not_imported",
  },
  {
    id: "brvm-bonds",
    label: "Cours des obligations",
    kind: "official_market_page",
    url: "https://www.brvm.org/fr/cours-obligations/0",
    allowedHosts: ["www.brvm.org"],
    connected: false,
    ingestionStatus: "not_connected",
    dataStatus: "not_imported",
  },
  {
    id: "brvm-bulletin-pdf",
    label: "Distribution des bulletins PDF",
    kind: "official_document_host",
    url: "https://bfin.brvm.org/",
    allowedHosts: ["bfin.brvm.org"],
    connected: false,
    ingestionStatus: "not_connected",
    dataStatus: "documents_require_hash_and_review",
  },
];

export function listBrvmSources() {
  return SOURCES.map((source) => ({
    ...source,
    allowedHosts: [...source.allowedHosts],
  }));
}

export function getBrvmSource(sourceId) {
  const source = SOURCES.find((item) => item.id === sourceId);
  return source ? { ...source, allowedHosts: [...source.allowedHosts] } : null;
}

/**
 * Checks only URL authority. It does not follow redirects, fetch documents,
 * calculate hashes, or verify the truth of any extracted market observation.
 */
export function validateBrvmSourceUrl(sourceId, candidate) {
  const source = getBrvmSource(sourceId);
  if (!source) return { accepted: false, reason: "unknown_source" };
  let url;
  try {
    url = new URL(candidate);
  } catch {
    return { accepted: false, reason: "invalid_url" };
  }
  if (
    url.protocol !== "https:" ||
    !source.allowedHosts.includes(url.hostname.toLowerCase()) ||
    url.username !== "" ||
    url.password !== "" ||
    url.port !== ""
  ) {
    return { accepted: false, reason: "source_authority_rejected" };
  }
  return {
    accepted: true,
    reason: "authority_only_not_data_verification",
    sourceId,
    connected: false,
  };
}
