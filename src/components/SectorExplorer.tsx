import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { sectors } from "../lib/site";

export function SectorExplorer() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sector = sectors[active]!;

  function select(index: number) {
    setActive(index);
    tabs.current[index]?.focus();
  }

  return (
    <section id="sector-explorer" aria-labelledby="sector-explorer-title" className="border-y border-border bg-card/40">
      <div className="mx-auto max-w-7xl px-6 py-20 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Explore our sectors</p>
            <h2 id="sector-explorer-title" className="mt-4 font-display text-4xl md:text-5xl">Find your area of work.</h2>
          </div>
          <p className="max-w-sm text-base text-muted-foreground">Select a sector to explore the work we do.</p>
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[0.85fr_1.7fr] lg:gap-10">
          <div role="tablist" aria-label="Project sectors" className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {sectors.map((item, index) => (
              <button
                key={item.slug}
                ref={(element) => { tabs.current[index] = element; }}
                id={`sector-tab-${item.slug}`}
                type="button"
                role="tab"
                aria-selected={active === index}
                aria-controls="sector-panel"
                tabIndex={active === index ? 0 : -1}
                onClick={() => setActive(index)}
                onKeyDown={(event) => {
                  if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) {
                    event.preventDefault();
                    if (event.key === "Home") select(0);
                    else if (event.key === "End") select(sectors.length - 1);
                    else select((index + (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) + sectors.length) % sectors.length);
                  }
                }}
                className={`min-h-16 cursor-pointer rounded-xl border px-5 py-4 text-left text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none ${active === index ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div id="sector-panel" role="tabpanel" aria-labelledby={`sector-tab-${sector.slug}`} tabIndex={0} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <div key={sector.slug} className="sector-reveal">
              <div className="relative h-52 overflow-hidden sm:h-64">
                <img src={sector.image} alt={sector.name} loading="lazy" width="900" height="400" className="h-full w-full object-cover" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                <p className="absolute bottom-6 left-6 right-6 text-sm font-medium uppercase tracking-widest text-foreground sm:left-8">{sector.tag}</p>
              </div>
              <div className="p-6 pt-2 sm:p-8 sm:pt-2">
                <h3 className="font-display text-3xl sm:text-4xl">{sector.name}</h3>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground">{sector.text}</p>
                <h4 className="mt-6 text-sm font-medium uppercase tracking-widest text-primary">Areas of work</h4>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {sector.areas.map((area) => (
                    <li key={area} className="flex gap-3 text-base leading-relaxed"><span aria-hidden="true" className="text-primary">·</span><span>{area}</span></li>
                  ))}
                </ul>
                <Link to="/sectors" hash={sector.slug} className="mt-8 inline-flex min-h-12 items-center rounded-full border border-primary px-6 py-3 text-base font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">View sector details</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
