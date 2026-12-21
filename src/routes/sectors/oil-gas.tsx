import {createFileRoute} from '@tanstack/react-router';
import {lazy,Suspense} from 'react';
import {PageHero} from '../../components/Shell';
import {Pumpjack} from '../../components/pumpjack/Pumpjack';
import {OilGasAnimation} from '../../components/oilgas/OilGasAnimation';
import {company,meta,sectors} from '../../lib/site';
const EngineeringExplorer=lazy(()=>import('../../components/engineering/EngineeringExplorer'));
const sector=sectors.find(item=>item.slug==='oil-gas')!;
export const Route=createFileRoute('/sectors/oil-gas')({head:()=>({meta:meta(`Oil & Gas — ${company.name}`,sector.text)}),component:OilGas});
function OilGas(){return <><PageHero eyebrow={sector.name} title={sector.intro} text={sector.text}/><OilGasAnimation/><Suspense fallback={<div aria-busy="true" style={{minHeight:'100vh',background:'#171a18'}}/>}><EngineeringExplorer scenes={['petroleum','exploration']} label="Field operations in 3D" title="From the drill bit to crude storage." intro="Follow a conceptual onshore field from the drilling rig through the completed well, gathering and separation to storage, then the seismic survey that images the subsurface." skipTo="oil-gas-site-visit"/><div id="oil-gas-site-visit"/><EngineeringExplorer scenes={['oilfield','processing']} label="Site visit" title="Walk through a field and its processing plant." intro="A wider layout of an operating field: drilling rig, producing wells, gathering, the central processing facility and a separate process plant with flaring and tanker loading. It loads only when you start it." startLabel="Start the site visit" skipTo="oil-gas-areas"/></Suspense><section id="oil-gas-areas" className="mx-auto max-w-7xl px-6 py-16"><Pumpjack/><ul className="mt-8 grid gap-4 md:grid-cols-2">{sector.areas.map(area=><li key={area} className="border-t border-border py-4">{area}</li>)}</ul></section></>;}
