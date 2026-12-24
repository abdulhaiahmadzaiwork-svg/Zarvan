import type { EngineOptions, EngineRecord } from "./engine";
import { commodities, companyName, contracts, countryOutline, groups, provinces, verificationLabel, type Contract } from "../../lib/register";

/** The engine works on compact records; this is the only place that maps the register schema onto them. */
export function toEngineRecord(c: Contract): EngineRecord {
  const epsc = (c as Contract & { epsc?: Record<string, unknown> }).epsc ?? null;
  return {
    id: c.id, ref: c.ref, name: c.name, sec: c.sector === "Petroleum" ? "P" : "M", type: c.type, com: c.commodities, prov: c.provinces, dist: c.districts,
    block: c.block, basin: c.basin, cos: c.contractors.map(companyName), op: c.operator ? companyName(c.operator) : null,
    sig: c.dates.signature, eff: c.dates.effective, exp: c.dates.expiry, term: c.term_years, expl: c.exploration_period, status: c.status, area: c.area_km2,
    inv: c.investment, royalty: c.royalty, tech: c.technical, emp: c.employment, social: c.social_commitment, hist: c.history,
    src: c.sources, auth: c.awarding_authority, method: c.award_method, ver: c.verification.status, epsc, pub: c.as_listed ?? null, notes: c.data_notes ?? [],
  };
}

export const engineData = (): Pick<EngineOptions, "D" | "G" | "C" | "verification"> => ({
  D: contracts.map(toEngineRecord),
  G: { p: Object.fromEntries(provinces.map((p) => [p.code, [p.name, p.d, p.x, p.y] as [string, string, number, number]])), o: countryOutline },
  C: { g: groups, c: commodities },
  verification: verificationLabel,
});
