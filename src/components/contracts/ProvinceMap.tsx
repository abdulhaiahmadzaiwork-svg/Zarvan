import { Link } from "@tanstack/react-router";
import geo from "./afghanistan-provinces.json";
import type { Contract, MineralKey } from "../../lib/contracts";
import { MINERALS } from "../../lib/contracts";

type Province = { d: string; x: number; y: number; name: string };
const provinces = geo.provinces as Record<string, Province>;

/** Province map: provinces holding a contract are shaded, and each contract is a specimen dot placed around the province label point. */
export function ProvinceMap({ items, highlight, single }: { items: Contract[]; highlight?: string; single?: boolean }) {
  const byProvince = new Map<string, Contract[]>();
  for (const c of items) for (const code of c.province_codes) byProvince.set(code, [...(byProvince.get(code) ?? []), c]);
  return (
    <figure className="ct-map">
      <svg viewBox="0 0 1000 780" role="img" aria-label={`Map of Afghanistan's provinces. ${[...byProvince.keys()].map((k) => `${provinces[k]?.name ?? k}: ${byProvince.get(k)?.length ?? 0}`).join(", ")}.`}>
        <g className="ct-prov">
          {Object.entries(provinces).map(([code, p]) => (
            <path key={code} d={p.d} fillRule="evenodd" className={byProvince.has(code) ? "has" : undefined}/>
          ))}
        </g>
        <path d={geo.outline} className="ct-outline" fillRule="evenodd"/>
        {[...byProvince.entries()].map(([code, list]) => {
          const p = provinces[code];
          if (!p) return null;
          return (
            <g key={code}>
              {list.map((c, i) => {
                const a = list.length === 1 ? 0 : (i / list.length) * Math.PI * 2 - Math.PI / 2;
                const r = list.length === 1 ? 0 : 15;
                const m = MINERALS[c.mineral as MineralKey];
                const on = highlight === c.id;
                return (
                  <Link key={c.id} to="/contracts/$slug" params={{ slug: c.id }} aria-label={`${m.name}, ${c.title}`}>
                    <circle cx={p.x + Math.cos(a) * r} cy={p.y + Math.sin(a) * r} r={on ? 13 : 10} fill={m.hex} className={`ct-pin${on ? " on" : ""}`}><title>{`${m.name}: ${c.title}`}</title></circle>
                  </Link>
                );
              })}
              <text x={p.x} y={p.y + (list.length > 1 ? 40 : 30)} className="ct-plabel" textAnchor="middle">{p.name}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="ct-caption">Province boundaries: geoBoundaries (public domain), generalised. Dots show the province named in the source, not the site of the mine.{single ? "" : " The Zamarudsai facility is not placed because the source names no province."}</figcaption>
    </figure>
  );
}
