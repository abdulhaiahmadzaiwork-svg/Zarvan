import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type ReactNode } from "react";
import type { Contract } from "../../lib/register";
import { NOT_DISCLOSED, VERIFICATION, commodityColour, commodityName, companyById, companyName, contracts, formatArea, formatDate, formatMoney, groupById, groupsOf, isSample, provinceName, provinceByCode, reportFor } from "../../lib/register";
import { printView } from "./exports";

const UNAVAILABLE = "Information unavailable";
const val = (v: ReactNode | null | undefined, missing = NOT_DISCLOSED) => (v === null || v === undefined || v === "" ? <span className="rg-missing">{missing}</span> : v);

function Section({ id, title, rows, children }: { id: string; title: string; rows?: [string, ReactNode][]; children?: ReactNode }) {
  return (
    <section className="rg-psec" aria-labelledby={`ps-${id}`}>
      <h3 id={`ps-${id}`}><span>{id}</span>{title}</h3>
      {rows ? <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : null}
      {children}
    </section>
  );
}

function MiniMap({ codes }: { codes: string[] }) {
  const ps = codes.map((c) => provinceByCode.get(c)).filter(Boolean);
  if (!ps.length) return null;
  return (
    <svg viewBox="0 0 1000 780" className="rg-minimap" role="img" aria-label={`Province${ps.length > 1 ? "s" : ""}: ${ps.map((p) => p!.name).join(", ")}`}>
      {[...provinceByCode.values()].map((p) => <path key={p.code} d={p.d} fillRule="evenodd" className={codes.includes(p.code) ? "on" : undefined} />)}
    </svg>
  );
}

export function ContractPanel({ contract: c, onClose }: { contract: Contract; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const report = reportFor(c);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    document.documentElement.classList.add("rg-lock");
    return () => { window.removeEventListener("keydown", esc); document.documentElement.classList.remove("rg-lock"); prev?.focus?.(); };
  }, [c.id, onClose]);
  const pet = c.sector === "Petroleum";
  const inv = c.investment;
  const related = contracts.filter((o) => o.id !== c.id && (o.contractors.some((x) => c.contractors.includes(x)) || (o.block && o.block === c.block))).slice(0, 6);
  const v = VERIFICATION[c.verification.status];
  const enquiry = `Contract: ${c.name}${c.ref ? ` (${c.ref})` : ""}`;

  return (
    <div className="rg-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="rg-panel" role="dialog" aria-modal="true" aria-labelledby="rg-ptitle">
        <div className="rg-phead">
          <button ref={closeBtn} type="button" className="rg-back" onClick={onClose}>← Back to register</button>
          <div className="rg-pactions">
            <button type="button" className="rg-btn" onClick={() => printView("contract")}>Print or save as PDF</button>
            <button type="button" className="rg-btn" onClick={() => { navigator.clipboard?.writeText(window.location.href).catch(() => undefined); }}>Copy link</button>
          </div>
          {isSample ? <p className="rg-sample-inline">Sample record. Illustrative only, not a real contract.</p> : null}
          <p className="rg-pkicker">{c.sector} · {c.commodities.map((k) => <span key={k}><i className="rg-sw" style={{ background: commodityColour(k) }} />{commodityName(k)} </span>)}</p>
          <h2 id="rg-ptitle">{c.name}</h2>
          <p className="rg-pmeta">{c.ref ?? "No published reference"} · <span title={v?.text}>{v?.label ?? c.verification.status}</span>{c.verification.checked ? ` · checked ${formatDate(c.verification.checked)}` : ""}</p>
        </div>
        <div className="rg-pbody">
          <Section id="A" title="General information" rows={[
            ["Contract classification", c.type], ["Commodity group", groupsOf(c).map((g) => groupById.get(g)?.name).join(", ")], ["Sector", c.sector],
            ["Awarding authority", val(c.awarding_authority)], ["Award method", val(c.award_method)],
            ["Signature date", <>{formatDate(c.dates.signature)}{c.dates.signature_basis ? <small> {c.dates.signature_basis}</small> : null}</>],
            ["Effective date", val(c.dates.effective && formatDate(c.dates.effective))], ["Expiry date", val(c.dates.expiry && formatDate(c.dates.expiry))],
            ["Term", val(c.term_years ? `${c.term_years} years` : null)], ...(pet ? [["Exploration period", val(c.exploration_period)] as [string, ReactNode]] : []),
            ["Current status", val(c.status, "Not recorded")], ["Status verified", val(c.status_verified && formatDate(c.status_verified), "Not recorded")],
          ]} />
          <Section id="B" title="Contractor information" rows={[
            ["Contractor", val(c.contractors.map(companyName).join(", "))], ["Operator", val(c.operator && companyName(c.operator))],
            ["Country of incorporation", val(c.contractors.map((id) => companyById.get(id)?.country).filter(Boolean).join(", ") || null)],
            ["Parent company", val(c.contractors.map((id) => companyById.get(id)?.parent).filter(Boolean).join(", ") || null)],
            ["Parties as published", val(c.parties_as_published)], ["Participating interests", val(null)],
          ]} />
          <Section id="C" title="Geographical information" rows={[
            ["Province", val(c.provinces.map(provinceName).join(", ") || null, "Not stated in the source")], ["District and locality", val(c.districts.join("; ") || null)],
            ...(pet ? [["Basin", val(c.basin)] as [string, ReactNode], ["Block", val(c.block)] as [string, ReactNode]] : []),
            ["Contract area", <>{formatArea(c.area_km2)}{c.area_note ? <small> {c.area_note}</small> : null}</>],
            ["Coordinates and boundary", <span className="rg-missing">Not published in the register</span>],
          ]}><MiniMap codes={c.provinces} /><p className="rg-fine">Shaded: province named in the source. The map does not show the contract area.</p></Section>
          <Section id="D" title="Commercial and fiscal terms" rows={[
            ["Committed investment", inv?.basis === "commitment" ? formatMoney(inv) : <span className="rg-missing">{NOT_DISCLOSED}</span>],
            ...(inv?.basis === "contract price" ? [["Contract price", formatMoney(inv)] as [string, ReactNode]] : []),
            ["Value as published", val(c.value_as_published)], ["Royalty", val(c.royalty)],
            ["Fees, guarantees and fiscal arrangements", val(null)], ...(pet ? [["Production sharing terms", val(null)] as [string, ReactNode]] : []),
          ]}>{c.investment_note ? <p className="rg-note">{c.investment_note}</p> : null}</Section>
          <Section id="E" title="Technical commitments" rows={pet
            ? [["Minimum exploration programme", val(null)], ["Seismic, drilling and appraisal", val(null)], ["Other published commitments", val(c.technical)]]
            : [["Mining and processing", val(c.technical)], ["Processing capacity and production", val(null)]]} />
          <Section id="F" title="Social and environmental obligations" rows={[
            ["Employment", val(c.employment)], ["Community development", val(c.social_commitment)], ["Training and local content", val(null)],
            ["Environmental, rehabilitation and closure", val(null)],
          ]} />
          <Section id="G" title="Contract history">
            {c.history.length ? <ol className="rg-hist">{c.history.map((h, i) => <li key={i}><b>{formatDate(h.date)}</b> {h.event}</li>)}</ol> : <p className="rg-missing">{UNAVAILABLE}</p>}
            <p className="rg-fine">Amendments, extensions and assignments are recorded here against the original contract when published.</p>
          </Section>
          <Section id="H" title="Source documents">
            {c.sources.length ? (
              <ol className="rg-srcs">{c.sources.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title ?? s.issuer ?? s.url}</a>
                  <small>{[s.issuer && s.title ? s.issuer : null, s.reference, s.published ? `published ${formatDate(s.published)}` : null, s.page, s.checked ? `checked ${formatDate(s.checked)}` : null].filter(Boolean).join(" · ")}</small></li>
              ))}</ol>
            ) : <p className="rg-missing">{isSample ? "Sample record: no sources." : UNAVAILABLE}</p>}
            <p className="rg-fine">{v?.text}</p>
          </Section>
          <Section id="I" title="Related information">
            <ul className="rg-rel">
              {report ? <li><Link to="/insights/$slug" params={{ slug: report.slug }}>Zarvan report: {report.title}</Link></li> : null}
              {related.map((o) => <li key={o.id}><Link to="." search={(s: Record<string, unknown>) => ({ ...s, contract: o.id })}>{o.name}</Link></li>)}
              {!report && !related.length ? <li className="rg-missing">No related records yet. Deposit, block and field profiles will link here when those pages are published.</li> : null}
            </ul>
          </Section>
          <div className="rg-penq">
            <p>Need a detailed assessment of this contract?</p>
            <Link to="/contact" search={{ about: enquiry }} className="rg-btn rg-btn-dark">Enquire about this contract</Link>
            <Link to="/contact" search={{ about: `Correction: ${enquiry}` }} className="rg-link">Report an error</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
