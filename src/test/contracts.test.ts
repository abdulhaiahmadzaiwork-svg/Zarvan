import { describe, expect, it } from "vitest";
import geo from "../components/contracts/afghanistan-provinces.json";
import { MINERALS, contracts, money, shown, totals } from "../lib/contracts";
import { seoPaths } from "../../worker/seo";

describe("contracts register data", () => {
  it("gives every contract a known mineral, a source and a unique id", () => {
    const ids = new Set<string>();
    for (const c of contracts) {
      expect(MINERALS).toHaveProperty(c.mineral);
      expect(c.sources.length).toBeGreaterThan(0);
      expect(ids.has(c.id)).toBe(false);
      ids.add(c.id);
    }
  });
  it("places contracts only in provinces that exist in the map geometry", () => {
    for (const c of contracts) for (const code of c.province_codes) expect(geo.provinces).toHaveProperty(code);
  });
  it("keeps contracts newest first", () => {
    const dates = contracts.map((c) => c.signed);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
  it("never shows a research placeholder to readers", () => {
    expect(shown("[MISSING: not disclosed]")).toBe("Not disclosed");
    expect(shown(null)).toBe("Not disclosed");
    for (const c of contracts) expect(money(c)).not.toMatch(/MISSING/);
  });
  it("adds no US$ figure that is not in the data", () => {
    expect(totals().usd).toBe(contracts.reduce((a, c) => a + (c.value_usd ?? 0), 0));
  });
  it("lists the register and every contract page for search engines", () => {
    expect(seoPaths).toContain("/contracts");
    for (const c of contracts) expect(seoPaths).toContain(`/contracts/${c.id}`);
  });
});
