// Structural validation only: never authenticates a fund or a NAV.
const clean = v => typeof v === "string" ? v.normalize("NFKC").trim().replace(/\s+/g," ") : "";
const key = v => clean(v).toLocaleUpperCase("fr");
function timestamp(v) {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v) &&
    Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
}
export function validateOpcvmRegister(rows, source) {
  if (!Array.isArray(rows)) throw new TypeError("opcvm_rows_invalid");
  const url = new URL(source?.url);
  if (url.protocol !== "https:" || !["brvm.org","www.brvm.org"].includes(url.hostname) || url.username || url.password || url.port) throw new TypeError("opcvm_source_invalid");
  if (!timestamp(source.retrievedAt)) throw new TypeError("opcvm_retrieval_invalid");
  const groups = new Map();
  for (const row of rows) {
    const name = clean(row?.name), manager = clean(row?.manager), country = clean(row?.country);
    if (!name || !manager || !country) throw new TypeError("opcvm_identity_incomplete");
    const record = {name, manager, country, type: clean(row.type) || null, custodian: clean(row.custodian) || null, allocation: clean(row.allocation) || null, frequency: clean(row.frequency) || null};
    const id = JSON.stringify([key(name),key(manager),key(country)]);
    const signature = JSON.stringify(Object.values(record).map(key));
    const group = groups.get(id) ?? new Map();
    group.set(signature, record);
    groups.set(id, group);
  }
  const records = [], conflicts = [];
  for (const [id, group] of groups) {
    if (group.size > 1) { conflicts.push({id, variants:[...group.values()]}); continue; }
    records.push({...group.values().next().value, id, navXof:null, navDate:null, status:"structure_validated_not_authenticated", pricingEligible:false});
  }
  return {records, conflicts, source:{url:url.href,retrievedAt:source.retrievedAt}, status:"not_connected"};
}
