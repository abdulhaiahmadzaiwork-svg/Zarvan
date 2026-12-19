import {createFileRoute} from '@tanstack/react-router';
import {DataIntelligenceHero} from '../components/DataIntelligenceHero';
import {lazy,Suspense} from 'react';
const HomeSections=lazy(()=>import('../components/home/HomeSections').then(module=>({default:module.HomeSections}))); 
const EngineeringExplorer=lazy(()=>import('../components/engineering/EngineeringExplorer'));
import {company,meta} from '../lib/site';
export const Route=createFileRoute('/')({head:()=>({meta:meta(`${company.name} — From opportunity to decision`,company.description)}),component:Index});
function Index(){return <><DataIntelligenceHero/><Suspense fallback={<div aria-busy="true" style={{minHeight:'100vh',background:'#171a18'}}/>}><EngineeringExplorer scenes={['oilfield','processing','copper','antimony','zinc','exploration']} label="Engineering explorer" title="See the operation beneath the surface." intro="Visit a working oil field and processing plant, three mining operations and a seismic survey. Scroll to move through each operation, start the site tour, or take the controls and explore the model yourself." skipTo="home-sections"/></Suspense><div id="home-sections"/><Suspense fallback={<div aria-busy="true" style={{minHeight:800}}/>}><HomeSections/></Suspense></>;}
