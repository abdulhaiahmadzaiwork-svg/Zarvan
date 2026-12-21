import { t } from "../i18n";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero } from "../components/Shell";
import { ServiceSketch } from "../components/ServiceSketch";
import { STAGES } from "../components/ProjectLifecycle";
import {
  company,
  meta,
  projects,
  sectors,
  services,
  type Project,
} from "../lib/site";
export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: meta(
      `Projects — ${company.name}`,
      "Selected feasibility, valuation, due diligence and advisory engagements.",
    ),
  }),
  component: Projects,
});
// Project tags are short forms of the service titles; match each to its service by the title's first words.
function serviceFor(p: Project) {
  return (
    services.find((s) => s.title.startsWith(p.tag)) ??
    services.find((s) => s.title.includes(p.tag))
  );
}
// The first project stage at which the service applies (see the About page timeline).
function stageFor(p: Project) {
  const slug = serviceFor(p)?.slug;
  return Math.max(
    0,
    STAGES.findIndex((s) => slug !== undefined && s.services.includes(slug)),
  );
}
const clean = (s: string) => s.replace(/^\[ILLUSTRATIVE EXAMPLE\]\s*/, "");
function Projects() {
  const tags = ["All", ...Array.from(new Set(projects.map((p) => p.tag)))];
  const [tag, setTag] = useState("All");
  const [focus, setFocus] = useState<string | null>(null);
  const list = tag === "All" ? projects : projects.filter((p) => p.tag === tag);
  const shown = new Set(list.map((p) => p.name));
  return (
    <>
      <PageHero
        eyebrow="Projects"
        title="Selected work."
        text="Illustrative service examples only. Verified project records and approved outcomes are still required."
      />
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-6 md:grid-cols-[1fr_1.3fr] md:items-end">
            <div>
              <p className="eyebrow">Engagement map</p>
              <h2 className="mt-4 font-display text-4xl md:text-5xl">
                Where the work sits.
              </h2>
            </div>
            <p className="max-w-xl text-muted-foreground">
              Each example is placed by sector and by the project stage the
              service supports. Locations are not shown because the examples are
              illustrative and no verified project records have been approved
              yet.
            </p>
          </div>
          <div
            className="pm-map tm-observe mt-12"
            role="table"
            aria-label="Examples by sector and project stage"
          >
            <div className="pm-row pm-head" role="row">
              <span role="columnheader" className="pm-corner">
                Sector
              </span>
              {STAGES.map((s, i) => (
                <span role="columnheader" key={s.title} className="pm-stage">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  {s.title}
                </span>
              ))}
            </div>
            {sectors.map((sector, r) => {
              const inRow = projects.filter((p) => p.sector === sector.name);
              return (
                <div
                  role="row"
                  key={sector.name}
                  className="pm-row"
                  style={{ ["--r" as string]: r }}
                >
                  <span role="rowheader" className="pm-sector">
                    {sector.name}
                  </span>
                  {STAGES.map((stage, c) => {
                    const here = inRow.filter((p) => stageFor(p) === c);
                    return (
                      <span role="cell" key={stage.title} className="pm-cell">
                        {here.map((p) => (
                          <button
                            key={p.name}
                            type="button"
                            className={`pm-dot ${shown.has(p.name) ? "" : "is-dim"} ${focus === p.name ? "is-focus" : ""}`}
                            aria-label={`${clean(p.name)}: ${p.tag}, ${stage.title}`}
                            onMouseEnter={() => setFocus(p.name)}
                            onMouseLeave={() => setFocus(null)}
                            onFocus={() => setFocus(p.name)}
                            onBlur={() => setFocus(null)}
                            onClick={() => {
                              setTag(p.tag);
                              document
                                .getElementById(`pm-${projects.indexOf(p)}`)
                                ?.scrollIntoView({
                                  behavior: "smooth",
                                  block: "center",
                                });
                            }}
                          >
                            <span className="pm-tip" aria-hidden="true">
                              {clean(p.name)}
                            </span>
                          </button>
                        ))}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <p className="mt-6 font-mono text-xs tracking-[0.12em] text-muted-foreground">
            Select a point to filter the list below.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by service"
        >
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${tag === t ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => {
            const service = serviceFor(p);
            return (
              <article
                id={`pm-${projects.indexOf(p)}`}
                key={p.name}
                className={`pm-card relative flex flex-col bg-card p-7 ${focus === p.name ? "is-focus" : ""}`}
                onMouseEnter={() => setFocus(p.name)}
                onMouseLeave={() => setFocus(null)}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-mono text-xs tracking-[0.2em] text-primary">
                    {String(projects.indexOf(p) + 1).padStart(2, "0")}
                  </p>
                  <p className="text-right text-xs uppercase tracking-widest text-muted-foreground">
                    {STAGES[stageFor(p)]?.title}
                  </p>
                </div>
                {service && (
                  <div className="mt-4 opacity-80">
                    <ServiceSketch slug={service.slug} />
                  </div>
                )}
                <p className="mt-4 text-xs uppercase tracking-widest text-primary">
                  {p.tag}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{p.sector}</p>
                <h2 className="mt-5 font-display text-2xl">{p.name}</h2>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">
                  {p.summary}
                </p>
                <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
                  {p.place}
                  {t("ui_d3dacf895c16")}
                  {p.year}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
