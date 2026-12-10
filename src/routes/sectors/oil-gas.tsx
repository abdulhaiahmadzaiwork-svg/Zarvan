import {createFileRoute} from '@tanstack/react-router';
import {PageHero} from '../../components/Shell';
import {Pumpjack} from '../../components/pumpjack/Pumpjack';
import {company,meta,sectors} from '../../lib/site';
const sector=sectors.find(item=>item.slug==='oil-gas')!;
export const Route=createFileRoute('/sectors/oil-gas')({head:()=>({meta:meta(`Oil & Gas — ${company.name}`,sector.text)}),component:OilGas});
function OilGas(){return <><PageHero eyebrow={sector.name} title={sector.intro} text={sector.text}/><section className="mx-auto max-w-7xl px-6 py-16"><Pumpjack/><ul className="mt-8 grid gap-4 md:grid-cols-2">{sector.areas.map(area=><li key={area} className="border-t border-border py-4">{area}</li>)}</ul></section></>;}
