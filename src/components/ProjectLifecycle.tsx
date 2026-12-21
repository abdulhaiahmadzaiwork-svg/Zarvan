// About page: the stages of a resource project and where each of Zarvan's services applies.
// The rail draws itself and the stages appear in turn when the section scrolls into view.
import { Link } from "@tanstack/react-router";
import { services } from "../lib/site";

export const STAGES: { title: string; text: string; services: string[] }[] = [
  {
    title: "Exploration",
    text: "Define the target, plan the investigations and build the first technical picture.",
    services: ["exploration-engineering"],
  },
  {
    title: "Feasibility",
    text: "Compare development options, test the economics and identify environmental and social constraints early.",
    services: ["feasibility-studies", "environmental-social"],
  },
  {
    title: "Investment decision",
    text: "Examine the evidence, value the project and set out the risks before capital is committed.",
    services: ["project-economics", "technical-due-diligence"],
  },
  {
    title: "Development",
    text: "Turn the plan into work programmes, contracts and oversight, with commitments tracked against delivery.",
    services: ["project-management", "environmental-social"],
  },
  {
    title: "Operations",
    text: "Review performance, update the economics and advise on changes to the asset or its agreements.",
    services: ["project-management", "project-economics"],
  },
];

export function ProjectLifecycle() {
  const bySlug = new Map(services.map((s) => [s.slug, s]));
  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <p className="eyebrow">Across the project life</p>
        <h2 className="mt-4 max-w-3xl font-display text-4xl md:text-5xl">
          Where we come in.
        </h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Most resource projects pass through the same stages. We advise at each
          one, and the work at each stage is built to carry into the next.
        </p>
        <ol className="tm-timeline mt-14 grid gap-10 pl-8 md:grid-cols-5 md:gap-6 md:pl-0 md:pt-10">
          {STAGES.map((stage, i) => (
            <li
              key={stage.title}
              className="tm-timeline-stage"
              style={{ ["--i" as string]: i }}
            >
              <span className="tm-timeline-dot" aria-hidden="true" />
              <p className="font-mono text-xs tracking-[0.2em] text-primary">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-display text-2xl">{stage.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{stage.text}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {stage.services.map((slug) => {
                  const service = bySlug.get(slug);
                  if (!service) return null;
                  return (
                    <li key={slug}>
                      <Link
                        to="/services/$slug"
                        params={{ slug }}
                        className="inline-block rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-foreground"
                      >
                        {service.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
