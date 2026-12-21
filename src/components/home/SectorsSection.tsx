import {Link} from '@tanstack/react-router';
import {Pumpjack} from '../pumpjack/Pumpjack';
import {t} from '../../i18n';
import { homeSectors } from './home-content';
import { PhotoSlot } from './PhotoSlot';
import { useReveal } from './useHomeMotion';
function Lifecycle({ stages, name }: {
    stages: string[];
    name: string;
}) { const reveal = useReveal(); return <div ref={reveal.ref} className={`hp-lifecycle hp-reveal ${reveal.revealed ? 'is-revealed' : ''}`}><svg viewBox="0 0 560 130" role="img" aria-label={`${name} lifecycle: ${stages.join(', ')}`}><g className="hp-svg-lines" fill="none"><path pathLength={1} d="M40 65H520"/>{stages.map((stage, index) => <g key={stage}><circle cx={40 + index * 120} cy="65" r="5"/><path pathLength={1} d={index % 2 ? `M${40 + index * 120} 60V41` : `M${40 + index * 120} 70V89`}/></g>)}</g><g className="hp-svg-labels">{stages.map((stage, index) => <text key={stage} x={40 + index * 120} y={index % 2 ? 30 : 108} textAnchor={index === 0 ? 'start' : index === stages.length - 1 ? 'end' : 'middle'} style={{ animationDelay: `${index * .12}s` }}>{stage}</text>)}</g></svg></div>; }
export function SectorsSection() { return <section className="hp-section hp-ivory hp-sectors" aria-labelledby="hp-sectors-title"><div className="hp-container"><div className="hp-sectors-heading"><p className="hp-label">{t("ui_b73f7214e5af")}</p><h2 id="hp-sectors-title">{t("ui_efd5490350c7")}<br /><em>{t("ui_116fbecf2827")}</em></h2></div><div className="hp-sector-panels">{homeSectors.map((sector, index) => <article key={sector.name} className={`hp-sector-panel hp-sector-${index}`}><div className="hp-sector-photo">{sector.name==='Oil & Gas'?<Pumpjack compact/>:<PhotoSlot label={sector.photo} reference={sector.reference}/>}</div><div className="hp-sector-content"><h3>{sector.name==='Oil & Gas'?<Link to="/sectors/oil-gas">{sector.name}</Link>:sector.name}</h3><Lifecycle name={sector.name} stages={sector.stages}/><p className="hp-lifecycle-caption">{sector.caption}</p><h4 className="hp-label">{t("ui_3ac06c73794b")}</h4><ul>{sector.problems.map(problem => <li key={problem}>{problem}</li>)}</ul></div></article>)}</div></div></section>; }
