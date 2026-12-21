import { useMemo, type ReactNode } from "react";
import type { Contract } from "../../lib/register";
import { NOT_DISCLOSED, VERIFICATION, awardYear, commodityColour, commodityName, companyName, contractors, formatArea, formatDate, formatMoney, provinceName, statusOf } from "../../lib/register";

export type Column = { id: string; label: string; get: (c: Contract) => string | number; render?: (c: Contract) => ReactNode; num?: boolean; optional?: boolean };

const commodityCell = (c: Contract) => (<span className="rg-com">{c.commodities.map((k) => <span key={k}><i className="rg-sw" style={{ background: commodityColour(k) }} />{commodityName(k)}</span>)}</span>);

export const COLUMNS: Column[] = [
  { id: "name", label: "Contract", get: (c) => c.name },
  { id: "commodity", label: "Commodity", get: (c) => c.commodities.map(commodityName).join(", "), render: commodityCell },
  { id: "contractor", label: "Contractor", get: (c) => contractors(c).join(", ") || NOT_DISCLOSED },
  { id: "province", label: "Province", get: (c) => c.provinces.map(provinceName).join(", ") || "Not stated" },
  { id: "type", label: "Contract type", get: (c) => c.type },
  { id: "status", label: "Status", get: statusOf },
  { id: "ref", label: "Reference", get: (c) => c.ref ?? NOT_DISCLOSED, optional: true },
  { id: "sector", label: "Sector", get: (c) => c.sector, optional: true },
  { id: "signed", label: "Signed", get: (c) => c.dates.signature, render: (c) => formatDate(c.dates.signature), optional: true },
  { id: "year", label: "Award year", get: awardYear, optional: true },
  { id: "area", label: "Area", get: (c) => c.area_km2 ?? -1, render: (c) => formatArea(c.area_km2), num: true, optional: true },
  { id: "investment", label: "Committed investment", get: (c) => (c.investment?.basis === "commitment" && c.investment.currency === "USD" ? c.investment.amount : -1), render: (c) => (c.investment?.basis === "commitment" ? formatMoney(c.investment) : NOT_DISCLOSED), num: true, optional: true },
  { id: "operator", label: "Operator", get: (c) => (c.operator ? companyName(c.operator) : NOT_DISCLOSED), optional: true },
  { id: "verification", label: "Verification", get: (c) => VERIFICATION[c.verification.status]?.label ?? c.verification.status, optional: true },
];
export const DEFAULT_COLUMNS = COLUMNS.filter((c) => !c.optional).map((c) => c.id);

export function RegisterTable({ list, sort, onSort, page, per, onPage, onPer, columns, onColumns, onOpen, numbering }: {
  list: Contract[]; sort: string; onSort: (s: string) => void; page: number; per: number; onPage: (p: number) => void; onPer: (n: number) => void;
  columns: string[]; onColumns: (c: string[]) => void; onOpen: (id: string) => void; numbering: Map<string, number>;
}) {
  const [key, dir] = sort.split(":") as [string, "asc" | "desc" | undefined];
  const col = COLUMNS.find((c) => c.id === key);
  const sorted = useMemo(() => {
    if (!col) return dir === "desc" ? [...list].reverse() : list;
    const out = [...list].sort((a, b) => { const x = col.get(a), y = col.get(b); return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)); });
    return dir === "desc" ? out.reverse() : out;
  }, [list, col, dir]);
  const pages = Math.max(1, Math.ceil(sorted.length / per));
  const p = Math.min(page, pages);
  const rows = sorted.slice((p - 1) * per, p * per);
  const shown = COLUMNS.filter((c) => columns.includes(c.id));
  const sortBy = (id: string) => onSort(key === id && dir !== "desc" ? `${id}:desc` : `${id}:asc`);
  const aria = (id: string) => (key === id ? (dir === "desc" ? "descending" : "ascending") : "none") as "ascending" | "descending" | "none";

  return (
    <>
      <div className="rg-table-tools">
        <details className="rg-colpick">
          <summary className="rg-btn">Columns</summary>
          <fieldset><legend className="sr-only">Visible columns</legend>
            {COLUMNS.map((c) => (
              <label key={c.id}><input type="checkbox" checked={columns.includes(c.id)} disabled={c.id === "name"} onChange={(e) => onColumns(e.target.checked ? COLUMNS.filter((x) => columns.includes(x.id) || x.id === c.id).map((x) => x.id) : columns.filter((x) => x !== c.id))} />{c.label}</label>
            ))}
            <button type="button" className="rg-link" onClick={() => onColumns(DEFAULT_COLUMNS)}>Default columns</button>
          </fieldset>
        </details>
        <label className="rg-inline"><span>Rows per page</span>
          <select value={per} onChange={(e) => onPer(Number(e.target.value))}>{[25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select>
        </label>
      </div>
      <div className="rg-reg-scroll" role="region" aria-label="Contract register" tabIndex={0}>
        <table className="rg-reg">
          <thead><tr>
            <th scope="col" className="n" aria-sort={aria("no")}><button type="button" onClick={() => sortBy("no")}>No.</button></th>
            {shown.map((c) => <th key={c.id} scope="col" className={c.num ? "n" : undefined} aria-sort={aria(c.id)}><button type="button" onClick={() => sortBy(c.id)}>{c.label}<span aria-hidden="true" className="rg-sorti">{key === c.id ? (dir === "desc" ? "↓" : "↑") : ""}</span></button></th>)}
            <th scope="col"><span className="sr-only">Details</span></th>
          </tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="n rg-no">{numbering.get(c.id)}</td>
                {shown.map((col) => <td key={col.id} className={col.num ? "n" : undefined} data-l={col.label}>{col.id === "name" ? <button type="button" className="rg-name" onClick={() => onOpen(c.id)}>{c.name}</button> : col.render ? col.render(c) : col.get(c)}</td>)}
                <td><button type="button" className="rg-link" onClick={() => onOpen(c.id)} aria-label={`View details: ${c.name}`}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav className="rg-pager" aria-label="Register pages">
        <span>{sorted.length ? `${(p - 1) * per + 1}–${Math.min(p * per, sorted.length)} of ${sorted.length}` : "0 contracts"}</span>
        <div>
          <button type="button" className="rg-btn" onClick={() => onPage(p - 1)} disabled={p <= 1}>Previous</button>
          <label className="rg-inline"><span className="sr-only">Page</span>
            <select value={p} onChange={(e) => onPage(Number(e.target.value))}>{Array.from({ length: pages }, (_, i) => <option key={i} value={i + 1}>Page {i + 1} of {pages}</option>)}</select>
          </label>
          <button type="button" className="rg-btn" onClick={() => onPage(p + 1)} disabled={p >= pages}>Next</button>
        </div>
      </nav>
    </>
  );
}
