import type { ReactElement } from "react";
import type { MineralKey } from "../../lib/contracts";
import { MINERALS } from "../../lib/contracts";

/** Specimen drawings on a 100 x 100 box, lit from the upper left. */
const SHAPES: Record<MineralKey, (c: string) => ReactElement> = {
  oil: (c) => (<><path d="M50 8C38 30 24 46 24 64a26 26 0 0 0 52 0C76 46 62 30 50 8z" fill={c}/><path d="M50 8c4 8 10 17 15 26-6-3-14-3-20 1z" fill="#fff" opacity=".22"/><ellipse cx="40" cy="62" rx="5" ry="10" fill="#fff" opacity=".25"/></>),
  gas: (c) => (<><path d="M50 10c10 18 28 30 28 52a28 28 0 0 1-56 0c0-12 6-20 12-26 0 10 4 16 10 18-2-18 2-32 6-44z" fill={c}/><path d="M50 52c6 6 12 12 12 20a12 12 0 0 1-24 0c0-8 6-14 12-20z" fill="#fff" opacity=".35"/></>),
  au: (c) => (<><path d="M20 60c-4-14 8-28 20-30 6-12 24-14 32-4 12 2 18 16 12 28 4 10-6 22-18 20-8 8-24 8-32-2-10 0-16-6-14-12z" fill={c}/><path d="M28 46c6-10 16-14 26-12-8 4-14 10-18 18z" fill="#fff" opacity=".45"/><path d="M50 78c10 2 22-2 28-12-2 10-12 18-28 12z" fill="#000" opacity=".2"/></>),
  fe: (c) => (<><circle cx="36" cy="56" r="20" fill={c}/><circle cx="62" cy="44" r="22" fill={c}/><circle cx="62" cy="70" r="16" fill={c}/><circle cx="55" cy="36" r="7" fill="#fff" opacity=".22"/><circle cx="30" cy="48" r="5" fill="#fff" opacity=".2"/><path d="M48 84c12 4 26-2 30-14-6 6-16 8-30 14z" fill="#000" opacity=".25"/></>),
  cu: (c) => (<><path d="M18 70c0-24 16-44 34-44s30 18 30 40c-6 10-20 16-34 16S18 80 18 70z" fill={c}/><path d="M30 58c4-10 12-18 22-20M30 70c6-12 16-20 30-22M40 80c6-10 16-16 30-16" stroke="#fff" strokeWidth="2.2" fill="none" opacity=".35"/></>),
  pm: (c) => (<><path d="M24 38l26-14 26 14v30L50 82 24 68z" fill={c}/><path d="M24 38l26 14 26-14-26-14z" fill="#fff" opacity=".28"/><path d="M50 52v30l26-14V38z" fill="#000" opacity=".22"/></>),
  talc: (c) => (<><g fill={c}><ellipse cx="50" cy="70" rx="32" ry="9"/><ellipse cx="48" cy="60" rx="30" ry="8"/><ellipse cx="52" cy="50" rx="28" ry="8"/><ellipse cx="49" cy="40" rx="24" ry="7"/></g><ellipse cx="44" cy="38" rx="12" ry="3" fill="#fff" opacity=".5"/><ellipse cx="50" cy="73" rx="30" ry="5" fill="#000" opacity=".12"/></>),
  ba: (c) => (<><path d="M14 62l28-30 18 6-26 34z" fill={c}/><path d="M40 70l30-34 16 8-28 32z" fill={c}/><path d="M14 62l28-30 6 2-27 31z" fill="#fff" opacity=".4"/><path d="M58 76l28-32v6L60 80z" fill="#000" opacity=".18"/></>),
  coal: (c) => (<><path d="M16 64l10-26 24-12 26 8 10 24-14 18-30 4z" fill={c}/><path d="M26 38l24-12 4 18-20 10z" fill="#fff" opacity=".22"/><path d="M54 44l22-10 10 24-22 2z" fill="#fff" opacity=".1"/><path d="M42 80l30-4 14-18-22 2z" fill="#000" opacity=".3"/></>),
  svc: (c) => (<><rect x="16" y="46" width="68" height="30" rx="3" fill={c}/><rect x="24" y="24" width="14" height="22" fill={c}/><circle cx="62" cy="40" r="10" fill={c}/><rect x="16" y="46" width="68" height="6" fill="#fff" opacity=".25"/><path d="M24 62h52" stroke="#000" strokeWidth="2" opacity=".25"/></>),
};

export function MineralGlyph({ mineral, className, colour }: { mineral: MineralKey; className?: string; colour?: string }) {
  return (<svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">{SHAPES[mineral](colour ?? MINERALS[mineral].hex)}</svg>);
}
