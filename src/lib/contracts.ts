import contractsData from "../../data/contracts.json";
import { insights } from "./site";

export type Contract = (typeof contractsData.records)[number];
export type MineralKey = "oil" | "gas" | "au" | "fe" | "cu" | "pm" | "talc" | "ba" | "coal" | "svc";
export type Family = "Petroleum" | "Metallic" | "Non-metallic" | "Coal" | "Petroleum services";

/** Specimen colours: each is taken from the mineral's own appearance, not from the brand palette. */
export const MINERALS: Record<MineralKey, { name: string; family: Family; basis: string; hex: string; light?: boolean }> = {
  oil: { name: "Crude oil", family: "Petroleum", basis: "Waxy northern crude, deep umber", hex: "#4A3426" },
  gas: { name: "Natural gas", family: "Petroleum", basis: "Blue of a clean gas flame", hex: "#5F87A6" },
  au: { name: "Gold", family: "Metallic", basis: "Native gold", hex: "#C49A2C", light: true },
  fe: { name: "Iron ore", family: "Metallic", basis: "Haematite, reddish streak", hex: "#8E3B2E" },
  cu: { name: "Copper", family: "Metallic", basis: "Malachite green", hex: "#2F7D6B" },
  pm: { name: "Polymetallic", family: "Metallic", basis: "Bornite tarnish", hex: "#6A5A7C" },
  talc: { name: "Talc", family: "Non-metallic", basis: "Soapstone", hex: "#9DB5A0", light: true },
  ba: { name: "Barite", family: "Non-metallic", basis: "Tabular barite, rose cream", hex: "#CDB9A2", light: true },
  coal: { name: "Coal", family: "Coal", basis: "Bituminous coal, black with a vitreous lustre", hex: "#2A2C30" },
  svc: { name: "Petroleum services", family: "Petroleum services", basis: "Steel and process plant", hex: "#7C7F78" },
};

export const FAMILIES: Family[] = ["Petroleum", "Metallic", "Non-metallic", "Coal", "Petroleum services"];

export const contracts: Contract[] = contractsData.records;
export const contractsCompiled = contractsData.compiled;

export const mineralOf = (c: Contract) => MINERALS[c.mineral as MineralKey] ?? MINERALS.svc;

/** Turns research placeholders into reader-facing text without hiding that the figure is missing. */
export function shown(value: string | number | null | undefined, unit = ""): string {
  if (value === null || value === undefined || value === "") return "Not disclosed";
  if (typeof value === "number") return value.toLocaleString("en-GB") + unit;
  return /^\[MISSING/.test(value) ? "Not disclosed" : value;
}

export const isMissing = (value: unknown) => value === null || value === undefined || (typeof value === "string" && /^\[MISSING/.test(value));

export function money(c: Contract): string {
  if (c.value_usd) {
    const m = c.value_usd / 1e6;
    return "US$" + (m >= 100 ? Math.round(m) : m >= 1 ? m.toFixed(m >= 10 ? 1 : 2) : m.toFixed(2)) + "m";
  }
  return shown(c.value_original);
}

export function formatDate(iso: string): string {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1] ?? ""} ${y}`;
}

export const slugOf = (c: Contract) => c.id;
export const findContract = (slug: string) => contracts.find((c) => c.id === slug);

/** A contract links to its Insights report once one is published with a matching contract_id. */
export function reportFor(c: Contract) {
  return insights.find((item) => (item as { contract_id?: string }).contract_id === c.id);
}

/** Short place label for the core tray. */
export const placeOf = (c: Contract) => (c.province.split(/[;(]/)[0] ?? c.province).trim().replace("Amu Darya basin", "Amu Darya");

export function totals() {
  const usd = contracts.reduce((sum, c) => sum + (c.value_usd ?? 0), 0);
  const provinces = new Set(contracts.flatMap((c) => c.province_codes));
  return { count: contracts.length, usd, provinces: provinces.size, first: contracts[contracts.length - 1]?.signed ?? "", last: contracts[0]?.signed ?? "" };
}
