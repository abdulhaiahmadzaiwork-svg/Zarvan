import {t} from '../../i18n';
import { useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { homeServices } from './home-content';
import { ServiceDiagram } from './ServiceDiagram';
import { useHomeMotion } from './useHomeMotion';
export function ServicesSection() {
    const [active, setActive] = useState(0);
    const panel = useRef<HTMLDivElement>(null);
    const reduced = useHomeMotion();
    const service = homeServices[active]!;
    function choose(index: number) { setActive(index); if (matchMedia('(max-width: 767px)').matches)
        panel.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' }); }
    return <section id="services" className="hp-services" aria-labelledby="hp-services-title"><div className="hp-container hp-service-layout"><div className="hp-service-list-pane"><p className="hp-label">{t("ui_5cbd58404686")}</p><h2 id="hp-services-title">{t("ui_b61cce5c93b5")}<br /><em>{t("ui_9a0844604efe")}</em></h2><p className="hp-service-instruction">{t("ui_0a6a271cf9c0")}</p><ol className="hp-service-list">{homeServices.map((item, index) => <li key={item.slug} className={index === active ? 'is-active' : ''} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)}><button type="button" className="hp-service-select" aria-pressed={index === active} aria-controls="hp-service-preview" onClick={() => choose(index)}><span className="hp-service-number">{item.n}</span><span>{item.title}</span></button><Link to="/services/$slug" params={{ slug: item.slug }} className="hp-service-scope" aria-label={`View ${item.title}`}>{t("ui_4651a34e4df9")}</Link></li>)}</ol></div><div className="hp-service-detail-pane hp-dark"><div className="hp-service-preview" id="hp-service-preview" ref={panel} tabIndex={0} aria-label={`${service.title} preview`}><p className="hp-label">{t("ui_969f272bd657")}{service.n}</p><h3>{service.title}</h3><p className="hp-service-summary">{service.summary}</p><ServiceDiagram key={service.slug} index={active}/><Link to="/services/$slug" params={{ slug: service.slug }} className="hp-service-detail-link">{t("ui_65287501abdc")}</Link></div></div></div></section>;
}
