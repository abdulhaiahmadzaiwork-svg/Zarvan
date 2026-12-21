import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { company, meta } from "../../lib/site";
import type { Family, MineralKey } from "../../lib/contracts";
import { FAMILIES, MINERALS, contracts, formatDate, money, shown, totals } from "../../lib/contracts";
import { CoreTray } from "../../components/contracts/CoreTray";
import { MineralGlyph } from "../../components/contracts/MineralGlyph";
import { ProvinceMap } from "../../components/contracts/ProvinceMap";

const DESCRIPTION = "Register of mining and petroleum contracts signed by Afghanistan's Ministry of Mines and Petroleum in 2026, with terms, sources and Zarvan notes.";

export const Route = createFileRoute("/contracts/")({
  head: () => ({ meta: meta(`Contracts register — ${company.name}`, DESCRIPTION) }),
  component: ContractsPage,
});

function ContractsPage() {
  const [family, setFamily] = useState<Family | "All">("All");
  const t = totals();
  const used = new Set(contracts.map((c) => c.mineral));
  const plate = (Object.keys(MINERALS) as MineralKey[]).filter((k) => used.has(k));
  const rows = contracts.filter((c) => family === "All" || MINERALS[c.mineral as MineralKey].family === family);
  return (
    <div className="ct-page">
      <section className="ct-hero">
        <div className="ct-wrap ct-hero-grid">
          <div>
            <p className="eyebrow">Contracts register</p>
            <h1 className="ct-h1">Afghanistan’s mineral and petroleum contracts, laid out like core</h1>
            <p className="ct-lede">Each contract signed by the Ministry of Mines and Petroleum is drawn as a length of drill core. The colour is the mineral, the length is the contract term. Select a piece to read its terms and sources.</p>
            <dl className="ct-figs">
              <div><dt>Contracts recorded</dt><dd>{t.count}</dd><small>{formatDate(t.first)} to {formatDate(t.last)}</small></div>
              <div><dt>Disclosed in US$</dt><dd>${Math.round(t.usd / 1e6)}m</dd><small>investment and contract prices as published</small></div>
              <div><dt>Provinces</dt><dd>{t.provinces}</dd><small>named in the sources</small></div>
            </dl>
          </div>
          <CoreTray items={contracts}/>
        </div>
      </section>

      <section className="ct-plate">
        <div className="ct-wrap">
          <div className="ct-split">
            <h2 className="ct-h2">A colour for every mineral, taken from the mineral itself</h2>
            <p>The palette is a specimen plate. Gold is native gold, iron is haematite red, talc is soapstone, coal is black with a glassy lustre. The same colours mark every chart, map and report on this site, so a reader learns them once.</p>
          </div>
          <ul className="ct-chips">
            {plate.map((k) => (
              <li key={k}><MineralGlyph mineral={k} className="ct-chip-glyph"/><b>{MINERALS[k].name}</b><span>{MINERALS[k].basis}</span><span className="ct-chip-fam">{MINERALS[k].family}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ct-band" id="register">
        <div className="ct-wrap">
          <h2 className="ct-h2">The register</h2>
          <div className="ct-filters" role="group" aria-label="Filter contracts by family">
            {(["All", ...FAMILIES] as const).map((f) => (
              <button key={f} type="button" aria-pressed={family === f} onClick={() => setFamily(f)}>{f}</button>
            ))}
          </div>
          <div className="ct-table-wrap">
            <table className="ct-table">
              <thead><tr><th scope="col">Signed</th><th scope="col">Mineral</th><th scope="col">Contract</th><th scope="col">Province</th><th scope="col">Contract holder</th><th scope="col">Value</th><th scope="col">Term</th><th scope="col">Royalty as published</th></tr></thead>
              <tbody>
                {rows.map((c) => {
                  const m = MINERALS[c.mineral as MineralKey];
                  return (
                    <tr key={c.id}>
                      <td data-l="Signed" className="n">{formatDate(c.signed)}</td>
                      <td data-l="Mineral"><span className="ct-dot" style={{ background: m.hex }}/>{m.name}</td>
                      <td data-l="Contract"><Link to="/contracts/$slug" params={{ slug: c.id }} className="ct-link">{c.title}</Link></td>
                      <td data-l="Province">{c.province}</td>
                      <td data-l="Holder">{c.counterparty}</td>
                      <td data-l="Value" className="n">{money(c)}{c.value_note && !/^Investment commitment\.?$/.test(c.value_note) && !/^Contract price/.test(c.value_note) ? <span className="ct-flag">See note</span> : null}</td>
                      <td data-l="Term" className="n">{c.term_years ? `${c.term_years} yr${c.term_years > 1 ? "s" : ""}` : "Not disclosed"}</td>
                      <td data-l="Royalty">{shown(c.royalty)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="ct-src">Sources: Ministry of Mines and Petroleum notices, Pajhwok Afghan News, Xinhua, Arab News, Amu TV and others, listed on each contract page. Compiled {formatDate("2026-12-21")}. Values are shown as published: investment commitments and service contract prices are not the same thing, and royalties use different units, so rows are not directly comparable.</p>
        </div>
      </section>

      <section className="ct-plate">
        <div className="ct-wrap ct-split ct-map-split">
          <div>
            <h2 className="ct-h2">Where the contracts are</h2>
            <p>Contracts in 2026 cluster in three places: talc in Nangarhar, hydrocarbons in the Amu Darya and Herat basins, and metals in the central highlands and the north. Select a dot to open the contract.</p>
          </div>
          <ProvinceMap items={contracts}/>
        </div>
      </section>
    </div>
  );
}
