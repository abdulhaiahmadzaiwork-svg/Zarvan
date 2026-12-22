// @vitest-environment node
import { describe, it, expect, vi, beforeAll } from "vitest";
import geo from "../../data/register/provinces-geometry.json";
import commodities from "../../data/register/commodities.json";
import recorded from "../../data/register/contracts.json";
import recordedCompanies from "../../data/register/companies.json";

type Lib = typeof import("../lib/register");
let lib: Lib;
beforeAll(async () => {
  vi.stubEnv("VITE_REGISTER_SAMPLE", "true");
  vi.resetModules();
  lib = await import("../lib/register");
});

describe("Contract register sample dataset (QA checklist, section 26)", () => {
  it("loads the sample only when the preview flag is set", () => { expect(lib.isSample).toBe(true); });
  it("has 190 unique contracts: 180 mining and 10 petroleum", () => {
    const o = lib.overview(lib.contracts);
    expect(new Set(lib.contracts.map((c) => c.id)).size).toBe(190);
    expect(o.total).toBe(190); expect(o.mining).toBe(180); expect(o.petroleum).toBe(10);
  });
  it("uses 17 commodities and 193 province associations without inflating the national total", () => {
    const o = lib.overview(lib.contracts);
    expect(o.commodities).toBe(17);
    expect(o.provinceLinks).toBe(193);
    const sumByProvince = [...lib.countBy(lib.contracts, (c) => c.provinces).values()].reduce((a, b) => a + b, 0);
    expect(sumByProvince).toBe(193);
    expect(o.total).toBe(190);
  });
  it("makes all 34 provinces available to the map and matrix", () => {
    expect(lib.provinces).toHaveLength(34);
    expect(Object.keys(geo.provinces)).toHaveLength(34);
  });
  it("filters, searches and combines filters", () => {
    const f = lib.emptyFilters();
    expect(lib.filterContracts({ ...f, sector: ["Petroleum"] })).toHaveLength(10);
    const gold = lib.filterContracts({ ...f, commodity: ["gold"] });
    expect(gold.every((c) => c.commodities.includes("gold"))).toBe(true);
    const one = lib.contracts[42]!;
    expect(lib.filterContracts({ ...f, q: one.ref! }).map((c) => c.id)).toContain(one.id);
    const p = one.provinces[0]!;
    const both = lib.filterContracts({ ...f, province: [p], sector: [one.sector] });
    expect(both.every((c) => c.provinces.includes(p) && c.sector === one.sector)).toBe(true);
    expect(lib.filterContracts({ ...f, q: "no such contract zzz" })).toHaveLength(0);
  });
  it("round-trips filters through the shareable URL", () => {
    const f = { ...lib.emptyFilters(), q: "talc", province: ["AF-NAN", "AF-KAB"], sector: ["Mining"] };
    const s = lib.validateRegisterSearch(lib.searchFromFilters(f) as Record<string, unknown>);
    expect(lib.filtersFromSearch(s)).toEqual(f);
    expect(lib.validateRegisterSearch({ per: "75", page: "0" })).toEqual({});
  });
  it("never adds other currencies or contract prices to the US$ commitment total", () => {
    const o = lib.overview(lib.contracts);
    const usd = lib.contracts.filter((c) => c.investment?.currency === "USD" && c.investment.basis === "commitment");
    expect(o.investmentRecords).toBe(usd.length);
    expect(o.investmentUsd).toBe(usd.reduce((s, c) => s + c.investment!.amount, 0));
  });
});

describe("Recorded register data", () => {
  const ids = new Set(commodities.commodities.map((c) => c.id));
  const companies = new Set(recordedCompanies.companies.map((c) => c.id));
  const recs = recorded.records as unknown as { id: string; commodities: string[]; provinces: string[]; contractors: string[]; sources: { url: string }[] }[];
  it("has unique ids and valid references", () => {
    expect(new Set(recs.map((r) => r.id)).size).toBe(recs.length);
    for (const r of recs) {
      for (const k of r.commodities) expect(ids.has(k), `${r.id} commodity ${k}`).toBe(true);
      for (const p of r.provinces) expect(p in geo.provinces, `${r.id} province ${p}`).toBe(true);
      for (const c of r.contractors) expect(companies.has(c), `${r.id} company ${c}`).toBe(true);
      expect(r.sources.length, `${r.id} sources`).toBeGreaterThan(0);
    }
  });
  it("gives every commodity one fixed colour", () => {
    expect(new Set(commodities.commodities.map((c) => c.colour)).size).toBe(commodities.commodities.length);
  });
});
