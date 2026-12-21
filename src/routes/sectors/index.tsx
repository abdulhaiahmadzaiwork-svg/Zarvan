import {t} from '../../i18n';
import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "../../components/Shell";
import { company, meta, sectors } from "../../lib/site";
export const Route = createFileRoute("/sectors/")({
    head: () => ({ meta: meta(`Sectors — ${company.name}`, "Mining, oil & gas, infrastructure, water, energy and environmental projects.") }),
    component: Sectors,
});
function Sectors() {
    return (<>
      <PageHero eyebrow="Sectors" title="Where we work." text="Our teams advise across mining, oil and gas, infrastructure, water, energy, and environmental management."/>
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10">
          {sectors.map((s, i) => (<article key={s.slug} id={s.slug} className="group grid scroll-mt-28 gap-8 overflow-hidden rounded-2xl border border-border bg-card p-6 md:grid-cols-[1.1fr_1.5fr] md:p-8">
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border">
                <img width={1280} height={800} loading="lazy" decoding="async" src={s.image} srcSet={`${s.image.replace(".webp","-640.webp")} 640w, ${s.image} 1280w`} sizes="(max-width: 767px) 100vw, 40vw" alt={s.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
              </div>
              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm text-primary">{t("ui_b6589fc6ab0d")}{i + 1}</span>
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">{s.tag}</span>
                  </div>
                  <h2 className="mt-3 font-display text-3xl transition group-hover:text-primary md:text-4xl">{s.slug==="oil-gas"?<Link to="/sectors/oil-gas">{s.name}</Link>:s.slug==="mining-minerals"?<Link to="/sectors/mining-minerals">{s.name}</Link>:s.name}</h2>
                  <p className="mt-2 font-display text-lg text-foreground/90">{s.intro}</p>
                  <p className="mt-3 text-muted-foreground">{s.text}</p>
                </div>
                <ul className="mt-6 grid gap-2 border-t border-border pt-6 text-sm text-muted-foreground sm:grid-cols-2">
                  {s.areas.map((area) => (<li key={area} className="flex gap-2">
                      <span className="text-primary">{t("ui_a2ca7973d73c")}</span>
                      <span>{area}</span>
                    </li>))}
                </ul>
              </div>
            </article>))}
        </div>
      </section>
    </>);
}
