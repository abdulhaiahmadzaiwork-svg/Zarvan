import {useEffect} from 'react';
import {useRouterState} from '@tanstack/react-router';
import {homeServices} from './home/home-content';
import {services,company} from '../lib/site';
const origin='https://zarvan-project-intelligence-khan.nicelyric128.chatgpt.site';
export function ClientSeo(){const path=useRouterState({select:s=>s.location.pathname});useEffect(()=>{
 const url=origin+path;let canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=url;
 let og=document.querySelector<HTMLMetaElement>('meta[property="og:url"]');if(!og){og=document.createElement('meta');og.setAttribute('property','og:url');document.head.append(og);}og.content=url;
 const script=document.querySelector('script[data-client-schema]')||document.createElement('script');script.setAttribute('type','application/ld+json');script.setAttribute('data-client-schema','');
 const org={'@context':'https://schema.org','@type':'Organization','@id':origin+'/#organisation',name:company.name,url:origin,logo:origin+'/logo.webp'};const service=[...homeServices,...services].find(s=>path===`/services/${s.slug}`);script.textContent=JSON.stringify(service?[org,{'@context':'https://schema.org','@type':'Service',name:service.title,description:service.summary,url,provider:{'@id':origin+'/#organisation'}}]:org);if(!script.parentNode)document.head.append(script);
 },[path]);return null;}
