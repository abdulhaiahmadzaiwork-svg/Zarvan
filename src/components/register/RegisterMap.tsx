import { useEffect, useMemo, useRef, useState } from "react";
import type { Contract } from "../../lib/register";
import { commodityColour, commodityName, countBy, countryOutline, provinces } from "../../lib/register";

export type MapView = "all" | "mining" | "petroleum" | "status";
const FULL = { x: 0, y: 0, w: 1000, h: 780 };
const STEPS = ["0", "1–2", "3–5", "6–9", "10–15", "16 or more"];
const bin = (n: number) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : n <= 15 ? 4 : 5);
const BASE = ["#F3F0E8", "#E4DAC4", "#CDB98F", "#AE9461", "#86703F", "#5A4A29"];
const tint = (c: string, i: number) => (i === 0 ? BASE[0]! : `color-mix(in srgb, ${c} ${[0, 22, 42, 62, 82, 100][i]}%, #F3F0E8)`);

/**
 * Province map. Provinces are shaded by the number of matching contracts named in each province.
 * Contracts are never drawn at province centroids: the register does not hold contract locations.
 * Future layers (licence boundaries, blocks, KML/GeoJSON) attach as extra <g> groups once authorised data exists.
 */
export function RegisterMap({ list, selected, onSelect, view, statuses, statusFilter, onStatus, onView, singleCommodity }: {
  list: Contract[]; selected: string | null; onSelect: (code: string | null) => void;
  view: MapView; onView: (v: MapView) => void; statuses: string[]; statusFilter: string; onStatus: (s: string) => void;
  singleCommodity: string | null;
}) {
  const shown = useMemo(() => list.filter((c) => view === "all" || view === "status" ? (view !== "status" || !statusFilter || (c.status ?? "Not recorded") === statusFilter) : c.sector === (view === "mining" ? "Mining" : "Petroleum")), [list, view, statusFilter]);
  const counts = useMemo(() => countBy(shown, (c) => c.provinces), [shown]);
  const [vb, setVb] = useState(FULL);
  const [hover, setHover] = useState<{ code: string; x: number; y: number } | null>(null);
  const [full, setFull] = useState(false);
  const [hl, setHl] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef<{ x: number; y: number; vb: typeof FULL; dist?: number | undefined; moved: boolean } | null>(null);
  const colour = (i: number) => (singleCommodity ? tint(commodityColour(singleCommodity), i) : BASE[i]!);
  const zoomed = vb.w < FULL.w - 1;

  const zoom = (factor: number, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2) => setVb((v) => {
    const w = Math.min(FULL.w, Math.max(160, v.w * factor)), h = (w / FULL.w) * FULL.h;
    const x = Math.min(FULL.w - w, Math.max(0, cx - ((cx - v.x) / v.w) * w)), y = Math.min(FULL.h - h, Math.max(0, cy - ((cy - v.y) / v.h) * h));
    return { x, y, w, h };
  });
  const toSvg = (cx: number, cy: number) => { const r = svg.current!.getBoundingClientRect(); return { x: vb.x + ((cx - r.left) / r.width) * vb.w, y: vb.y + ((cy - r.top) / r.height) * vb.h }; };

  useEffect(() => { const exit = () => { if (!document.fullscreenElement) setFull(false); }; document.addEventListener("fullscreenchange", exit); return () => document.removeEventListener("fullscreenchange", exit); }, []);
  useEffect(() => { if (!full) return; const esc = (e: KeyboardEvent) => { if (e.key === "Escape") toggleFull(false); }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); });
  useEffect(() => { const el = svg.current; if (!el) return; const wheel = (e: WheelEvent) => { if (!(e.ctrlKey || e.metaKey || full)) return; e.preventDefault(); const p = toSvg(e.clientX, e.clientY); zoom(e.deltaY > 0 ? 1.2 : 1 / 1.2, p.x, p.y); }; el.addEventListener("wheel", wheel, { passive: false }); return () => el.removeEventListener("wheel", wheel); });

  function toggleFull(on = !full) {
    const el = box.current; if (!el) return;
    if (on && el.requestFullscreen) el.requestFullscreen().catch(() => undefined);
    else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    setFull(on);
  }
  const down = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    drag.current = { x: e.clientX, y: e.clientY, vb, moved: false, dist: pts.length === 2 ? Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y) : undefined };
  };
  const move = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !drag.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()], d = drag.current, r = svg.current!.getBoundingClientRect();
    if (pts.length === 2 && d.dist) {
      const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y); d.moved = true;
      const mid = toSvg((pts[0]!.x + pts[1]!.x) / 2, (pts[0]!.y + pts[1]!.y) / 2);
      zoom(d.dist / dist, mid.x, mid.y); d.dist = dist; return;
    }
    const dx = ((e.clientX - d.x) / r.width) * d.vb.w, dy = ((e.clientY - d.y) / r.height) * d.vb.h;
    if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 6) d.moved = true;
    if (zoomed && d.moved) setVb({ ...d.vb, x: Math.min(FULL.w - d.vb.w, Math.max(0, d.vb.x - dx)), y: Math.min(FULL.h - d.vb.h, Math.max(0, d.vb.y - dy)) });
  };
  const up = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); if (!pointers.current.size) setTimeout(() => (drag.current = null), 0); };
  const click = (code: string) => { if (drag.current?.moved) return; onSelect(selected === code ? null : code); };
  const labelSize = Math.max(9, 12 * (vb.w / FULL.w) * 1.4);
  const sel = selected ? provinces.find((p) => p.code === selected) : null;

  return (
    <div ref={box} className={`rg-map${full ? " is-full" : ""}`}>
      <div className="rg-map-bar">
        <label className="rg-inline">
          <span className="sr-only">Map view</span>
          <select value={view} onChange={(e) => onView(e.target.value as MapView)}>
            <option value="all">All contracts</option>
            <option value="mining">Mining contracts</option>
            <option value="petroleum">Petroleum contracts</option>
            <option value="status">By contract status</option>
          </select>
        </label>
        {view === "status" ? (
          <label className="rg-inline"><span className="sr-only">Status</span>
            <select value={statusFilter} onChange={(e) => onStatus(e.target.value)}>
              <option value="">Any status</option>
              {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        ) : null}
        <div className="rg-map-tools" role="group" aria-label="Map controls">
          <button type="button" className="rg-btn" onClick={() => zoom(1 / 1.4)} aria-label="Zoom in">+</button>
          <button type="button" className="rg-btn" onClick={() => zoom(1.4)} aria-label="Zoom out" disabled={!zoomed}>−</button>
          <button type="button" className="rg-btn" onClick={() => setVb(FULL)} disabled={!zoomed}>Reset</button>
          <button type="button" className="rg-btn" onClick={() => toggleFull()} aria-pressed={full}>{full ? "Exit full screen" : "Full screen"}</button>
        </div>
      </div>
      <div className="rg-map-stage">
        <svg ref={svg} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="group" aria-label={`Map of Afghanistan's 34 provinces, shaded by number of contracts${singleCommodity ? ` for ${commodityName(singleCommodity)}` : ""}`}
          className={zoomed ? "is-zoomed" : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={(e) => { up(e); setHover(null); }}>
          <g>
            {provinces.map((p) => {
              const n = counts.get(p.code) ?? 0;
              return (
                <path key={p.code} d={p.d} fillRule="evenodd" fill={colour(bin(n))} className={`rg-prov${selected === p.code ? " is-sel" : ""}${hl !== null && bin(n) !== hl ? " is-dim" : ""}`}
                  tabIndex={0} role="button" aria-pressed={selected === p.code} aria-label={`${p.name}: ${n} contract${n === 1 ? "" : "s"}`}
                  onClick={() => click(p.code)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(selected === p.code ? null : p.code); } }}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") { const r = box.current!.getBoundingClientRect(); setHover({ code: p.code, x: e.clientX - r.left, y: e.clientY - r.top }); } }}
                  onPointerMove={(e) => { if (e.pointerType === "mouse") { const r = box.current!.getBoundingClientRect(); setHover({ code: p.code, x: e.clientX - r.left, y: e.clientY - r.top }); } }} />
              );
            })}
          </g>
          {sel ? <path d={sel.d} fillRule="evenodd" className="rg-prov-outline" /> : null}
          <path d={countryOutline} fillRule="evenodd" className="rg-country" />
          <g className="rg-labels" aria-hidden="true">
            {provinces.map((p) => {
              const n = counts.get(p.code) ?? 0;
              return (
                <g key={p.code}>
                  {n ? <text x={p.x} y={p.y + labelSize * 0.35} className="rg-count" style={{ fontSize: labelSize * 1.15 }} fill={bin(n) >= 4 ? "#fff" : "#1F2421"}>{n}</text> : null}
                  {(n || selected === p.code) && vb.w < 1001 ? <text x={p.x} y={p.y + labelSize * 1.6} className="rg-pname" style={{ fontSize: labelSize * 0.82 }}>{p.name}</text> : null}
                </g>
              );
            })}
          </g>
        </svg>
        {hover ? (<div className="rg-tip" style={{ left: hover.x, top: hover.y }} role="presentation"><b>{provinces.find((p) => p.code === hover.code)?.name}</b><span>{counts.get(hover.code) ?? 0} contracts</span></div>) : null}
      </div>
      <div className="rg-legend" aria-label="Legend: number of contracts per province">
        {STEPS.map((t, i) => <button type="button" key={t} aria-pressed={hl === i} onClick={() => setHl(hl === i ? null : i)} onMouseEnter={() => setHl(i)} onMouseLeave={() => setHl(null)} title="Highlight provinces in this range"><i style={{ background: colour(i) }} />{t}</button>)}
        {selected ? <button type="button" className="rg-link" onClick={() => onSelect(null)}>Clear province</button> : null}
      </div>
    </div>
  );
}
