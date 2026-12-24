/**
 * Mining and petroleum contract register: one structured dataset, related records by permanent id.
 * data/register/contracts.json   contracts (one record per legal instrument; amendments live in `history`)
 * data/register/companies.json   contractors and operators
 * data/register/commodities.json commodity groups, commodities and their fixed colours
 * data/register/provinces-geometry.json  34 provinces (geoBoundaries ADM1) with projected SVG paths
 * Every figure on the page is computed here from these files; nothing is hardcoded.
 */
import recordedContracts from "../../data/register/contracts.json";
import recordedCompanies from "../../data/register/companies.json";
import sampleContracts from "../../data/register/sample/contracts.json";
import sampleCompanies from "../../data/register/sample/companies.json";
import commoditiesData from "../../data/register/commodities.json";
import geo from "../../data/register/provinces-geometry.json";
import { insights } from "./site";

export const REGISTER_PATH = "/industry-intelligence/mining-petroleum-contracts";

export type Investment = { amount: number; currency: string; basis: "commitment" | "contract price" | string };
export type Contract = {
  id: string; ref: string | null; name: string; alt_names: string[];
  sector: "Mining" | "Petroleum" | string; type: string; commodities: string[];
  provinces: string[]; province_note: string; districts: string[]; basin: string | null; block: string | null;
  contractors: string[]; operator: string | null; parties_as_published: string; contractor_origin?: string | null;
  awarding_authority: string; award_method: string | null;
  dates: { signature: string; signature_basis: string; effective: string | null; expiry: string | null };
  term_years: number | null; exploration_period: string | null;
  status: string | null; status_verified: string | null;
  area_km2: number | null; area_note: string | null;
  investment: Investment | null; investment_note: string | null; value_as_published: string | null;
  royalty: string | null; technical: string | null; employment: string | null; social_commitment: string | null;
  history: { date: string; event: string }[];
  sources: { url: string | null; title?: string | null; issuer?: string | null; reference?: string | null; published?: string | null; page?: string | null; checked?: string | null }[];
  verification: { status: "verified" | "reported" | "single-source" | string; checked: string };
  related: { deposits: string[]; blocks: string[]; fields: string[] };
  /** The row exactly as it appears in a listed source (for example the Ministry's list of mines), in the source's language. */
  as_listed?: Record<string, string>;
  /** Discrepancies or gaps in the source, stated in plain words. */
  data_notes?: string[];
};
export type Company = { id: string; name: string; country: string | null; parent: string | null };
export type Commodity = { id: string; name: string; group: string; colour: string };
export type Group = { id: string; name: string };
export type Province = { code: string; name: string; d: string; x: number; y: number };

/**
 * The 190-row sample dataset exists only for development previews (VITE_REGISTER_SAMPLE=true).
 * In a normal build the constant is false, the sample files are not bundled and only published records load.
 */
const SAMPLE_ALLOWED = import.meta.env.VITE_REGISTER_SAMPLE === "true";
const wantsRecorded = typeof window !== "undefined" && /[?&]dataset=recorded\b/.test(window.location.href);
export const isSample = SAMPLE_ALLOWED && !wantsRecorded;
const contractsData = (isSample ? sampleContracts : recordedContracts) as { updated: string; records: unknown[] };
export const contracts = (contractsData.records as Contract[]).filter((c) => (c as { publication?: string }).publication !== "draft" && c.verification.status !== "under-review");
export const registerUpdated: string = contractsData.updated;
export const companies = ((isSample ? sampleCompanies : recordedCompanies) as { companies: Company[] }).companies;
export const groups = commoditiesData.groups as Group[];
export const commodities = commoditiesData.commodities as Commodity[];
export const provinces: Province[] = Object.entries(geo.provinces as Record<string, { d: string; x: number; y: number; name: string }>)
  .map(([code, p]) => ({ code, ...p })).sort((a, b) => a.name.localeCompare(b.name));
export const countryOutline: string = geo.outline;

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
export const companyById = byId(companies);
export const commodityById = byId(commodities);
export const provinceByCode = new Map(provinces.map((p) => [p.code, p]));
export const groupById = byId(groups);

export const commodityName = (id: string) => commodityById.get(id)?.name ?? id;
export const commodityColour = (id: string) => commodityById.get(id)?.colour ?? "#7C7F78";
export const provinceName = (code: string) => provinceByCode.get(code)?.name ?? code;
export const companyName = (id: string) => companyById.get(id)?.name ?? id;
export const groupsOf = (c: Contract) => [...new Set(c.commodities.map((k) => commodityById.get(k)?.group).filter(Boolean) as string[])];
export const contractors = (c: Contract) => c.contractors.map(companyName);
export const statusOf = (c: Contract) => c.status ?? "Not recorded";
export const awardYear = (c: Contract) => c.dates.signature.slice(0, 4);
export const VERIFICATION: Record<string, { label: string; text: string }> = {
  verified: { label: "Verified", text: "Checked against an available primary contract document." },
  "officially-announced": { label: "Officially announced", text: "Supported by an official public announcement; the contract itself was not available for review." },
  "ministry-list": { label: "Ministry list", text: "Listed in a Ministry of Mines and Petroleum list of mining contracts; the contract itself was not available for review." },
  "partially-documented": { label: "Partially documented", text: "Some information is available from published reports, but important contractual details remain unavailable." },
  "under-review": { label: "Under review", text: "Requires further verification. Not published." },
  sample: { label: "Sample data", text: "Illustrative placeholder for development. Not a real contract." },
};
export const verificationLabel: Record<string, string> = Object.fromEntries(Object.entries(VERIFICATION).map(([k, v]) => [k, v.label]));

export const NOT_DISCLOSED = "Not publicly disclosed";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return NOT_DISCLOSED;
  const [y, m, d] = iso.split("-").map(Number);
  return d && m ? `${d} ${MONTHS[m - 1]} ${y}` : String(y);
}
export function formatMoney(inv: Investment | null): string {
  if (!inv) return NOT_DISCLOSED;
  const m = inv.amount / 1e6;
  const n = m >= 100 ? Math.round(m).toLocaleString("en-GB") : m >= 10 ? m.toFixed(1) : m.toFixed(2);
  return `${inv.currency === "USD" ? "US$" : inv.currency + " "}${n}m`;
}
export const formatArea = (a: number | null) => (a == null ? NOT_DISCLOSED : `${a.toLocaleString("en-GB", { maximumFractionDigits: 2 })} km²`);

/* ---------- filters ---------- */
export type Filters = {
  q: string; sector: string[]; group: string[]; commodity: string[]; province: string[]; contractor: string[];
  type: string[]; status: string[]; year: string[]; verification: string[];
};
export const emptyFilters = (): Filters => ({ q: "", sector: [], group: [], commodity: [], province: [], contractor: [], type: [], status: [], year: [], verification: [] });
export const FILTER_KEYS = ["sector", "group", "commodity", "province", "contractor", "type", "status", "year", "verification"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[-‐–—_]/g, " ");
export function searchText(c: Contract): string {
  return norm([c.name, c.ref ?? "", ...c.alt_names, ...contractors(c), c.operator ? companyName(c.operator) : "", c.parties_as_published,
    ...c.commodities.map(commodityName), ...c.provinces.map(provinceName), c.province_note, ...c.districts, c.block ?? "", c.basin ?? "", c.type].join(" "));
}
const index = new Map(contracts.map((c) => [c.id, searchText(c)]));

export function matches(c: Contract, f: Filters, skip?: FilterKey): boolean {
  const any = (key: FilterKey, values: string[]) => skip === key || !f[key].length || values.some((v) => f[key].includes(v));
  if (f.q && !norm(f.q).split(/\s+/).filter(Boolean).every((w) => index.get(c.id)!.includes(w))) return false;
  return any("sector", [c.sector]) && any("group", groupsOf(c)) && any("commodity", c.commodities) && any("province", c.provinces)
    && any("contractor", c.contractors) && any("type", [c.type]) && any("status", [statusOf(c)]) && any("year", [awardYear(c)])
    && any("verification", [c.verification.status]);
}
export const filterContracts = (f: Filters, skip?: FilterKey) => contracts.filter((c) => matches(c, f, skip));
export const activeCount = (f: Filters) => (f.q ? 1 : 0) + FILTER_KEYS.reduce((n, k) => n + f[k].length, 0);

export function filterLabel(key: FilterKey, value: string): string {
  switch (key) {
    case "group": return groupById.get(value)?.name ?? value;
    case "commodity": return commodityName(value);
    case "province": return provinceName(value);
    case "contractor": return companyName(value);
    case "verification": return verificationLabel[value] ?? value;
    default: return value;
  }
}

/* ---------- statistics (unique contracts vs associations) ---------- */
export function overview(list: Contract[]) {
  const usd = list.filter((c) => c.investment?.currency === "USD" && c.investment.basis === "commitment");
  const otherCcy = list.filter((c) => c.investment && c.investment.currency !== "USD" && c.investment.basis === "commitment");
  const prices = list.filter((c) => c.investment?.basis === "contract price");
  const area = list.filter((c) => c.area_km2 != null);
  const status = (s: string) => list.filter((c) => (c.status ?? "").toLowerCase() === s).length;
  return {
    total: list.length,
    mining: list.filter((c) => c.sector === "Mining").length,
    petroleum: list.filter((c) => c.sector === "Petroleum").length,
    commodities: new Set(list.flatMap((c) => c.commodities)).size,
    provinces: new Set(list.flatMap((c) => c.provinces)).size,
    provinceLinks: list.reduce((n, c) => n + c.provinces.length, 0),
    unplaced: list.filter((c) => !c.provinces.length).length,
    area: area.reduce((s, c) => s + (c.area_km2 ?? 0), 0), areaRecords: area.length,
    investmentUsd: usd.reduce((s, c) => s + c.investment!.amount, 0), investmentRecords: usd.length,
    otherCurrency: otherCcy.map((c) => ({ id: c.id, text: formatMoney(c.investment) })),
    contractPrices: prices.reduce((s, c) => s + c.investment!.amount, 0), contractPriceRecords: prices.length,
    statusRecorded: list.filter((c) => c.status).length,
    active: status("active"), exploration: status("exploration"), development: status("development"), production: status("production"),
    ended: status("expired") + status("terminated"),
  };
}

/** Number of contracts per key; a contract counts once per province (or commodity) it covers. */
export function countBy(list: Contract[], key: (c: Contract) => string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of list) for (const k of new Set(key(c))) m.set(k, (m.get(k) ?? 0) + 1);
  return m;
}

/* ---------- related ---------- */
export function reportFor(c: Contract) {
  return insights.find((item) => (item as { contract_id?: string }).contract_id === c.id || item.slug === c.id);
}
export const findContract = (id: string) => contracts.find((c) => c.id === id);

/* ---------- export ---------- */
export const CSV_COLUMNS: [string, (c: Contract) => string][] = [
  ["id", (c) => c.id], ["reference", (c) => c.ref ?? ""], ["contract_name", (c) => c.name], ["sector", (c) => c.sector],
  ["contract_type", (c) => c.type], ["commodities", (c) => c.commodities.map(commodityName).join("; ")],
  ["provinces", (c) => c.provinces.map(provinceName).join("; ")], ["districts", (c) => c.districts.join("; ")],
  ["contractors", (c) => contractors(c).join("; ")], ["operator", (c) => (c.operator ? companyName(c.operator) : "")],
  ["signature_date", (c) => c.dates.signature], ["term_years", (c) => (c.term_years ?? "").toString()],
  ["status", (c) => c.status ?? ""], ["area_km2", (c) => (c.area_km2 ?? "").toString()],
  ["investment_amount", (c) => (c.investment?.amount ?? "").toString()], ["investment_currency", (c) => c.investment?.currency ?? ""],
  ["investment_basis", (c) => c.investment?.basis ?? ""], ["royalty", (c) => c.royalty ?? ""],
  ["verification", (c) => c.verification.status], ["sources", (c) => c.sources.map((s) => s.url).join(" ")],
];
const cell = (v: string) => (/[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
export const toCsv = (list: Contract[]) => [CSV_COLUMNS.map((c) => c[0]).join(","), ...list.map((c) => CSV_COLUMNS.map(([, f]) => cell(f(c))).join(","))].join("\n");
export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- URL state ---------- */
export type RegisterSearch = Partial<Record<FilterKey, string>> & { q?: string; contract?: string; page?: number; per?: number; sort?: string; view?: string };
export function filtersFromSearch(s: RegisterSearch): Filters {
  const f = emptyFilters();
  f.q = s.q ?? "";
  for (const k of FILTER_KEYS) f[k] = (s[k] ?? "").split(",").filter(Boolean);
  return f;
}
export function searchFromFilters(f: Filters): RegisterSearch {
  const s: RegisterSearch = {};
  if (f.q) s.q = f.q;
  for (const k of FILTER_KEYS) if (f[k].length) s[k] = f[k].join(",");
  return s;
}
export function validateRegisterSearch(raw: Record<string, unknown>): RegisterSearch {
  const out: RegisterSearch = {};
  const str = (v: unknown) => (typeof v === "string" ? v.slice(0, 400) : typeof v === "number" ? String(v) : undefined);
  for (const k of [...FILTER_KEYS, "q", "contract", "sort", "view"] as const) { const v = str(raw[k]); if (v) (out as Record<string, string>)[k] = v; }
  const page = Number(raw['page']), per = Number(raw['per']);
  if (page > 1) out.page = Math.floor(page);
  if ([50, 100].includes(per)) out.per = per;
  return out;
}
