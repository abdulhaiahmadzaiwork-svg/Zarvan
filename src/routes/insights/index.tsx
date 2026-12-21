import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useArticles, type ArticleDoc } from "../../lib/articles";
import { PageHero } from "../../components/Shell";
import { company, meta } from "../../lib/site";
import type { CSSProperties } from "react";
import { MINERALS, findContract, money, placeOf, type MineralKey } from "../../lib/contracts";

export const Route = createFileRoute("/insights/")({
  head: () => ({
    meta: meta(
      `Insights — ${company.name}`,
      "Perspectives on project economics, due diligence and sustainable development.",
    ),
  }),
  component: Insights,
});

// Article picture. If the file is missing or fails to load, a drawn contour panel takes its place.
function Cover({
  article,
  className,
}: {
  article: ArticleDoc;
  className: string;
}) {
  const [failed, setFailed] = useState(false);
  const contract = findContract(article.slug);
  if (contract && !article.image) {
    // Contract reports take the register's specimen colour, so a report and its register entry read as one item.
    const m = MINERALS[contract.mineral as MineralKey] ?? MINERALS.svc;
    return (
      <div
        className={`ins-specimen ${m.light ? "is-light" : ""} ${className}`}
        style={{ "--mineral": m.hex } as CSSProperties}
        aria-hidden="true"
      >
        <span className="ins-specimen-family">{m.family}</span>
        <span className="ins-specimen-name">{m.name}</span>
        <span className="ins-specimen-meta">
          {[placeOf(contract), contract.value_usd || contract.value_original.startsWith("AFN") ? money(contract) : ""].filter(Boolean).join(" · ")}
        </span>
      </div>
    );
  }
  if (!article.image || failed)
    return (
      <div className={`ins-cover-fallback ${className}`} aria-hidden="true">
        <svg
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={`M-20 ${200 - i * 18}C80 ${170 - i * 22} 150 ${230 - i * 14} 240 ${180 - i * 20}S360 ${150 - i * 16} 420 ${170 - i * 18}`}
            />
          ))}
        </svg>
        <span>{article.kind}</span>
      </div>
    );
  return (
    <img
      src={article.image}
      alt={article.imageAlt || ""}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`ins-cover ${className}`}
    />
  );
}

function Insights() {
  const { data: insights = [], isPending, isError, refetch } = useArticles();
  const [kind, setKind] = useState("All");
  const kinds = [
    "All",
    ...Array.from(new Set(insights.map((a) => a.kind).filter(Boolean))),
  ];
  const list =
    kind === "All" ? insights : insights.filter((a) => a.kind === kind);
  const [lead, ...rest] = list;
  return (
    <>
      <PageHero
        eyebrow="Insights"
        title="Thinking in the open."
        text="Short pieces from our team on what moves project decisions."
      />
      <section className="mx-auto max-w-7xl px-6 py-16">
        {isPending && <p>Loading articles…</p>}
        {isError && (
          <p role="alert">
            Articles could not be loaded.{" "}
            <button className="text-primary" onClick={() => void refetch()}>
              Try again
            </button>
          </p>
        )}
        {!isPending && !isError && !insights.length && (
          <p>No articles are published yet.</p>
        )}
        {kinds.length > 2 && (
          <div
            className="mb-12 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter by type"
          >
            {kinds.map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}
              >
                {k}
              </button>
            ))}
          </div>
        )}
        {lead && (
          <Link
            to="/insights/$slug"
            params={{ slug: lead.slug }}
            className="ins-card group grid gap-8 border-b border-border pb-14 md:grid-cols-[1.3fr_1fr] md:items-end"
          >
            <div className="ins-frame aspect-[4/3] md:aspect-[16/11]">
              <Cover article={lead} className="h-full w-full object-cover" />
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
                {lead.kind}
              </p>
              <h2 className="mt-5 font-display text-4xl leading-[1.08] md:text-5xl">
                {lead.title}
              </h2>
              <p className="mt-5 text-lg text-muted-foreground">
                {lead.summary}
              </p>
              <p className="mt-8 text-sm text-muted-foreground">
                {lead.date}
                {lead.read && ` · ${lead.read} read`}
              </p>
              <span className="ins-more mt-6 inline-flex items-center gap-3 text-sm font-medium">
                Read the article <span aria-hidden="true">→</span>
              </span>
            </div>
          </Link>
        )}
        {rest.length > 0 && (
          <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((a, i) => (
              <Link
                key={a.slug}
                to="/insights/$slug"
                params={{ slug: a.slug }}
                className="ins-card group flex flex-col"
              >
                <div className="ins-frame aspect-[16/10]">
                  <Cover article={a} className="h-full w-full object-cover" />
                </div>
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
                    {a.kind}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {String(i + 2).padStart(2, "0")}
                  </p>
                </div>
                <h2 className="mt-3 font-display text-2xl leading-snug transition group-hover:text-primary">
                  {a.title}
                </h2>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">
                  {a.summary}
                </p>
                <p className="mt-5 text-xs text-muted-foreground">
                  {a.date}
                  {a.read && ` · ${a.read} read`}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
