import type { Contract } from "../../lib/register";
import { NOT_DISCLOSED, commodityColour, commodityName, companyName, formatArea, formatDate, provinceName, statusOf } from "../../lib/register";

const nd = <span className="rg-missing">{NOT_DISCLOSED}</span>;

/** Upstream petroleum contracts (EPSCs). Commitments are shown only in the contract panel, firm and conditional kept apart. */
export function PetroleumTable({ list, onOpen, onExport }: { list: Contract[]; onOpen: (id: string) => void; onExport: (header: string[], rows: (string | number)[][], kind: "xlsx" | "csv") => void }) {
  const header = ["Reference", "Block", "Basin", "Hydrocarbon", "Provinces", "Area (km²)", "Contractor", "Operator", "Signature date", "Effective date", "Exploration period", "Status"];
  const rows = list.map((c) => [c.ref ?? "", c.block ?? "", c.basin ?? "", c.commodities.map(commodityName).join("; "), c.provinces.map(provinceName).join("; "), c.area_km2 ?? "", c.contractors.map(companyName).join("; "), c.operator ? companyName(c.operator) : "", c.dates.signature, c.dates.effective ?? "", c.exploration_period ?? "", c.status ?? ""]);
  if (!list.length) return <p className="rg-empty-line">No petroleum contracts match the current selection.</p>;
  return (
    <>
      <div className="rg-scroll" tabIndex={0} role="region" aria-label="Petroleum contracts table">
        <table className="rg-table rg-epsc">
          <thead><tr>{header.map((h) => <th key={h} scope="col">{h}</th>)}<th><span className="sr-only">Open</span></th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td className="mono">{c.ref ?? nd}</td>
                <th scope="row"><button type="button" className="rg-rowlink" onClick={() => onOpen(c.id)}>{c.block ?? c.name}</button></th>
                <td>{c.basin ?? nd}</td>
                <td>{c.commodities.map((k) => <span key={k} className="rg-chipline"><i className="rg-sw" style={{ background: commodityColour(k) }} />{commodityName(k)}</span>)}</td>
                <td>{c.provinces.length ? c.provinces.map(provinceName).join(", ") : <span className="rg-missing">Not stated</span>}</td>
                <td className="num">{c.area_km2 != null ? formatArea(c.area_km2).replace(" km²", "") : nd}</td>
                <td>{c.contractors.map(companyName).join(", ") || nd}</td>
                <td>{c.operator ? companyName(c.operator) : nd}</td>
                <td className="nowrap">{formatDate(c.dates.signature)}</td>
                <td className="nowrap">{c.dates.effective ? formatDate(c.dates.effective) : nd}</td>
                <td>{c.exploration_period ?? nd}</td>
                <td>{statusOf(c)}</td>
                <td><button type="button" className="rg-view" onClick={() => onOpen(c.id)} aria-label={`View ${c.name}`}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="rg-tools"><span className="rg-fine">Work commitments, fiscal terms and production-sharing terms appear in each contract profile, with firm and conditional commitments listed separately where published.</span>
        <button type="button" className="rg-btn" onClick={() => onExport(header, rows, "xlsx")}>Excel</button>
        <button type="button" className="rg-btn" onClick={() => onExport(header, rows, "csv")}>CSV</button>
      </div>
    </>
  );
}
