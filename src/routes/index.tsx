import {createFileRoute} from '@tanstack/react-router';
import {DataIntelligenceHero} from '../components/DataIntelligenceHero';
import {lazy,Suspense} from 'react';
const HomeSections=lazy(()=>import('../components/home/HomeSections').then(module=>({default:module.HomeSections}))); 
const ProcessShowcase=lazy(()=>import('../components/engineering/ProcessShowcase'));
import {company,meta} from '../lib/site';
export const Route=createFileRoute('/')({head:()=>({meta:meta(`${company.name} — From opportunity to decision`,company.description)}),component:Index});
function Index(){return <><DataIntelligenceHero/><Suspense fallback={<div aria-busy="true" style={{minHeight:'100vh',background:'#171a18'}}/>}><ProcessShowcase skipTo="home-sections"/></Suspense><div id="home-sections"/><Suspense fallback={<div aria-busy="true" style={{minHeight:800}}/>}><HomeSections/></Suspense></>;}
