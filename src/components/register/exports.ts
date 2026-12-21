import type { Contract, Filters } from "../../lib/register";
import { CSV_COLUMNS, FILTER_KEYS, VERIFICATION, filterLabel, isSample, registerUpdated, formatDate } from "../../lib/register";
import { xlsx, type Sheet } from "../../lib/xlsx";

export const DISCLAIMER = "Zarvan Consultancy compiles this register from publicly available information. The register may not reflect all contracts, amendments or subsequent changes in contractual status. Users should refer to the relevant official documents and competent authorities before making legal, commercial or investment decisions.";
export const METHOD_NOTE = "One row per contract. A contract covering several provinces or commodities is counted once in the national total and once in each province or commodity it covers, so provincial and commodity totals can exceed the number of contracts. Investment figures are commitments as published, in their original currency; they are not actual expenditure.";

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function describeFilters(f: Filters): string {
  const parts = FILTER_KEYS.filter((k) => f[k].length).map((k) => `${k}: ${f[k].map((v) => filterLabel(k, v)).join(", ")}`);
  if (f.q) parts.unshift(`search: "${f.q}"`);
  return parts.length ? parts.join("; ") : "None (complete register)";
}

function aboutSheet(title: string, f: Filters | null, rows: number): Sheet {
  return {
    name: "About", headerRows: [0], widths: [24, 110],
    rows: [
      ["Zarvan Consultancy", title],
      ["Generated", formatDate(today())],
      ["Data updated", formatDate(registerUpdated)],
      ["Records", rows],
      ["Applied filters", f ? describeFilters(f) : "Not applicable"],
      ["Sources", "Official announcements of the Ministry of Mines and Petroleum and reputable published reports. Each record lists its own sources."],
      ["Verification classes", Object.values(VERIFICATION).map((v) => `${v.label}: ${v.text}`).join(" | ")],
      ["Methodology", METHOD_NOTE],
      ["Disclaimer", DISCLAIMER],
      ...(isSample ? [["Sample data", "ILLUSTRATIVE SAMPLE DATA FOR DEVELOPMENT. NOT REAL CONTRACTS."] as (string | number)[]] : []),
    ],
  };
}

function save(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const stamp = () => today();
const prefix = () => (isSample ? "SAMPLE-" : "");

export function exportRegisterXlsx(list: Contract[], f: Filters | null) {
  const title = f ? "Afghanistan mining and petroleum contracts: filtered register" : "Afghanistan mining and petroleum contracts: complete register";
  save(`${prefix()}zarvan-contract-register-${f ? "filtered-" : ""}${stamp()}.xlsx`, xlsx([
    { name: "Register", headerRows: [0], widths: CSV_COLUMNS.map(([k]) => (k === "contract_name" ? 48 : k === "sources" ? 60 : 18)), rows: [CSV_COLUMNS.map(([k]) => k), ...list.map((c) => CSV_COLUMNS.map(([k, fn]) => { const v = fn(c); return ["term_years", "area_km2", "investment_amount"].includes(k) && v !== "" ? Number(v) : v; }))] },
    aboutSheet(title, f, list.length),
  ]));
}

export function exportRegisterCsv(list: Contract[], f: Filters | null) {
  const meta = [
    `# Zarvan Consultancy. Afghanistan mining and petroleum contract register${isSample ? " (ILLUSTRATIVE SAMPLE DATA, NOT REAL CONTRACTS)" : ""}`,
    `# Generated ${today()}; data updated ${registerUpdated}; filters: ${f ? describeFilters(f) : "none"}`,
    `# ${METHOD_NOTE}`, `# ${DISCLAIMER}`,
  ];
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const body = [CSV_COLUMNS.map((c) => c[0]).join(","), ...list.map((c) => CSV_COLUMNS.map(([, fn]) => cell(fn(c))).join(","))];
  save(`${prefix()}zarvan-contract-register-${stamp()}.csv`, new Blob(["\ufeff" + [...meta, ...body].join("\n")], { type: "text/csv;charset=utf-8" }));
}

export function exportTable(name: string, title: string, header: string[], rows: (string | number)[][], f: Filters | null, kind: "xlsx" | "csv") {
  if (kind === "xlsx") return save(`${prefix()}${name}-${stamp()}.xlsx`, xlsx([{ name: title.slice(0, 31), headerRows: [0], widths: header.map((_, i) => (i ? 14 : 26)), rows: [header, ...rows] }, aboutSheet(title, f, rows.length)]));
  const cell = (v: string | number) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  save(`${prefix()}${name}-${stamp()}.csv`, new Blob(["\ufeff" + [`# Zarvan Consultancy. ${title}${isSample ? " (ILLUSTRATIVE SAMPLE DATA)" : ""}`, `# Generated ${today()}; data updated ${registerUpdated}; filters: ${f ? describeFilters(f) : "none"}`, `# ${METHOD_NOTE}`, header.map(cell).join(","), ...rows.map((r) => r.map(cell).join(","))].join("\n")], { type: "text/csv;charset=utf-8" }));
}

/** Print views use the browser's print dialog, which also saves to PDF. */
export function printView(mode: "register" | "contract" | "summary") {
  document.documentElement.dataset['print'] = mode;
  const done = () => { delete document.documentElement.dataset['print']; window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  window.print();
  setTimeout(done, 1500);
}
