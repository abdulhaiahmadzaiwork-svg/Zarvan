#!/usr/bin/env node
/**
 * Contract register import check.
 *
 *   node scripts/register-import.mjs <sheet.csv>            validate only, print the report
 *   node scripts/register-import.mjs <sheet.csv> --out f.json  also write the converted records for review
 *   node scripts/register-import.mjs <sheet.csv> --apply     replace data/register/contracts.json (only when there are no errors)
 *
 * The sheet follows data/register/templates/contracts-import-template.csv (save Excel sheets as "CSV UTF-8").
 * Errors block an import. Warnings are listed for a person to review. Nothing is published automatically:
 * the converted file is committed, reviewed and deployed in the normal way.
 * The column internal_notes is never copied into the published data. The source_* detail columns describe the first URL in source_urls.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const geo = read("data/register/provinces-geometry.json");
const commodityData = read("data/register/commodities.json");
const companyData = read("data/register/companies.json");

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const outIdx = args.indexOf("--out");
const apply = args.includes("--apply");
if (!file) { console.error("Usage: node scripts/register-import.mjs <sheet.csv> [--out converted.json] [--apply]"); process.exit(2); }

/* ---------- CSV ---------- */
function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  text = text.replace(/^\ufeff/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()) && !r[0]?.startsWith("#"));
}

const REQUIRED = ["contract_name", "sector", "contract_type", "commodities", "signature_date", "verification"];
const COLUMNS = ["id", "reference", "contract_name", "alt_names", "sector", "contract_type", "commodities", "provinces", "districts", "basin", "block",
  "contractors", "operator", "signature_date", "effective_date", "expiry_date", "term_years", "exploration_period", "status", "status_checked",
  "area_km2", "investment_amount", "investment_currency", "investment_basis", "royalty", "verification", "source_urls", "source_issuer",
  "source_title", "source_reference", "source_published", "source_page", "source_checked", "publication", "internal_notes"];
const VERIFICATION = ["verified", "officially-announced", "ministry-list", "partially-documented", "under-review"];
const SECTORS = ["Mining", "Petroleum"];
const STATUSES = ["Exploration", "Development", "Production", "Active", "Suspended", "Expired", "Terminated", "Relinquished"];
const BASIS = ["commitment", "contract price"];

const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const slug = (s) => norm(s).replace(/ /g, "-").slice(0, 80);
const list = (s) => (s ?? "").split(";").map((x) => x.trim()).filter(Boolean);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().startsWith(s);
const num = (s) => (s === "" ? null : /^-?\d+(\.\d+)?$/.test(s.replace(/,/g, "")) ? Number(s.replace(/,/g, "")) : NaN);

const provinceBy = new Map();
for (const [code, p] of Object.entries(geo.provinces)) { provinceBy.set(norm(code), code); provinceBy.set(norm(p.name), code); }
for (const [alias, code] of Object.entries({ jowzjan: "AF-JOW", jawzjan: "AF-JOW", herat: "AF-HER", hirat: "AF-HER", nimroz: "AF-NIM", nimruz: "AF-NIM", sarepul: "AF-SAR", "sar e pol": "AF-SAR", "sar i pul": "AF-SAR", panjshir: "AF-PAN", "maidan wardak": "AF-WAR", wardak: "AF-WAR", urozgan: "AF-URU", uruzgan: "AF-URU", paktiya: "AF-PIA", paktia: "AF-PIA" })) if (geo.provinces[code]) provinceBy.set(alias, code);
const commodityBy = new Map();
for (const c of commodityData.commodities) { commodityBy.set(norm(c.id), c.id); commodityBy.set(norm(c.name), c.id); }

const companies = [...companyData.companies];
const companyBy = new Map(companies.map((c) => [norm(c.name), c.id]));
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
const stem = (s) => norm(s).replace(/\b(company|co|ltd|limited|llc|group|corporation|corp|inc|international|the)\b/g, "").replace(/\s+/g, " ").trim();

/* ---------- validate ---------- */
const rows = parseCsv(readFileSync(file, "utf8"));
const header = rows.shift()?.map((h) => h.trim().toLowerCase()) ?? [];
const errors = [], warnings = [];
const err = (line, msg) => errors.push(`row ${line}: ${msg}`);
const warn = (line, msg) => warnings.push(`row ${line}: ${msg}`);
for (const c of REQUIRED) if (!header.includes(c)) errors.push(`header: required column "${c}" is missing`);
for (const h of header) if (!COLUMNS.includes(h)) warnings.push(`header: unknown column "${h}" is ignored`);

const ids = new Map(), keys = new Map(), out = [], newCompanies = [];
rows.forEach((cells, i) => {
  const line = i + 2;
  const r = Object.fromEntries(header.map((h, j) => [h, (cells[j] ?? "").trim()]));
  for (const c of REQUIRED) if (!r[c]) { if (c === "signature_date" && r.verification === "ministry-list") warn(line, "signature date is empty or not a valid date in the source list"); else err(line, `"${c}" is empty`); }
  if (r.sector && !SECTORS.includes(r.sector)) err(line, `sector "${r.sector}" must be Mining or Petroleum`);
  const commodities = list(r.commodities).map((k) => { const id = commodityBy.get(norm(k)); if (!id) err(line, `unknown commodity "${k}" (add it to data/register/commodities.json first)`); return id; }).filter(Boolean);
  const provinces = list(r.provinces).map((p) => { const code = provinceBy.get(norm(p)); if (!code) err(line, `invalid province "${p}"`); return code; }).filter(Boolean);
  if (!provinces.length) warn(line, "no province stated; the contract will appear as \"Province not stated\"");
  for (const d of ["signature_date", "effective_date", "expiry_date", "status_checked", "source_published", "source_checked"]) if (r[d] && !isDate(r[d])) err(line, `${d} "${r[d]}" is not a valid YYYY-MM-DD date`);
  if (r.signature_date && isDate(r.signature_date) && r.signature_date > new Date().toISOString().slice(0, 10)) warn(line, "signature date is in the future");
  const nums = {}; for (const n of ["term_years", "area_km2", "investment_amount"]) { nums[n] = num(r[n] ?? ""); if (Number.isNaN(nums[n]) || (nums[n] != null && nums[n] < 0)) err(line, `${n} "${r[n]}" is not a valid number (no units or currency symbols)`); }
  if (nums.investment_amount != null && !/^[A-Z]{3}$/.test(r.investment_currency ?? "")) err(line, "investment_amount needs a three-letter investment_currency, e.g. USD or AFN");
  if (nums.investment_amount != null && !BASIS.includes(r.investment_basis ?? "")) err(line, `investment_basis must be one of: ${BASIS.join(", ")}`);
  if (r.status && !STATUSES.includes(r.status)) warn(line, `status "${r.status}" is not one of ${STATUSES.join(", ")}`);
  if (r.verification && !VERIFICATION.includes(r.verification)) err(line, `verification must be one of: ${VERIFICATION.join(", ")}`);
  const urls = list(r.source_urls);
  for (const u of urls) if (!/^https?:\/\/\S+$/.test(u)) err(line, `source URL "${u}" is not a valid http(s) address`);
  const publication = r.publication || "published";
  if (!["published", "draft"].includes(publication)) err(line, `publication must be published or draft`);
  if (publication === "published" && r.verification !== "under-review" && !urls.length && !r.source_title) err(line, "a published record needs a source URL, or a source title for an official document that is not online");
  if (r.verification === "verified" && !urls.length) err(line, "a verified record needs its source document");

  const id = r.id || `${r.signature_date || "undated"}-${slug(r.contract_name || "contract")}`;
  if (!/^[a-z0-9-]+$/.test(id)) err(line, `id "${id}" may contain only lower-case letters, digits and hyphens`);
  if (ids.has(id)) err(line, `id "${id}" duplicates row ${ids.get(id)}`); else ids.set(id, line);
  const key = `${norm(r.contract_name || "")}|${r.signature_date}`;
  if (keys.has(key)) warn(line, `same name and signature date as row ${keys.get(key)}: possible duplicate`); else keys.set(key, line);

  const contractors = list(r.contractors).map((name) => {
    const hit = companyBy.get(norm(name)); if (hit) return hit;
    const similar = companies.filter((c) => { const a = stem(c.name), b = stem(name); return a && b && (a === b || lev(a, b) <= Math.max(2, Math.floor(Math.min(a.length, b.length) / 6))); });
    if (similar.length) warn(line, `contractor "${name}" is similar to existing ${similar.map((c) => `"${c.name}"`).join(", ")}: use the existing name if it is the same company`);
    const cid = slug(name); companies.push({ id: cid, name, country: null, parent: null }); companyBy.set(norm(name), cid); newCompanies.push(name); return cid;
  });
  const operator = r.operator ? (companyBy.get(norm(r.operator)) ?? (warn(line, `operator "${r.operator}" is not a listed contractor or company`), slug(r.operator))) : null;

  out.push({
    id, ref: r.reference || null, name: r.contract_name, alt_names: list(r.alt_names), sector: r.sector, type: r.contract_type, commodities, provinces,
    province_note: list(r.provinces).join(", "), districts: list(r.districts), basin: r.basin || null, block: r.block || null, contractors, operator,
    parties_as_published: list(r.contractors).join("; "), awarding_authority: "Ministry of Mines and Petroleum", award_method: null,
    dates: { signature: r.signature_date, signature_basis: "", effective: r.effective_date || null, expiry: r.expiry_date || null },
    term_years: nums.term_years, exploration_period: r.exploration_period || null, status: r.status || null, status_verified: r.status_checked || null,
    area_km2: nums.area_km2, area_note: null,
    investment: nums.investment_amount != null ? { amount: nums.investment_amount, currency: r.investment_currency, basis: r.investment_basis } : null,
    investment_note: null, value_as_published: null, royalty: r.royalty || null, technical: null, employment: null, social_commitment: null,
    history: r.signature_date ? [{ date: r.signature_date, event: "Contract signed" }] : [],
    sources: urls.map((url, k) => k ? { url, checked: r.source_checked || null } : ({ url, title: r.source_title || null, issuer: r.source_issuer || null, reference: r.source_reference || null, published: r.source_published || null, page: r.source_page || null, checked: r.source_checked || null })),
    verification: { status: r.verification, checked: r.source_checked || new Date().toISOString().slice(0, 10) }, publication,
    related: { deposits: [], blocks: [], fields: [] },
  });
});

/* ---------- report ---------- */
const s = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
console.log(`Contract register import check: ${file}`);
console.log(`${s(out.length, "row")} read; ${out.filter((r) => r.sector === "Mining").length} mining, ${out.filter((r) => r.sector === "Petroleum").length} petroleum; ${out.filter((r) => r.publication === "draft" || r.verification.status === "under-review").length} held back (draft or under review).`);
console.log(`${new Set(out.flatMap((r) => r.commodities)).size} commodities, ${out.reduce((n, r) => n + r.provinces.length, 0)} province associations across ${new Set(out.flatMap((r) => r.provinces)).size} provinces.`);
if (newCompanies.length) console.log(`New companies to add to data/register/companies.json: ${[...new Set(newCompanies)].join("; ")}`);
console.log(`\n${s(errors.length, "error")}`); errors.forEach((e) => console.log("  ✗ " + e));
console.log(`${s(warnings.length, "warning")}`); warnings.forEach((w) => console.log("  ! " + w));

/* A row whose id already exists keeps the detail the sheet does not carry (notes, history, technical and social terms, source titles).
   Sheet values replace stored values; empty sheet cells never erase them. Records missing from the sheet are reported and dropped. */
const existing = new Map(read("data/register/contracts.json").records.map((r) => [r.id, r]));
const empty = (v) => v == null || v === "" || (Array.isArray(v) && !v.length);
function merge(old, cur) {
  if (!old) return cur;
  const m = { ...old };
  for (const [k, v] of Object.entries(cur)) {
    if (k === "dates") m.dates = { ...old.dates, ...Object.fromEntries(Object.entries(v).filter(([, x]) => !empty(x))) };
    else if (k === "history" || k === "province_note" || k === "parties_as_published" || k === "awarding_authority") continue;
    else if (k === "sources") m.sources = v.map((src) => ({ ...(old.sources.find((o) => o.url === src.url) ?? {}), ...Object.fromEntries(Object.entries(src).filter(([, x]) => !empty(x))) }));
    else if (!empty(v)) m[k] = v;
  }
  return m;
}
const merged = out.map((r) => merge(existing.get(r.id), r));
const dropped = [...existing.keys()].filter((id) => !ids.has(id));
if (dropped.length) console.log(`\n${s(dropped.length, "stored record")} not in the sheet will be removed on --apply: ${dropped.join(", ")}`);

if (outIdx > -1 && args[outIdx + 1]) { writeFileSync(args[outIdx + 1], JSON.stringify({ updated: new Date().toISOString().slice(0, 10), records: merged }, null, 2)); console.log(`\nConverted records written to ${args[outIdx + 1]} for review.`); }
if (apply) {
  if (errors.length) { console.log("\nNot applied: fix the errors first."); process.exit(1); }
  writeFileSync(join(root, "data/register/contracts.json"), JSON.stringify({ updated: new Date().toISOString().slice(0, 10), records: merged }, null, 2) + "\n");
  writeFileSync(join(root, "data/register/companies.json"), JSON.stringify({ companies }, null, 2) + "\n");
  console.log("\nApplied to data/register/contracts.json and companies.json. Review the diff before committing.");
}
process.exit(errors.length ? 1 : 0);
