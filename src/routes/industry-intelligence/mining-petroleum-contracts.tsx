import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { company, insights, meta } from "../../lib/site";
import type { Contract, FilterKey, Filters, RegisterSearch } from "../../lib/register";
import {
  FILTER_KEYS, REGISTER_PATH, VERIFICATION, activeCount, commodities, commodityColour, companyName, contracts, emptyFilters, filterContracts,
  filterLabel, filtersFromSearch, findContract, formatDate, groups, isSample, overview, provinceName, provinces, registerUpdated,
  searchFromFilters, statusOf, validateRegisterSearch, awardYear, countBy, formatArea,
} from "../../lib/register";
import { RegisterMap, type MapView } from "../../components/register/RegisterMap";
import { CommodityTable } from "../../components/register/CommodityTable";
import { Matrix } from "../../components/register/Matrix";
import { PetroleumTable } from "../../components/register/PetroleumTable";
import { RegisterTable, DEFAULT_COLUMNS } from "../../components/register/RegisterTable";
import { ContractPanel } from "../../components/register/ContractPanel";
import { DISCLAIMER, METHOD_NOTE, exportRegisterCsv, exportRegisterXlsx, exportTable, printView } from "../../components/register/exports";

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

const SECTIONS = [["overview", "Overview"], ["map", "Map"], ["commodities", "Commodities"], ["provinces", "Provinces"], ["petroleum", "Petroleum EPSCs"], ["register", "Register"], ["methodology", "Methodology"]] as const;
type Patch = { [K in keyof RegisterSearch]?: RegisterSearch[K] | undefined };
const uniq = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b));

function RegisterPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: REGISTER_PATH });
  const f = useMemo(() => filtersFromSearch(search), [search]);
  const list = useMemo(() => filterContracts(f), [f]);
  const numbering = useMemo(() => new Map(contracts.map((c, i) => [c.id, i + 1])), []);
  const [columns, setColumns] = useState<string[]>(DEFAULT_COLUMNS);
  const [query, setQuery] = useState(f.q);
  const open = search.contract ? findContract(search.contract) : undefined;

  const go = useCallback((patch: Patch, replace = false) => {
    navigate({ search: (s: RegisterSearch) => { const n = { ...s, ...patch } as Patch; for (const k of Object.keys(n) as (keyof RegisterSearch)[]) if (n[k] === undefined || n[k] === "") delete n[k]; return n as RegisterSearch; }, replace, resetScroll: false });
  }, [navigate]);
  const setFilters = useCallback((nf: Filters, replace = false) => {
    const s = searchFromFilters(nf);
    const patch: Patch = { q: s.q, page: undefined };
    for (const k of FILTER_KEYS) patch[k] = s[k];
    go(patch, replace);
  }, [go]);
  const toggle = (k: FilterKey, v: string) => { const n = { ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }; setFilters(n); };
  const only = (k: FilterKey, v: string[]) => setFilters({ ...f, [k]: v });

  useEffect(() => { setQuery(f.q); }, [f.q]);
  useEffect(() => { if (query === f.q) return; const t = setTimeout(() => setFilters({ ...f, q: query.trim() }, true), 250); return () => clearTimeout(t); }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  const o = useMemo(() => overview(list), [list]);
  const all = useMemo(() => overview(contracts), []);
  const province = f.province.length === 1 ? f.province[0]! : null;
  const singleCommodity = f.commodity.length === 1 ? f.commodity[0]! : null;
  const view = (search.view as MapView | undefined) ?? "all";
  const statuses = uniq(contracts.map(statusOf));
  const petroleum = list.filter((c) => c.sector === "Petroleum");
  const related = insights.filter((a) => contracts.some((c) => (a as { contract_id?: string }).contract_id === c.id));
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const show = (k: FilterKey, v: string[]) => { only(k, v); setTimeout(() => jump("register"), 50); };

  return (
    <div className="rg" data-sample={isSample || undefined}>
      {isSample ? <div className="rg-samplebar" role="note"><b>Development preview with sample data.</b> The 190 records below are illustrative and are not real contracts, companies or figures. Published records replace them before release. <a href="?dataset=recorded" onClick={(e) => { e.preventDefault(); const u = new URL(window.location.href); u.searchParams.set("dataset", "recorded"); window.location.assign(u.toString()); }}>View the recorded contracts instead</a></div> : null}

      <div className="rg-intro">
        <p className="rg-eyebrow">Industry Intelligence</p>
        <h1>Afghanistan Mining and Petroleum Contract Register</h1>
        <p className="rg-lede">A structured register of publicly disclosed mining and petroleum contracts in Afghanistan, compiled by Zarvan Consultancy from official announcements and published sources. Each record shows the commodity, provinces, contracting parties and the sources it rests on, and can be filtered, compared and downloaded.</p>
        <dl className="rg-facts">
          <div><dt>Last updated</dt><dd>{formatDate(registerUpdated)}</dd></div>
          <div><dt>Contracts recorded</dt><dd>{all.total}</dd></div>
          <div><dt>Method</dt><dd><a href="#methodology" onClick={(e) => { e.preventDefault(); jump("methodology"); }}>Sources and methodology</a></dd></div>
          <div className="rg-facts-dl"><button type="button" className="rg-btn rg-btn-dark" onClick={() => exportRegisterXlsx(contracts, null)}>Download the register (Excel)</button></div>
        </dl>
      </div>

      <nav className="rg-secnav" aria-label="Page sections">
        <ul>{SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={(e) => { e.preventDefault(); jump(id); }}>{label}</a></li>)}</ul>
        {activeCount(f) ? <span className="rg-secnav-f">{list.length} of {all.total} shown · <button type="button" onClick={() => setFilters(emptyFilters())}>Clear filters</button></span> : null}
      </nav>

      <section id="overview" className="rg-sec" aria-labelledby="h-overview">
        <h2 id="h-overview">National overview</h2>
        <p className="rg-sub">{activeCount(f) ? `Figures for the current selection: ${list.length} of ${all.total} contracts.` : "Figures for the complete register. Select any figure to filter the page."}</p>
        <div className="rg-kpis">
          <Kpi label="Contracts" value={o.total} onClick={() => setFilters(emptyFilters())} note="unique contracts" />
          <Kpi label="Mining" value={o.mining} active={f.sector.includes("Mining")} onClick={() => show("sector", ["Mining"])} />
          <Kpi label="Petroleum" value={o.petroleum} active={f.sector.includes("Petroleum")} onClick={() => show("sector", ["Petroleum"])} />
          <Kpi label="Commodities" value={o.commodities} onClick={() => jump("commodities")} />
          <Kpi label="Provinces" value={o.provinces} of={34} onClick={() => jump("map")} note={`${o.provinceLinks} province associations${o.unplaced ? `; ${o.unplaced} not stated` : ""}`} />
          <Kpi label="Contract area" value={o.areaRecords ? formatArea(o.area) : null} note={`${o.areaRecords} of ${o.total} records state an area`} />
          <Kpi label="Committed investment" value={o.investmentRecords ? `US$ ${(o.investmentUsd / 1e6).toLocaleString("en-GB", { maximumFractionDigits: 1 })} m` : null}
            note={`${o.investmentRecords} of ${o.total} records state a US$ commitment${o.otherCurrency.length ? `; ${o.otherCurrency.length} in other currencies, not added` : ""}${o.contractPriceRecords ? `; ${o.contractPriceRecords} contract prices excluded` : ""}`} />
        </div>
        <details className="rg-more">
          <summary>Status of contracts</summary>
          <div className="rg-kpis rg-kpis-s">
            {statuses.map((s) => { const n = list.filter((c) => statusOf(c) === s).length; return <Kpi key={s} label={s} value={n} active={f.status.includes(s)} onClick={() => show("status", [s])} />; })}
          </div>
          <p className="rg-fine">{o.statusRecorded} of {o.total} records state a current status. Status is taken from the latest published source and may have changed since.</p>
        </details>
      </section>

      <section id="map" className="rg-sec" aria-labelledby="h-map">
        <h2 id="h-map">Provincial distribution</h2>
        <p className="rg-sub">Shading shows the number of contracts naming each province. Provinces are shaded as a whole: the map does not show contract areas or locations.</p>
        <div className="rg-mapgrid">
          <RegisterMap list={list} selected={province} onSelect={(code) => only("province", code ? [code] : [])} view={view} onView={(v) => go({ view: v === "all" ? undefined : v })}
            statuses={statuses} statusFilter={f.status[0] ?? ""} onStatus={(s) => only("status", s ? [s] : [])} singleCommodity={singleCommodity} />
          <aside className="rg-pinfo" aria-live="polite">
            {province ? <ProvinceInfo code={province} list={filterContracts(f, "province")} onView={() => jump("register")} onClear={() => only("province", [])} /> : (
              <div className="rg-pinfo-empty"><h3>Select a province</h3><p>Choose a province on the map, or from the list, to see its contracts, commodities and contractors.</p>
                <label className="rg-field"><span>Province</span>
                  <select value="" onChange={(e) => only("province", e.target.value ? [e.target.value] : [])}><option value="">All 34 provinces</option>{provinces.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select>
                </label>
                <label className="rg-field"><span>Commodity</span>
                  <select value={singleCommodity ?? ""} onChange={(e) => only("commodity", e.target.value ? [e.target.value] : [])}><option value="">All commodities</option>{groups.map((g) => <optgroup key={g.id} label={g.name}>{commodities.filter((c) => c.group === g.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>)}</select>
                </label>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section id="commodities" className="rg-sec" aria-labelledby="h-com">
        <h2 id="h-com">Commodity distribution</h2>
        <CommodityTable list={filterContracts(f, "commodity")} selected={f.commodity} onToggle={(id) => toggle("commodity", id)}
          onExport={(rows, kind) => exportTable("commodity-distribution", "Commodity distribution", ["Group", "Commodity", "Contracts", "Share of contracts (%)"], rows, f, kind)} />
      </section>

      <section id="provinces" className="rg-sec" aria-labelledby="h-prov">
        <h2 id="h-prov">Province and commodity matrix</h2>
        <Matrix list={list} active={{ province: f.province, commodity: f.commodity }}
          onPick={(p, c) => { setFilters({ ...f, province: [p], commodity: c ? [c] : f.commodity }); setTimeout(() => jump("register"), 50); }}
          onExport={(header, rows, kind) => exportTable("province-commodity-matrix", "Province and commodity matrix", header, rows, f, kind)} />
      </section>

      <section id="petroleum" className="rg-sec" aria-labelledby="h-pet">
        <h2 id="h-pet">Petroleum exploration and production sharing contracts</h2>
        <p className="rg-sub">{petroleum.length} petroleum contract{petroleum.length === 1 ? "" : "s"} in the current selection. Select a block to open its profile.</p>
        <PetroleumTable list={petroleum} onOpen={(id) => go({ contract: id })} onExport={(header, rows, kind) => exportTable("petroleum-contracts", "Petroleum contracts", header, rows, f, kind)} />
      </section>

      <section id="register" className="rg-sec" aria-labelledby="h-reg">
        <h2 id="h-reg">Contract register</h2>
        <RegisterFilters f={f} query={query} onQuery={setQuery} onToggle={toggle} onOnly={only} onClear={() => setFilters(emptyFilters())} count={list.length} total={all.total} />
        <div className="rg-tools">
          <span className="rg-count" aria-live="polite">{list.length === all.total ? `${all.total} contracts` : `${list.length} of ${all.total} contracts`}</span>
          <button type="button" className="rg-btn" onClick={() => exportRegisterXlsx(list, f)}>Excel (filtered)</button>
          <button type="button" className="rg-btn" onClick={() => exportRegisterCsv(list, f)}>CSV (filtered)</button>
          <button type="button" className="rg-btn" onClick={() => exportRegisterXlsx(contracts, null)}>Excel (complete)</button>
          <button type="button" className="rg-btn" onClick={() => printView("register")}>Print or PDF</button>
          <button type="button" className="rg-btn" onClick={() => { navigator.clipboard?.writeText(window.location.href).catch(() => undefined); }}>Copy link to this view</button>
        </div>
        {list.length ? (
          <RegisterTable list={list} sort={search.sort ?? "no:asc"} onSort={(s) => go({ sort: s === "no:asc" ? undefined : s, page: undefined })}
            page={search.page ?? 1} per={search.per ?? 25} onPage={(p) => { go({ page: p > 1 ? p : undefined }); jump("register"); }} onPer={(n) => go({ per: n === 25 ? undefined : n, page: undefined })}
            columns={columns} onColumns={setColumns} onOpen={(id) => go({ contract: id })} numbering={numbering} />
        ) : (
          <div className="rg-empty"><p>No contracts match these filters.</p><button type="button" className="rg-btn rg-btn-dark" onClick={() => setFilters(emptyFilters())}>Reset all filters</button></div>
        )}
      </section>

      <section id="methodology" className="rg-sec rg-method" aria-labelledby="h-method">
        <h2 id="h-method">Sources and methodology</h2>
        <div className="rg-cols">
          <Para title="Scope">The register covers mining and upstream petroleum contracts in Afghanistan that have been publicly announced or published. Service, supervision and processing contracts are included where they were awarded by the Ministry of Mines and Petroleum.</Para>
          <Para title="Sources">Official announcements of the Ministry of Mines and Petroleum and government outlets come first. Reputable press reports are used where they add published detail. Every record lists its own sources with the date each was last checked.</Para>
          <Para title="Verification">{Object.entries(VERIFICATION).filter(([k]) => k !== "sample" && k !== "under-review").map(([k, v]) => <span key={k} className="rg-vline"><b>{v.label}.</b> {v.text} </span>)} Records under review are not published.</Para>
          <Para title="Classification">Each contract carries one or more commodities, grouped as metallic minerals, non-metallic minerals, precious and semi-precious stones, coal and petroleum. Colours identify commodities consistently across the page and downloads.</Para>
          <Para title="Counting">{METHOD_NOTE}</Para>
          <Para title="Amendments">Amendments, extensions, assignments and terminations are recorded in the history of the original contract rather than as new contracts.</Para>
          <Para title="Limitations">Many contracts are announced without their area, coordinates, fiscal terms or work commitments. Missing items are marked “Not publicly disclosed” and are never shown as zero. Province shading reflects the provinces named in the source, not mapped contract boundaries.</Para>
          <Para title="Updates and corrections">The register is reviewed as new announcements are published. To report an error or a missing contract, <Link to="/contact" search={{ about: "Correction to the contract register" }}>contact Zarvan</Link> with the source.</Para>
        </div>
        <p className="rg-disclaimer">{DISCLAIMER}</p>
        <p className="rg-fine">Province boundaries: geoBoundaries ADM1 (public domain). Zarvan Consultancy is not an official authority and this register is not an official record.</p>
      </section>

      {related.length ? (
        <section className="rg-sec" aria-labelledby="h-rel">
          <h2 id="h-rel">Related research</h2>
          <ul className="rg-related">{related.slice(0, 6).map((a) => <li key={a.slug}><Link to="/insights/$slug" params={{ slug: a.slug }}>{a.title}</Link></li>)}</ul>
        </section>
      ) : null}

      <section className="rg-sec rg-cta" aria-labelledby="h-cta">
        <h2 id="h-cta">Require a detailed contract assessment?</h2>
        <p>Zarvan Consultancy provides technical, commercial and contractual assessments for mining and petroleum projects in Afghanistan.</p>
        <div className="rg-cta-b">
          <Link to="/contact" search={{ about: "Contract assessment" }} className="rg-btn rg-btn-dark">Discuss a Project</Link>
          <Link to="/contact" className="rg-btn">Contact Zarvan</Link>
        </div>
      </section>

      {open ? <ContractPanel contract={open} onClose={() => go({ contract: undefined })} /> : null}
    </div>
  );
}

function Kpi({ label, value, of, note, onClick, active }: { label: string; value: number | string | null; of?: number; note?: string; onClick?: () => void; active?: boolean }) {
  const body = (<><span className="rg-kpi-l">{label}</span><span className="rg-kpi-v">{value === null ? <span className="rg-missing">Not publicly disclosed</span> : value}{of && value !== null ? <small> of {of}</small> : null}</span>{note ? <span className="rg-kpi-n">{note}</span> : null}</>);
  return onClick ? <button type="button" className={`rg-kpi${active ? " on" : ""}`} aria-pressed={active} onClick={onClick}>{body}</button> : <div className="rg-kpi">{body}</div>;
}
const Para = ({ title, children }: { title: string; children: ReactNode }) => <div className="rg-para"><h3>{title}</h3><p>{children}</p></div>;

function ProvinceInfo({ code, list, onView, onClear }: { code: string; list: Contract[]; onView: () => void; onClear: () => void }) {
  const here = list.filter((c) => c.provinces.includes(code));
  const o = overview(here);
  const com = [...countBy(here, (c) => c.commodities)].sort((a, b) => b[1] - a[1]);
  const cos = uniq(here.flatMap((c) => c.contractors.map(companyName)));
  return (
    <div>
      <p className="rg-eyebrow">Province</p>
      <h3>{provinceName(code)}</h3>
      <dl className="rg-pfacts">
        <div><dt>Contracts</dt><dd>{o.total}</dd></div><div><dt>Mining</dt><dd>{o.mining}</dd></div><div><dt>Petroleum</dt><dd>{o.petroleum}</dd></div>
        <div><dt>Area</dt><dd>{o.areaRecords ? `${formatArea(o.area)} (${o.areaRecords} records)` : <span className="rg-missing">Not publicly disclosed</span>}</dd></div>
        <div><dt>US$ commitments</dt><dd>{o.investmentRecords ? `US$ ${(o.investmentUsd / 1e6).toLocaleString("en-GB", { maximumFractionDigits: 1 })} m (${o.investmentRecords} records)` : <span className="rg-missing">Not publicly disclosed</span>}</dd></div>
      </dl>
      {com.length ? <><h4>Commodities</h4><ul className="rg-plist">{com.map(([k, n]) => <li key={k}><i className="rg-sw" style={{ background: commodityColour(k) }} />{commodities.find((c) => c.id === k)?.name ?? k}<span>{n}</span></li>)}</ul></> : <p className="rg-fine">No contracts in this province for the current selection.</p>}
      {cos.length ? <><h4>Contractors</h4><p className="rg-fine">{cos.slice(0, 8).join(", ")}{cos.length > 8 ? ` and ${cos.length - 8} more` : ""}</p></> : null}
      {here.some((c) => c.provinces.length > 1) ? <p className="rg-fine">Includes {here.filter((c) => c.provinces.length > 1).length} contract(s) that also cover other provinces.</p> : null}
      <div className="rg-cta-b"><button type="button" className="rg-btn rg-btn-dark" onClick={onView}>View matching contracts</button><button type="button" className="rg-btn" onClick={onClear}>Clear selection</button></div>
    </div>
  );
}

function RegisterFilters({ f, query, onQuery, onToggle, onOnly, onClear, count, total }: {
  f: Filters; query: string; onQuery: (q: string) => void; onToggle: (k: FilterKey, v: string) => void; onOnly: (k: FilterKey, v: string[]) => void; onClear: () => void; count: number; total: number;
}) {
  const opts = useMemo(() => {
    const m: Partial<Record<FilterKey, [string, number][]>> = {};
    const val: Record<FilterKey, (c: Contract) => string[]> = {
      sector: (c) => [c.sector], group: (c) => [...new Set(c.commodities.map((k) => commodities.find((x) => x.id === k)?.group ?? ""))], commodity: (c) => c.commodities,
      province: (c) => c.provinces, contractor: (c) => c.contractors, type: (c) => [c.type], status: (c) => [statusOf(c)], year: (c) => [awardYear(c)], verification: (c) => [c.verification.status],
    };
    for (const k of FILTER_KEYS) {
      const counts = countBy(filterContracts(f, k), val[k]);
      const keys = uniq(contracts.flatMap(val[k]).filter(Boolean));
      m[k] = keys.map((v) => [v, counts.get(v) ?? 0]);
    }
    return m;
  }, [f]);
  const label: Record<FilterKey, string> = { sector: "Sector", group: "Commodity group", commodity: "Commodity", province: "Province", contractor: "Contractor", type: "Contract type", status: "Status", year: "Year signed", verification: "Verification" };
  const primary: FilterKey[] = ["sector", "commodity", "province", "status"];
  const secondary: FilterKey[] = ["group", "contractor", "type", "year", "verification"];
  const chips = FILTER_KEYS.flatMap((k) => f[k].map((v) => [k, v] as const));
  const facet = (k: FilterKey) => (
    <details key={k} className="rg-facet">
      <summary>{label[k]}{f[k].length ? <b> · {f[k].length}</b> : null}</summary>
      <div className="rg-facet-b" role="group" aria-label={label[k]}>
        {(opts[k] ?? []).map(([v, n]) => (
          <label key={v} className={n ? undefined : "rg-dim"}><input type="checkbox" checked={f[k].includes(v)} onChange={() => onToggle(k, v)} />
            {k === "commodity" ? <i className="rg-sw" style={{ background: commodityColour(v) }} /> : null}{filterLabel(k, v)}<span>{n}</span></label>
        ))}
        {f[k].length ? <button type="button" className="rg-link" onClick={() => onOnly(k, [])}>Clear {label[k].toLowerCase()}</button> : null}
      </div>
    </details>
  );
  return (
    <div className="rg-filters">
      <label className="rg-search"><span className="sr-only">Search the register</span>
        <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search by contract, reference, company, commodity, province, district or block" />
      </label>
      <div className="rg-facets">{primary.map(facet)}
        <details className="rg-morefilters"><summary>More filters</summary><div className="rg-facets">{secondary.map(facet)}</div></details>
      </div>
      {chips.length || f.q ? (
        <div className="rg-chips" aria-label="Active filters">
          {f.q ? <button type="button" onClick={() => onQuery("")}>Search: “{f.q}” <span aria-hidden>×</span></button> : null}
          {chips.map(([k, v]) => <button type="button" key={k + v} onClick={() => onToggle(k, v)} aria-label={`Remove ${label[k]} ${filterLabel(k, v)}`}>{label[k]}: {filterLabel(k, v)} <span aria-hidden>×</span></button>)}
          <button type="button" className="rg-link" onClick={onClear}>Clear all</button>
          <span className="rg-fine">{count} of {total}</span>
        </div>
      ) : null}
    </div>
  );
}
