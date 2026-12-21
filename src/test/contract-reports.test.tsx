import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from "@tanstack/react-router";
import { insights } from "../lib/site";
import { contracts, findContract, reportFor } from "../lib/contracts";
import { ArticleView } from "../components/ArticleView";
import type { ArticleDoc } from "../lib/articles";

const reports = insights.filter((a) => (a as { contract_id?: string }).contract_id);

describe("contract reports on Insights", () => {
  it("publishes ten reports, each tied to a register record by slug", () => {
    expect(reports).toHaveLength(10);
    for (const r of reports) expect(findContract(r.slug)?.id).toBe((r as { contract_id?: string }).contract_id);
  });
  it("gives every report a sources section with web links and no research placeholders", () => {
    for (const r of reports) {
      const at = r.body.indexOf("## Sources");
      expect(at).toBeGreaterThan(0);
      expect(r.body.slice(at + 1).some((p) => /\]\(https:\/\//.test(p))).toBe(true);
      expect(JSON.stringify(r)).not.toMatch(/\[MISSING/);
    }
  });
  it("lets the register reach the report for each of the ten latest contracts", () => {
    for (const r of reports) expect(reportFor(findContract(r.slug)!)?.slug).toBe(r.slug);
    expect(contracts.filter((c) => reportFor(c)).length).toBe(10);
  });
  it("renders links only for http(s) addresses and shows the key terms panel", () => {
    const base = reports[0]!;
    const doc: ArticleDoc = { ...base, imageAlt: "", author: "", language: "en", body: ["See [a source](https://example.org/x) and [bad](javascript:alert(1))."] };
    const root = createRootRoute({ component: () => <ArticleView article={doc} /> });
    const router = createRouter({ routeTree: root, history: createMemoryHistory({ initialEntries: ["/"] }) });
    return router.load().then(() => {
      const html = renderToStaticMarkup(<RouterProvider router={router} />);
      expect(html).toContain('href="https://example.org/x"');
      expect(html).not.toContain('href="javascript:');
      expect(html).toContain("Key terms");
      expect(html).toContain(`/contracts/${base.slug}`);
    });
  });
});
