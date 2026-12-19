import {createFileRoute} from '@tanstack/react-router';
import {DataIntelligenceHero} from '../components/DataIntelligenceHero';
import {lazy,Suspense} from 'react';
const HomeSections=lazy(()=>import('../components/home/HomeSections').then(module=>({default:module.HomeSections}))); 
const EngineeringExplorer=lazy(()=>import('../components/engineering/EngineeringExplorer'));
import {company,meta} from '../lib/site';
export const Route=createFileRoute('/')({head:()=>({meta:meta(`${company.name} — From opportunity to decision`,company.description)}),component:Index});
function Index(){return <><DataIntelligenceHero/><Suspense fallback={<div aria-busy="true" style={{minHeight:'100vh',background:'#171a18'}}/>}><EngineeringExplorer scenes={['petroleum','copper','antimony','zinc','exploration']} label="Engineering explorer" title="See the operation beneath the surface." intro="Follow a petroleum field, three mining operations and a seismic survey from the surface into the subsurface. Scroll to move through each operation, or take the controls and explore the model yourself." skipTo="home-sections"/></Suspense><div id="home-sections"/><Suspense fallback={<div aria-busy="true" style={{minHeight:800}}/>}><HomeSections/></Suspense></>;}
