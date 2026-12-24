import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { memo, useEffect, useRef } from "react";
import { company, insights, meta } from "../../lib/site";
import type { RegisterSearch } from "../../lib/register";
import { REGISTER_PATH, VERIFICATION, contracts, formatDate, isSample, registerUpdated, validateRegisterSearch } from "../../lib/register";
import { mountRegister } from "../../components/register/engine";
import { engineData } from "../../components/register/engineData";
import { registerMarkup } from "../../components/register/markup";
import { DISCLAIMER } from "../../components/register/exports";

const TITLE = "Afghanistan Mining and Petroleum Contracts | Zarvan Consultancy";
const DESCRIPTION = "Explore Afghanistan’s publicly disclosed mining and petroleum contracts through an interactive map, commodity statistics, provincial distribution and searchable contract register.";

export const Route = createFileRoute("/industry-intelligence/mining-petroleum-contracts")({
  validateSearch: (raw: Record<string, unknown>): RegisterSearch => validateRegisterSearch(raw),
  head: () => ({
    meta: [
      ...meta(TITLE, DESCRIPTION),
      ...(isSample ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    scripts: isSample ? [] : [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org", "@type": "Dataset", name: "Afghanistan Mining and Petroleum Contract Register", description: DESCRIPTION,
        creator: { "@type": "Organization", name: company.name }, dateModified: registerUpdated, spatialCoverage: "Afghanistan", isAccessibleForFree: true,
      }),
    }],
  }),
  component: RegisterPage,
});

/**
 * Sections 1 to 7 (overview, map, contracts by year, commodities, matrix, petroleum, register) and the contract profile
 * are rendered by ./components/register/engine.js into a container React never re-renders. State is kept in the query
 * string, written through the router's history so Back and Forward work. Sections 8 to 10 are ordinary React.
 */
function RegisterPage() {
  const related = insights.filter((a) => contracts.some((c) => (a as { contract_id?: string }).contract_id === c.id));
  return (
    <div className="rgx" data-sample={isSample || undefined}>
      <RegisterEngine />

      <section className="band" id="method" style={{ background: "var(--paper)" }}>
        <div className="wrap">
          <h2>Sources and methodology</h2>
          <div className="cols">
            <div><h3>Scope</h3><p>Mining and upstream petroleum contracts in Afghanistan that have been publicly announced or published, including service and processing contracts awarded by the Ministry of Mines and Petroleum.</p></div>
            <div><h3>Sources</h3><p>Official announcements of the Ministry of Mines and Petroleum and government outlets first, then reputable published reports. Every record lists its sources and the date each was last checked. Records drawn from the Ministry's list of mining contracts keep the row exactly as listed, in Dari, beside the English entry; English place names are Zarvan transliterations and Hijri dates are converted to the Gregorian calendar.</p></div>
            <div><h3>Verification</h3><p>{Object.entries(VERIFICATION).filter(([k]) => k !== "sample" && k !== "under-review").map(([k, v]) => <span key={k}><b>{v.label}.</b> {v.text} </span>)}Records under review are not published.</p></div>
            <div><h3>Counting</h3><p>One record per contract. A contract covering several provinces or commodities counts once nationally and once in each province or commodity, so those totals can exceed the number of contracts. Years are years of signature, which can differ from the award date.</p></div>
            <div><h3>Amendments</h3><p>Amendments, extensions, assignments and terminations are recorded in the history of the original contract, not as new contracts.</p></div>
            <div><h3>Limitations and corrections</h3><p>Many contracts are announced without area, coordinates or fiscal terms. Missing items are marked “Not publicly disclosed”, never zero. To report an error or a missing contract, <Link to="/contact" search={{ about: "Correction to the contract register" }}>contact Zarvan</Link> with the source.</p></div>
          </div>
          <p className="disc">{DISCLAIMER}</p>
          <p className="fine" style={{ marginTop: 12 }}>Province boundaries: geoBoundaries ADM1 (public domain). Zarvan Consultancy is not an official authority and this register is not an official record.</p>
        </div>
      </section>

      {related.length ? (
        <section className="band" id="research">
          <div className="wrap">
            <h2>Related research and publications</h2>
            <ul className="res">{related.slice(0, 6).map((a) => <li key={a.slug}><Link to="/insights/$slug" params={{ slug: a.slug }}>{a.title}</Link></li>)}</ul>
          </div>
        </section>
      ) : null}

      <section className="band dark" id="enquiry">
        <div className="wrap cta">
          <div><h2>Require a detailed contract assessment?</h2><p className="lede">Zarvan Consultancy provides technical, commercial and contractual assessments for mining and petroleum projects in Afghanistan.</p></div>
          <div className="btns"><Link className="btn solid" to="/contact" search={{ about: "Contract assessment" }}>Discuss a Project</Link><Link className="btn" to="/contact">Contact Zarvan</Link></div>
        </div>
      </section>
    </div>
  );
}

const RegisterEngine = memo(function RegisterEngine() {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.innerHTML = registerMarkup({ updated: formatDate(registerUpdated), sample: isSample });
    return mountRegister(root, {
      ...engineData(), updated: registerUpdated, sample: isSample, disclaimer: DISCLAIMER,
      path: REGISTER_PATH, location: () => router.history.location, subscribe: (fn) => router.history.subscribe(fn),
      // Filter and drawer changes update the query string only, so the page keeps its scroll position.
      push: (url) => void router.navigate({ href: url, resetScroll: false }), replace: (url) => void router.navigate({ href: url, replace: true, resetScroll: false }),
      go: (href) => { void router.navigate({ href }); },
      enquiryHref: (r) => `/contact?about=${encodeURIComponent(`Contract assessment: ${r.ref ?? r.name}`)}`,
    });
  }, [router]);
  return <div ref={ref} />;
});
