import {t} from '../i18n';
import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "../components/Shell";
import { about, company, meta } from "../lib/site";
import { ProjectLifecycle } from "../components/ProjectLifecycle";
export const Route = createFileRoute("/about")({
    head: () => ({ meta: meta(`About — ${company.name}`, "An independent advisory practice connecting technical, commercial and social insight.") }),
    component: About,
});
function About() {
    return (<>
      <PageHero eyebrow={about.eyebrow} title={about.title} text={about.subtitle}/>
      <section className="mx-auto grid max-w-7xl gap-px px-6 py-20 md:grid-cols-3">
        {about.pillars.map((p) => (<div key={p.title} className="border-l border-border p-8">
            <p className="font-display text-3xl text-primary">{p.title}</p>
            <p className="mt-4 text-muted-foreground">{p.description}</p>
          </div>))}
      </section>
      <ProjectLifecycle />
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2">
          <div>
            <p className="eyebrow">{about.storyEyebrow}{t("ui_d3dacf895c16")}{company.location}</p>
            <h2 className="mt-4 font-display text-4xl">{about.storyTitle}</h2>
          </div>
          <div className="space-y-4 text-muted-foreground">
            {about.storyParagraphs.map((paragraph) => (<p key={paragraph}>{paragraph}</p>))}
          </div>
        </div>
      </section>
      <section className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">{about.valuesEyebrow}</p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {about.values.map((v) => (<article key={v.number} className="rounded-2xl border border-border bg-card p-8">
                <span className="font-mono text-sm text-primary">{v.number}</span>
                <h3 className="mt-4 font-display text-3xl">{v.title}</h3>
                <p className="mt-3 text-muted-foreground">{v.description}</p>
              </article>))}
          </div>
        </div>
      </section>
      <section className="border-t border-border">
        <div className="mx-auto max-w-4xl px-6 py-20">
          <p className="font-display text-3xl leading-snug md:text-4xl">{about.quote}</p>
          <p className="mt-6 text-muted-foreground">{about.quoteAuthor}</p>
        </div>
      </section>
    </>);
}
