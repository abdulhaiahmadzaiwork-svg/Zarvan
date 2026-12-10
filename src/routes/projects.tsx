import {t} from '../i18n';
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero } from "../components/Shell";
import { company, meta, projects } from "../lib/site";
export const Route = createFileRoute("/projects")({
    head: () => ({ meta: meta(`Projects — ${company.name}`, "Selected feasibility, valuation, due diligence and advisory engagements.") }),
    component: Projects,
});
function Projects() {
    const tags = ["All", ...Array.from(new Set(projects.map((p) => p.tag)))];
    const [tag, setTag] = useState("All");
    const list = tag === "All" ? projects : projects.filter((p) => p.tag === tag);
    return (<>
      <PageHero eyebrow="Projects" title="Selected work." text="Illustrative service examples only. Verified project records and approved outcomes are still required."/>
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => (<button key={t} onClick={() => setTag(t)} className={`rounded-full border px-4 py-1.5 text-sm transition ${tag === t ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>{t}</button>))}
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (<article key={p.name} className="relative overflow-hidden rounded-2xl border border-border bg-card p-6">
              <div className="grid-bg absolute inset-0 opacity-50" aria-hidden/>
              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-primary">{p.tag}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{p.sector}</p>
                  <h2 className="mt-8 font-display text-2xl">{p.name}</h2>
                  <p className="mt-3 text-sm text-muted-foreground">{p.summary}</p>
                </div>
                <p className="mt-6 text-sm text-muted-foreground">{p.place}{t("ui_d3dacf895c16")}{p.year}</p>
              </div>
            </article>))}
        </div>
      </section>
    </>);
}
