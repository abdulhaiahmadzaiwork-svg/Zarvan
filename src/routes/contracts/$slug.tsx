import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { company, meta } from "../../lib/site";
import type { MineralKey } from "../../lib/contracts";
import { MINERALS, findContract, formatDate, isMissing, money, reportFor, shown } from "../../lib/contracts";
import { MineralGlyph } from "../../components/contracts/MineralGlyph";
import { ProvinceMap } from "../../components/contracts/ProvinceMap";

export const Route = createFileRoute("/contracts/$slug")({
  loader: ({ params }) => {
    const contract = findContract(params.slug);
    if (!contract) throw notFound();
    return contract;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? meta(`${loaderData.title} — ${company.name}`, `${loaderData.commodity} contract, ${loaderData.province}, signed ${formatDate(loaderData.signed)}. Terms and sources.`)
      : [{ title: `Contracts register — ${company.name}` }],
  }),
  notFoundComponent: () => (<div className="p-20 text-center"><h1 className="font-display text-3xl">Contract not found</h1><Link to="/contracts" className="mt-4 inline-block text-primary">Back to the register</Link></div>),
  component: ContractSheet,
});

const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };

function ContractSheet() {
  const c = Route.useLoaderData();
  const m = MINERALS[c.mineral as MineralKey];
  const report = reportFor(c);
  const terms: [string, string][] = [
    ["Value", money(c)],
    ["Term", c.term_years ? `${c.term_years} years` : "Not disclosed"],
    ["Royalty", shown(c.royalty)],
    ["Area", c.area_km2 ? `${c.area_km2.toLocaleString("en-GB")} km²` : "Not disclosed"],
    ["Jobs", shown(c.jobs)],
    ["Social commitment", shown(c.social_commitment)],
  ];
  const notes = [c.value_note, c.area_note, isMissing(c.capacity) ? "" : c.capacity].filter((n) => n && !isMissing(n) && !/^Investment commitment\.?$/.test(n));
  return (
    <div className="ct-page">
      <article className="ct-wrap ct-sheet" style={{ marginTop: "2rem" }}>
        <div className={`ct-spec${m.light ? " is-light" : ""}`} style={{ "--c": m.hex } as CSSProperties}>
          <div><p>{m.family} · {m.name}</p><h1 className="ct-sheet-title">{c.title}</h1><p>{c.district_or_area}, {c.province}</p></div>
          <MineralGlyph mineral={c.mineral as MineralKey} className="ct-spec-glyph"/>
          <p>{formatDate(c.signed)} · {c.date_basis}</p>
        </div>
        <div className="ct-terms">
          <p className="ct-holder-label">Contract holder</p>
          <h2 className="ct-holder">{c.counterparty}</h2>
          <p className="ct-meta">{c.counterparty_origin} · {c.contract_type}</p>
          <dl>
            {terms.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd className={v === "Not disclosed" ? "is-missing" : undefined}>{v}</dd></div>))}
          </dl>
          {notes.length ? (<div className="ct-notes"><h3>Notes on the figures</h3>{notes.map((n) => <p key={n}>{n}</p>)}</div>) : null}
          <div className="ct-notes">
            <h3>Sources</h3>
            <p className="ct-status">{c.status === "verified" ? "Checked against two or more sources." : c.source_set === "ministry-notice-single-source" ? "Single source: Ministry notice." : "Reported. Not every figure is confirmed by a second source."}</p>
            <ul>{(c.sources as { url: string }[]).map((s) => (<li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="ct-link">{host(s.url)}</a></li>))}</ul>
          </div>
          {report ? (<p className="ct-report"><Link to="/insights/$slug" params={{ slug: report.slug }} className="ct-link">Read Zarvan’s report on this contract</Link></p>) : null}
        </div>
      </article>
      {c.province_codes.length ? (<section className="ct-wrap ct-sheet-map"><ProvinceMap items={[c]} highlight={c.id} single/></section>) : null}
    </div>
  );
}
