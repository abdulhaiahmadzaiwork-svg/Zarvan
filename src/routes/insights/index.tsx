import { createFileRoute, Link } from "@tanstack/react-router";
import { useArticles } from "../../lib/articles";
import { PageHero } from "../../components/Shell";
import { company, meta } from "../../lib/site";

export const Route = createFileRoute("/insights/")({
  head: () => ({ meta: meta(`Insights — ${company.name}`, "Perspectives on project economics, due diligence and sustainable development.") }),
  component: Insights,
});

function Insights() {
 const {data: insights = [], isPending, isError, refetch} = useArticles();
  return (
    <>
      <PageHero eyebrow="Insights" title="Thinking in the open." text="Short pieces from our team on what moves project decisions." />
      <section className="mx-auto max-w-7xl px-6 py-16">
        {isPending && <p>Loading articles…</p>}
        {isError && <p role="alert">Articles could not be loaded. <button className="text-primary" onClick={() => void refetch()}>Try again</button></p>}
        {!isPending && !isError && !insights.length && <p>No articles are published yet.</p>}
        {insights.map((a) => (
          <Link key={a.slug} to="/insights/$slug" params={{ slug: a.slug }} className="group grid gap-4 border-b border-border py-8 md:grid-cols-[10rem_1fr_6rem]">
            <p className="text-sm text-muted-foreground">{a.date}<br /><span className="text-primary">{a.kind}</span></p>
            <div>
              <h2 className="font-display text-3xl transition group-hover:text-primary">{a.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{a.summary}</p>
            </div>
            <p className="text-sm text-muted-foreground md:text-right">{a.read}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
