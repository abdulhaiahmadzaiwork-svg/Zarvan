import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "../../components/Shell";
import { company, meta, services } from "../../lib/site";
import { ServiceSketch } from "../../components/ServiceSketch";
import { InvestmentWorkflow } from "../../components/investment/InvestmentWorkflow";

export const Route = createFileRoute("/services/")({
  head: () => ({ meta: meta(`Services — ${company.name}`, "Feasibility studies, project economics, exploration, due diligence, E&S and project advisory.") }),
  component: ServicesIndex,
});

function ServicesIndex() {
  return (
    <>
      <PageHero
        eyebrow="Our Services"
        title="The right insight. At the right stage."
        text="A multidisciplinary approach to the technical, commercial, and environmental questions that shape project development."
      />
      <InvestmentWorkflow />
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <Link
              key={s.slug}
              to="/services/$slug"
              params={{ slug: s.slug }}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-8 transition hover:border-primary"
            >
              <div>
                <div className="-mx-2 mb-6 border-b border-border pb-6">
                  <ServiceSketch slug={s.slug} />
                </div>
                <p className="font-mono text-sm text-primary">{s.n}</p>
                <h2 className="mt-4 font-display text-3xl transition group-hover:text-primary">{s.title}</h2>
                <p className="mt-4 text-sm text-muted-foreground">{s.summary}</p>
                <ul className="mt-6 space-y-2 text-sm">
                  {s.points.map((pt) => (
                    <li key={pt} className="flex gap-2 text-muted-foreground">
                      <span className="text-primary">◆</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <span className="mt-8 inline-block text-sm text-primary">Explore service →</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
