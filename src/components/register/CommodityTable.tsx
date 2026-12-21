import { useMemo, useState } from "react";
import type { Contract } from "../../lib/register";
import { commodities, countBy, groups } from "../../lib/register";

type Sort = "count" | "name" | "share";

/** Contracts by commodity, grouped. Shares use the number of contracts in the current selection as denominator. */
export function CommodityTable({ list, selected, onToggle, onExport }: {
  list: Contract[]; selected: string[]; onToggle: (id: string) => void; onExport: (rows: (string | number)[][], kind: "xlsx" | "csv") => void;
}) {
  const [sort, setSort] = useState<Sort>("count");
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const byCommodity = useMemo(() => countBy(list, (c) => c.commodities), [list]);
  const total = list.length;
  const max = Math.max(1, ...byCommodity.values());
  const multi = list.some((c) => c.commodities.length > 1);
  const pct = (n: number) => (total ? ((n / total) * 100).toFixed(1) : "0.0");
  const rows = groups.map((g) => {
    const items = commodities.filter((k) => k.group === g.id && byCommodity.get(k.id))
      .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : (byCommodity.get(b.id)! - byCommodity.get(a.id)!) || a.name.localeCompare(b.name));
    const sub = list.filter((c) => c.commodities.some((k) => items.some((i) => i.id === k))).length;
    return { g, items, sub };
  }).filter((r) => r.items.length);
  const exportRows = rows.flatMap(({ g, items, sub }) => [[g.name, "", sub, pct(sub)], ...items.map((k) => ["", k.name, byCommodity.get(k.id)!, pct(byCommodity.get(k.id)!)])]);

  return (
    <div className="rg-ctable">
      <div className="rg-subhead">
        <h3>Contracts by commodity</h3>
        <label className="rg-inline"><span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="count">Number of contracts</option><option value="share">Percentage share</option><option value="name">Alphabetical</option>
          </select>
        </label>
      </div>
      <table className="rg-ct">
        <thead><tr><th scope="col">Commodity</th><th scope="col" className="n">Contracts</th><th scope="col" className="n">Share %</th><th scope="col"><span className="sr-only">Proportion</span></th></tr></thead>
        {rows.map(({ g, items, sub }) => {
          const open = !closed.has(g.id);
          return (
            <tbody key={g.id}>
              <tr className="rg-grp">
                <th scope="rowgroup" colSpan={1}>
                  <button type="button" aria-expanded={open} onClick={() => setClosed((s) => { const n = new Set(s); n.has(g.id) ? n.delete(g.id) : n.add(g.id); return n; })}>
                    <span aria-hidden="true" className="rg-caret">{open ? "▾" : "▸"}</span>{g.name}
                  </button>
                </th>
                <td className="n">{sub}</td><td className="n">{pct(sub)}</td><td />
              </tr>
              {open ? items.map((k) => {
                const n = byCommodity.get(k.id)!, on = selected.includes(k.id);
                return (
                  <tr key={k.id} className={on ? "is-on" : undefined}>
                    <td><button type="button" className="rg-cbtn" aria-pressed={on} onClick={() => onToggle(k.id)}><i className="rg-sw" style={{ background: k.colour }} />{k.name}</button></td>
                    <td className="n">{n}</td><td className="n">{pct(n)}</td>
                    <td className="rg-barcell"><i style={{ width: `${(n / max) * 100}%`, background: k.colour }} /></td>
                  </tr>
                );
              }) : null}
            </tbody>
          );
        })}
        <tfoot><tr><th scope="row">Contracts in selection</th><td className="n">{total}</td><td className="n">100</td><td /></tr></tfoot>
      </table>
      <p className="rg-fine">Shares are of the {total} contracts in the current selection.{multi ? " A contract covering more than one commodity counts under each, so commodity figures can add up to more than the total." : ""}</p>
      <p className="rg-dl">Download table: <button type="button" className="rg-link" onClick={() => onExport(exportRows, "xlsx")}>Excel</button> · <button type="button" className="rg-link" onClick={() => onExport(exportRows, "csv")}>CSV</button></p>
    </div>
  );
}
