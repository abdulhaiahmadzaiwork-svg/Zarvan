import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { services, serviceDetails, meta } from "../../lib/site";
import { homeServices } from "../../components/home/home-content";
import { HomeServiceDetail } from "../../components/home/HomeServiceDetail";
import { PageHero } from "../../components/Shell";

// Service illustrations shown under the page heading, at full content width.
const SERVICE_VISUALS: Record<string, { src: string; still: string; alt: string; width: number; height: number }> = {
  "exploration-engineering": {
    src: "/visuals/zarvan-engineering/engineering.svg",
    // Same drawing without the reveal, for visitors who ask for reduced motion. Chosen by the
    // browser, because an SVG shown as an image does not reliably see that preference itself.
    still: "/visuals/zarvan-engineering/engineering-static.svg",
    alt: "Field surveys, design review, pump assembly and industrial site supervision",
    width: 1920,
    height: 820,
  },
};

export const Route = createFileRoute("/services/$slug")({
  loader: ({ params }) => {
    const s = services.find((x) => x.slug === params.slug) ?? homeServices.find((x) => x.slug === params.slug);
    if (!s) throw notFound();
    return s;
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? meta(`${loaderData.title} — Zarvan Consultancy`, loaderData.summary) : [{ title: "Service — Zarvan Consultancy" }, { name: "robots", content: "noindex" }],
  }),
  errorComponent: () => <p className="p-20 text-center">Something went wrong.</p>,
  notFoundComponent: () => (
    <div className="p-20 text-center"><p className="font-display text-3xl">Service not found</p><Link to="/" className="mt-4 inline-block text-primary">Back home</Link></div>
  ),
  component: ServicePage,
});

function ServicePage() {
  const s = Route.useLoaderData();
  if (homeServices.some(item => item.slug === s.slug)) return <HomeServiceDetail service={s} />;
  const idx = services.findIndex((x) => x.slug === s.slug);
  const d = serviceDetails[s.slug];
  const visual = SERVICE_VISUALS[s.slug];
  const next = services[(idx + 1) % services.length] ?? services[0]!;
  return (
    <>
      <PageHero eyebrow={`Service ${s.n}`} title={s.title} text={s.summary} />
      {visual && (
        <figure className="mx-auto max-w-7xl pt-10 sm:px-6 sm:pt-12">
          <picture>
            <source media="(prefers-reduced-motion: reduce)" srcSet={visual.still} />
            <img
              src={visual.src}
              width={visual.width}
              height={visual.height}
              alt={visual.alt}
              decoding="async"
              className="block h-auto w-full sm:rounded-md"
            />
          </picture>
          <figcaption className="mt-3 px-6 text-xs text-muted-foreground sm:px-0">Conceptual illustration. It does not show a specific site or design.</figcaption>
        </figure>
      )}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl">What's included</h2>
          <p className="mt-4 text-muted-foreground">Scoped to the decision in front of you, delivered by a senior team that works across disciplines rather than in silos.</p>
          <Link to="/contact" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-primary-foreground">Discuss this service</Link>
        </div>
        <ul className="border-t border-border">
          {s.points.map((p: string, i: number) => (
            <li key={p} className="flex gap-6 border-b border-border py-5"><span className="font-mono text-sm text-primary">0{i + 1}</span><span className="text-lg">{p}</span></li>
          ))}
        </ul>
      </section>
      {d && (
        <>
          <section className="border-t border-border">
            <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-[1fr_1.4fr]">
              <p className="eyebrow">Overview</p>
              <p className="font-display text-2xl leading-relaxed md:text-3xl">{d.intro}</p>
            </div>
          </section>
          <section className="border-t border-border">
            <div className="mx-auto max-w-7xl px-6 py-20">
              <p className="eyebrow">Our approach</p>
              <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-4">
                {d.approach.map((a, i) => (
                  <div key={a.t} className="bg-background p-8">
                    <p className="font-mono text-sm text-primary">0{i + 1}</p>
                    <p className="mt-4 font-display text-2xl">{a.t}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{a.d}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <section className="border-t border-border">
            <div className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-8">
                <h3 className="font-display text-2xl">When to call us</h3>
                <ul className="mt-6 space-y-3">{d.when.map((w) => <li key={w} className="flex gap-3 text-muted-foreground"><span className="text-primary">→</span>{w}</li>)}</ul>
              </div>
              <div className="rounded-2xl border border-primary/40 bg-card p-8">
                <h3 className="font-display text-2xl">What you receive</h3>
                <ul className="mt-6 space-y-3">{d.deliverables.map((w) => <li key={w} className="flex gap-3 text-muted-foreground"><span className="text-primary">◆</span>{w}</li>)}</ul>
              </div>
            </div>
          </section>
        </>
      )}
      <Link to="/services/$slug" params={{ slug: next.slug }} className="group block border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-14">
          <p className="eyebrow">Next service</p>
          <p className="mt-3 font-display text-4xl transition group-hover:translate-x-3 group-hover:text-primary">{next.n} — {next.title} →</p>
        </div>
      </Link>
    </>
  );
}
