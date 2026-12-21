import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import type { Contract, MineralKey } from "../../lib/contracts";
import { MINERALS, formatDate, placeOf } from "../../lib/contracts";

const MAX_TERM = 30;

/** Every contract as a length of drill core in a core box: colour is the mineral, length is the term. */
export function CoreTray({ items }: { items: Contract[] }) {
  return (
    <figure className="ct-tray-wrap">
      <div className="ct-tray" role="list" aria-label="Contracts drawn as drill core. Length shows the contract term in years.">
        <div className="ct-tray-head" aria-hidden="true"><span>Box 1 · 2026</span><span>term, years</span></div>
        {items.map((c) => {
          const m = MINERALS[c.mineral as MineralKey];
          const term = c.term_years;
          const width = term ? Math.max((term / MAX_TERM) * 100, 6) : 10;
          const label = `${m.name}, ${c.title}, ${placeOf(c)}, signed ${formatDate(c.signed)}, ${term ? `${term}-year term` : "term not disclosed"}`;
          return (
            <div className="ct-row" role="listitem" key={c.id}>
              <span className="ct-place" aria-hidden="true">{placeOf(c)}</span>
              <div className="ct-slot">
                <Link to="/contracts/$slug" params={{ slug: c.id }} aria-label={label}
                  className={`ct-core${m.light ? " is-light" : ""}${term ? "" : " is-broken"}`}
                  style={{ "--c": m.hex, width: `calc(${width}% - 6px)` } as CSSProperties}>
                  {term ? Array.from({ length: Math.floor(term / 6) }, (_, i) => (<i key={i} style={{ left: `${((i + 1) * 6 / term) * 100}%` }}/>)) : null}
                  {width > 24 ? <span>{m.name}</span> : null}
                </Link>
              </div>
            </div>
          );
        })}
        <div className="ct-row ct-scale" aria-hidden="true"><span/><div><span>0</span><span>10</span><span>20</span><span>30</span></div></div>
      </div>
      <figcaption className="ct-caption">Where a source gives no term, the piece is drawn short with a broken end, like an uncored interval.</figcaption>
    </figure>
  );
}
