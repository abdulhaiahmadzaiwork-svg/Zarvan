import {t} from '../../i18n';
import { Link } from '@tanstack/react-router';
import type { Service } from '../../lib/site';
import { ServiceDiagram } from './ServiceDiagram';
import { homeServices } from './home-content';
import './home.css';
export function HomeServiceDetail({ service }: {
    service: Service;
}) { const index = homeServices.findIndex(item => item.slug === service.slug); return <div className="home-sections"><section className="hp-section hp-dark"><div className="hp-container hp-service-page-heading"><div><p className="hp-label">{t("ui_0069207a3065")}{service.n}</p><h1>{service.title}</h1><p>{service.summary}</p><Link to="/contact" className="hp-service-detail-link">{t("ui_46e193385f8e")}</Link></div><ServiceDiagram index={index}/></div></section><section className="hp-section hp-ivory"><div className="hp-container hp-service-page-body"><div><p className="hp-label">{t("ui_4651a34e4df9")}</p><h2>{t("ui_476a6a6b3caa")}<br />{t("ui_4af22d3fc5f0")}</h2><p>{service.intro}</p></div><div><h3>{t("ui_ce8a2433f8f2")}</h3><ul>{service.points.map(point => <li key={point}>{point}</li>)}</ul><h3>{t("ui_208ceeb39d8f")}</h3><ul>{service.deliverables.map(point => <li key={point}>{point}</li>)}</ul><p>{t("ui_47924a0aa885")}</p></div></div></section></div>; }
