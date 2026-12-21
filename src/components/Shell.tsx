import {t} from '../i18n';
import { Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { company } from "../lib/site";
import { FooterWordmark, RevealText } from "./TypeMotion";
const links = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About" },
    { to: "/sectors", label: "Sectors" },
    { to: "/services", label: "Services" },
    { to: "/projects", label: "Projects" },
    { to: "/insights", label: "Insights" },
] as const;
/** Industry Intelligence menu. Further pages (deposits, petroleum fields, research, market insights) are added here only once published. */
const intelligence = [
    { to: "/industry-intelligence/mining-petroleum-contracts", label: "Mining & Petroleum Contracts" },
] as const;
function IntelligenceMenu() {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => { if (!open) return; const off = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("pointerdown", off); document.addEventListener("keydown", off); return () => { document.removeEventListener("pointerdown", off); document.removeEventListener("keydown", off); }; }, [open]);
    return (<div ref={box} className="nav-menu relative" onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)} onMouseEnter={() => setOpen(true)} className="relative py-1 text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground">Industry Intelligence <span aria-hidden="true" className="text-[10px]">▾</span></button>
      {open && (<div className="nav-menu-panel absolute left-0 top-full z-50 min-w-64 border border-border bg-background py-2 shadow-sm">
          {intelligence.map((l) => (<Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block px-4 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "text-foreground", "aria-current": "page" }}>{l.label}</Link>))}
        </div>)}
    </div>);
}
export function Logo() {
    return (<Link to="/" className="group flex items-center gap-3 text-foreground">
      <img src="/logo.webp" width="44" height="44" alt={company.name} className="h-11 w-11 object-contain transition-transform duration-300 ease-out group-hover:scale-110 group-hover:drop-shadow-[0_0_12px_rgba(181,142,77,0.55)]"/>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-medium tracking-[0.14em] transition-colors duration-300 group-hover:text-primary">{company.shortName}</span>
        <span className="mt-1 text-[10px] tracking-[0.22em] text-muted-foreground">{company.subtitle}</span>
      </span>
    </Link>);
}
export function Header() {
    const [open, setOpen] = useState(false);
    const [solid, setSolid] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    useEffect(() => { const scroll = () => setSolid(window.scrollY > 24); scroll(); window.addEventListener('scroll', scroll, { passive: true }); return () => window.removeEventListener('scroll', scroll); }, []);
    useEffect(() => { if (!open)
        return; const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
    } }; window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape); }, [open]);
    return (<header className={`site-header sticky top-0 z-50 border-b border-border backdrop-blur-md ${solid || open ? 'is-solid' : ''}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Logo />
        <nav aria-label={t("ui_efd197f3fce4")} className="hidden items-center gap-5 lg:flex">
          {links.map((l) => (<Link key={l.to} to={l.to} activeOptions={{ exact: l.to === "/" }} className="relative py-1 text-sm text-muted-foreground transition-colors duration-300 hover:text-foreground after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full" activeProps={{ className: "text-foreground after:w-full", "aria-current":"page" }}>
              {l.label}
            </Link>))}
          <IntelligenceMenu />
          <Link to="/contact" className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/25">{t("ui_34f0efbe98d9")}</Link>
        </nav>
        <button ref={toggle} className="mobile-menu-toggle lg:hidden text-sm" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} aria-label={t("ui_57f5f5efbc59")}>{open ? "Close" : "Menu"}</button>
      </div>
      {open && (<nav id="mobile-navigation" aria-label={t("ui_058f36b25e30")} className="flex flex-col gap-4 border-t border-border px-6 py-6 lg:hidden">
          {links.map((l) => (<Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="font-display text-2xl">{l.label}</Link>))}
          <div className="flex flex-col gap-2"><span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Industry Intelligence</span>
            {intelligence.map((l) => (<Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="font-display text-xl pl-4 border-l border-border">{l.label}</Link>))}</div>
          <Link to="/contact" onClick={() => setOpen(false)} className="font-display text-2xl">Contact</Link>
        </nav>)}
    </header>);
}
export function Footer() {
    return (<footer className="border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">{company.footerTagline}</p>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          {links.map((l) => <Link key={l.to} to={l.to} className="tm-link self-start text-muted-foreground hover:text-foreground">{l.label}</Link>)}
          {intelligence.map((l) => <Link key={l.to} to={l.to} className="tm-link self-start text-muted-foreground hover:text-foreground">{l.label}</Link>)}
          <Link to="/contact" className="tm-link self-start text-muted-foreground hover:text-foreground">{t("ui_b37456c4530b")}</Link>
        </div>
        <div className="text-sm text-muted-foreground">
          <LanguageSwitcher />
          <p>{company.location}</p>
          <p className="mt-1">{company.email}</p>
          <p className="mt-3">{t("ui_4ac3285f3a90")}{new Date().getFullYear()} {company.name}</p>
          <a href="/admin" className="mt-4 inline-block text-primary">{t("ui_1663a5b525cb")}</a>
        </div>
      </div>
      <FooterWordmark name={company.shortName}/>
    </footer>);
}
export function PageHero({ eyebrow, title, text }: {
    eyebrow: string;
    title: string;
    text: string;
}) {
    return (<section className="relative overflow-hidden border-b border-border">
      <div className="grid-bg absolute inset-0 opacity-60" aria-hidden/>
      <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-24">
        <p className="eyebrow">{eyebrow}</p>
        <RevealText text={title} emphasiseLast className="mt-6 max-w-4xl font-display text-5xl leading-[1.05] tracking-tight md:text-7xl"/>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{text}</p>
      </div>
    </section>);
}
