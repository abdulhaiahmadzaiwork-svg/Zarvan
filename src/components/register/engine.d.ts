export type EngineRecord = {
  id: string; ref: string | null; name: string; sec: "M" | "P"; type: string; com: string[]; prov: string[]; dist: string[];
  block: string | null; basin: string | null; cos: string[]; op: string | null; sig: string; eff: string | null; exp: string | null;
  term: number | null; expl: string | null; status: string | null; area: number | null;
  inv: { amount: number; currency: string; basis: string } | null; royalty: string | null; tech: string | null; emp: string | null; social: string | null;
  hist: { date: string; event: string }[]; src: { url: string | null; title?: string | null; issuer?: string | null }[];
  auth: string; method: string | null; ver: string; pub: Record<string, string> | null; notes: string[]; epsc?: Record<string, unknown> | null;
};
export type EngineOptions = {
  D: EngineRecord[];
  G: { p: Record<string, [string, string, number, number]>; o: string };
  C: { g: { id: string; name: string }[]; c: { id: string; name: string; group: string; colour: string }[] };
  updated: string; sample: boolean; disclaimer: string; verification: Record<string, string>;
  path: string; location: () => { pathname: string; search: string }; subscribe: (fn: () => void) => () => void;
  push: (url: string) => void; replace: (url: string) => void; go: (href: string) => void;
  enquiryHref: (r: EngineRecord) => string;
};
export function mountRegister(root: HTMLElement, opts: EngineOptions): () => void;
