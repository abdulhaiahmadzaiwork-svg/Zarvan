import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { company, meta } from "../../lib/site";
import { ArticleView } from "../../components/ArticleView";
import type { ArticleDoc } from "../../lib/articles";
export const Route = createFileRoute("/insights/$slug")({
 loader: async ({params}) => {
  const response = await fetch(`/api/articles/${encodeURIComponent(params.slug)}`, {cache:"no-store", credentials:"same-origin"});
  if (response.status === 404) throw notFound();
  if (!response.ok) throw new Error("Unable to load this article.");
  return (await response.json() as {item:ArticleDoc}).item;
 },
 staleTime:0,
 head: ({loaderData}) => ({meta:loaderData?meta(`${loaderData.title} — ${company.name}`,loaderData.summary):[{title:`Insights — ${company.name}`}]}),
 notFoundComponent:()=> <div className="p-20 text-center"><h1 className="font-display text-3xl">Article not found</h1><Link to="/insights" className="mt-4 inline-block text-primary">All insights</Link></div>,
 component: InsightDetail,
});
function InsightDetail(){const article=Route.useLoaderData();return <><ArticleView article={article}/><div className="mx-auto max-w-4xl px-6 pb-16"><Link to="/insights" className="text-primary">Back to all insights</Link></div></>;}
