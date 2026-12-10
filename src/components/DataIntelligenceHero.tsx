import {t} from '../i18n';
import { Link } from '@tanstack/react-router';
import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { callouts, earthTones, type EarthPalette } from './hero/strata';
import fallback from '../../data/earth-fallback.json';
import './hero/hero.css';
const EarthSection = lazy(() => import('./hero/EarthSection'));
class SceneBoundary extends Component<{
    children: ReactNode;
    onFail: () => void;
}, {
    failed: boolean;
}> {
    override state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    override componentDidCatch() { this.props.onFail(); }
    override render() { return this.state.failed ? null : this.props.children; }
}
function StaticEarth() { return <div className="hero-earth-fallback" aria-hidden="true"><img src="/images/earth-section-static.svg" alt="" width="600" height="500"/><img className="hero-surface-marker" src="/logo.webp" alt="" style={{ left: `${fallback.marker.left}%`, top: `${fallback.marker.top}%` }}/></div>; }
export function DataIntelligenceHero() {
    const heroRef = useRef<HTMLElement>(null), lineRefs = useRef<(SVGPathElement | null)[]>([]), tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [selected, setSelected] = useState(0), [motion, setMotion] = useState(false), [inView, setInView] = useState(true), [seen, setSeen] = useState(false), [visible, setVisible] = useState(true), [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [progress, setProgress] = useState(0), [palette, setPalette] = useState<EarthPalette | null>(null);
    useEffect(() => {
        const desktop = window.matchMedia('(min-width: 768px)'), reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setMotion(desktop.matches && !reduced.matches);
        update();
        desktop.addEventListener('change', update);
        reduced.addEventListener('change', update);
        const values = getComputedStyle(heroRef.current!);
        setPalette({ gold: values.getPropertyValue('--zarvan-gold').trim(), ivory: values.getPropertyValue('--zarvan-ivory').trim(), charcoal: values.getPropertyValue('--zarvan-charcoal').trim(), strata: earthTones.map(key => values.getPropertyValue(`--zarvan-${key}`).trim()) });
        const observer = new IntersectionObserver(([entry]) => { if (entry) {
            setInView(entry.isIntersecting);
            if (entry.isIntersecting)
                setSeen(true);
        } }, { threshold: 0 });
        observer.observe(heroRef.current!);
        const visibility = () => setVisible(document.visibilityState === 'visible');
        visibility();
        document.addEventListener('visibilitychange', visibility);
        return () => { observer.disconnect(); desktop.removeEventListener('change', update); reduced.removeEventListener('change', update); document.removeEventListener('visibilitychange', visibility); };
    }, []);
    useEffect(() => { let frame = 0; const update = () => { frame = 0; const max = document.documentElement.scrollHeight - window.innerHeight; setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0); }; const scroll = () => { if (!frame)
        frame = requestAnimationFrame(update); }; update(); window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('resize', scroll); return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('resize', scroll); cancelAnimationFrame(frame); }; }, []);
    const onReady = useCallback(() => setReady(true), []), onFail = useCallback(() => { setFailed(true); setReady(false); }, []);
    const useCanvas = motion && seen && !failed && palette;
    function choose(index: number) { setSelected(index); tabRefs.current[index]?.focus(); }
    return <section ref={heroRef} id="home-hero" className="advisory-hero" aria-labelledby="hero-heading">
  <svg className="hero-contours" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none">{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${790 + i * 26} -80 C ${500 + i * 35} ${30 + i * 18}, ${1180 - i * 14} ${330 + i * 8}, ${870 + i * 29} ${590 + i * 22} S ${820 + i * 35} 1000, ${1530 + i * 30} 1040`}/>)}</g></svg>
  <div className="hero-grain" aria-hidden="true"/>
  <div className="hero-layout">
   <div className="hero-copy">
    <p className="hero-kicker">{t("ui_be06d303a2e6")}<span aria-hidden="true">{t("ui_1fdf0d90c37a")}</span>{t("ui_ab22cb1a25e7")}</p>
    <h1 id="hero-heading"><span>{t("ui_4149947290b4")}</span> <span>{t("ui_7357639080d6")}</span> <span>{t("ui_145f8fb4af3a")}</span> <em>{t("ui_8a660809f974")}</em></h1>
    <p className="hero-description">{t("ui_d5ce2784bf6b")}</p>
    <div className="hero-actions"><Link to="/contact" className="hero-button hero-button-gold">{t("ui_e3bdb4b324ed")}</Link><a href="#services" className="hero-button hero-button-outline">{t("ui_2d323019d1e7")}</a></div>
   </div>
   <figure className="hero-earth" aria-label={t("ui_4132aff192cd")}>
    <p className="hero-coordinates">{t("ui_aa172b7a9dac")}</p>
    <div className="hero-earth-stage">
     {(!useCanvas || !ready) && <StaticEarth />}
     {useCanvas && <div className="hero-canvas" aria-hidden="true"><SceneBoundary onFail={onFail}><Suspense fallback={null}><EarthSection active={inView && visible} selected={selected} palette={palette} lines={lineRefs} onReady={onReady}/></Suspense></SceneBoundary></div>}
     <svg className="hero-callout-lines" viewBox="0 0 600 500" preserveAspectRatio="none" aria-hidden="true">{callouts.map((item, index) => { const [x, y] = fallback.anchors[index]!, [endX, endY] = item.end, end = endX < 100 ? endX + 115 : endX; return <path ref={node => { lineRefs.current[index] = node; }} key={item.id} className={selected === index ? 'is-selected' : ''} d={`M ${x} ${y} L ${endX < 100 ? end + 24 : end - 24} ${endY + 14} L ${end} ${endY + 14}`}/>; })}</svg>
     <div role="tablist" aria-label={t("ui_9d695ff7d40d")}>{callouts.map((item, index) => <button key={item.id} type="button" role="tab" id={`hero-tab-${item.id}`} aria-controls="hero-discipline-detail" aria-selected={selected === index} tabIndex={selected === index ? 0 : -1} ref={node => { tabRefs.current[index] = node; }} className={`hero-callout ${selected === index ? 'is-selected' : ''}`} style={{ left: `${item.end[0] / 6}%`, top: `${item.end[1] / 5}%` }} onClick={() => setSelected(index)} onKeyDown={event => { if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        choose(event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (index + (['ArrowLeft', 'ArrowUp'].includes(event.key) ? 3 : 1)) % 4);
    } }}>{item.label}</button>)}</div>
    </div>
    <figcaption className="hero-section-note">{t("ui_b73c9c85aafa")}</figcaption>
    <div role="tabpanel" id="hero-discipline-detail" tabIndex={0} aria-labelledby={`hero-tab-${callouts[selected]!.id}`} className="hero-discipline-detail">{callouts[selected]!.detail}</div>
   </figure>
  </div>
  <div className={`hero-depth-ruler ${inView ? '' : 'is-hidden'}`} role="progressbar" aria-label={t("ui_b49708f8f170")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-valuetext={`${Math.round(progress * 100)} percent of page scrolled`}><span>{t("ui_d78b9b913074")}</span><div className="hero-depth-track"><i style={{ transform: `scaleY(${progress})` }}/></div><small>{t("ui_bbf138958dbe")}</small></div>
 </section>;
}
