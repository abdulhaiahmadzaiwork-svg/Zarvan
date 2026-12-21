import { useEffect, useMemo, useRef, useState } from "react";
import type { Contract } from "../../lib/register";
import { commodities, provinces } from "../../lib/register";

const INITIAL = 12;

/** Province by commodity counts. A multi-province contract appears in each province it covers. */
export function Matrix({ list, onPick, onExport, active }: {
  list: Contract[]; active: { province: string[]; commodity: string[] };
  onPick: (province: string, commodity: string | null) => void; onExport: (header: string[], rows: (string | number)[][], kind: "xlsx" | "csv") => void;
}) {
  const [all, setAll] = useState(false);
  const [sort, setSort] = useState<"total" | "name">("total");
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const cols = useMemo(() => commodities.filter((k) => list.some((c) => c.commodities.includes(k.id))), [list]);
  const grid = useMemo(() => {
    const m = new Map<string, Map<string, number>>();
    for (const c of list) for (const p of new Set(c.provinces)) for (const k of new Set(c.commodities)) {
      const row = m.get(p) ?? new Map(); row.set(k, (row.get(k) ?? 0) + 1); m.set(p, row);
    }
    return m;
  }, [list]);
  const provTotal = (p: string) => list.filter((c) => c.provinces.includes(p)).length;
  const colTotal = (k: string) => list.filter((c) => c.commodities.includes(k)).length;
  const unplaced = list.filter((c) => !c.provinces.length);
  const rows = [...provinces].sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : provTotal(b.code) - provTotal(a.code) || a.name.localeCompare(b.name));
  const visible = all || full ? rows : rows.slice(0, INITIAL);
  const max = Math.max(1, ...[...grid.values()].flatMap((r) => [...r.values()]));
  const links = list.reduce((n, c) => n + c.provinces.length, 0);

  useEffect(() => { const exit = () => { if (!document.fullscreenElement) setFull(false); }; document.addEventListener("fullscreenchange", exit); return () => document.removeEventListener("fullscreenchange", exit); }, []);
  const toggleFull = () => { const on = !full; if (on) box.current?.requestFullscreen?.().catch(() => undefined); else if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined); setFull(on); };
  const header = ["Province", ...cols.map((k) => k.name), "Contracts"];
  const exportRows = [...rows.map((p) => [p.name, ...cols.map((k) => grid.get(p.code)?.get(k.id) ?? 0), provTotal(p.code)]), ...(unplaced.length ? [["Province not stated", ...cols.map((k) => unplaced.filter((c) => c.commodities.includes(k.id)).length), unplaced.length]] : [])];

  return (
    <div ref={box} className={`rg-matrix${full ? " is-full" : ""}`}>
      <div className="rg-subhead">
        <p className="rg-fine">Number of contracts in each province by commodity. {links > list.length ? `${list.length} contracts have ${links} province associations, because some contracts cover more than one province; each counts once in every province it covers.` : ""} Select a cell to filter the register.</p>
        <div className="rg-actions">
          <label className="rg-inline"><span>Sort</span><select value={sort} onChange={(e) => setSort(e.target.value as "total" | "name")}><option value="total">Most contracts</option><option value="name">Province name</option></select></label>
          <button type="button" className="rg-btn" onClick={toggleFull}>{full ? "Exit full screen" : "Full screen"}</button>
          <button type="button" className="rg-btn" onClick={() => onExport(header, exportRows, "xlsx")}>Excel</button>
          <button type="button" className="rg-btn" onClick={() => onExport(header, exportRows, "csv")}>CSV</button>
        </div>
      </div>
      <div className="rg-mx-scroll" tabIndex={0} role="region" aria-label="Province by commodity table">
        <table className="rg-mx">
          <thead><tr><th scope="col" className="rg-mx-corner">Province</th>{cols.map((k) => <th key={k.id} scope="col"><span><i className="rg-sw" style={{ background: k.colour }} />{k.name}</span></th>)}<th scope="col" className="rg-mx-total"><span>Total</span></th></tr></thead>
          <tbody>
            {visible.map((p) => {
              const t = provTotal(p.code);
              return (
                <tr key={p.code} className={active.province.includes(p.code) ? "is-on" : undefined}>
                  <th scope="row"><button type="button" onClick={() => onPick(p.code, null)}>{p.name}</button></th>
                  {cols.map((k) => {
                    const n = grid.get(p.code)?.get(k.id) ?? 0;
                    return n ? (
                      <td key={k.id} style={{ background: `color-mix(in srgb, #B8935A ${8 + (n / max) * 50}%, #fff)` }}>
                        <button type="button" onClick={() => onPick(p.code, k.id)} aria-label={`${p.name}, ${k.name}: ${n}. Filter register`}>{n}</button>
                      </td>
                    ) : <td key={k.id} className="z" aria-label="0">0</td>;
                  })}
                  <td className="rg-mx-total">{t}</td>
                </tr>
              );
            })}
            {(all || full) && unplaced.length ? (
              <tr className="rg-mx-na"><th scope="row">Province not stated</th>{cols.map((k) => <td key={k.id}>{unplaced.filter((c) => c.commodities.includes(k.id)).length || "–"}</td>)}<td className="rg-mx-total">{unplaced.length}</td></tr>
            ) : null}
          </tbody>
          <tfoot><tr><th scope="row">Contracts</th>{cols.map((k) => <td key={k.id}>{colTotal(k.id)}</td>)}<td className="rg-mx-total">{list.length}</td></tr></tfoot>
        </table>
      </div>
      {!full ? <button type="button" className="rg-btn rg-more" aria-expanded={all} onClick={() => setAll(!all)}>{all ? `Show the ${INITIAL} leading provinces` : `Show all 34 provinces${unplaced.length ? " and contracts without a stated province" : ""}`}</button> : null}
      <p className="rg-fine">0 means no recorded contract. “Province not stated” lists contracts whose source names no province. The bottom row counts contracts, so it can be lower than the sum of a column when a contract covers several provinces.</p>
    </div>
  );
}
