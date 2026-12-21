import {t} from '../i18n';
import { Link, useRouterState } from '@tanstack/react-router';
import { homeServices } from './home/home-content';
import { services, insights } from '../lib/site';
import { contracts } from '../lib/register';
const labels: Record<string, string> = { 'oil-gas':'Oil & Gas','mining-minerals':'Mining & Minerals',about: 'About', sectors: 'Sectors', services: 'Services', projects: 'Projects', insights: 'Insights', contracts: 'Contracts', 'industry-intelligence': 'Industry Intelligence', 'mining-petroleum-contracts': 'Mining & Petroleum Contracts', contact: 'Contact' };
export function Breadcrumbs() {
    const pathname = useRouterState({ select: s => s.location.pathname });
    const parts = pathname.split('/').filter(Boolean);
    if (!parts.length)
        return null;
    const title = (slug: string) => labels[slug] || homeServices.find(s => s.slug === slug)?.title || services.find(s => s.slug === slug)?.title || insights.find(s => s.slug === slug)?.title || contracts.find(c => c.id === slug)?.name || slug.replaceAll('-', ' ');
    return <nav aria-label={t("ui_c766e665183d")} className="breadcrumbs"><ol><li><Link to="/">{t("ui_70f8bb9a8a53")}</Link></li>{parts.map((part, i) => <li key={part}>{i < parts.length - 1 ? <a href={`/${parts.slice(0, i + 1).join('/')}`}>{title(part)}</a> : <span aria-current="page">{title(part)}</span>}</li>)}</ol></nav>;
}
