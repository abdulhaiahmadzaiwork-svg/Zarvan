import {useEffect} from 'react';
import {useRouterState} from '@tanstack/react-router';
export function NavigationEffects(){
 const location=useRouterState({select:s=>s.location});
 useEffect(()=>{const repeat=(event:MouseEvent)=>{const anchor=(event.target as Element)?.closest('a');if(!anchor||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||anchor.target==='_blank')return;const url=new URL(anchor.href,window.location.href);if(url.origin===window.location.origin&&url.pathname===window.location.pathname&&!url.hash&&!window.location.hash){event.preventDefault();window.scrollTo({top:0,left:0,behavior:'instant'});}};document.addEventListener('click',repeat);return()=>document.removeEventListener('click',repeat);},[]);
 useEffect(()=>{
  let observer:MutationObserver|undefined;
  const jump=()=>{const target=document.getElementById(decodeURIComponent(location.hash.replace(/^#/,'')));if(!target)return false;target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return true;};
  const frame=requestAnimationFrame(()=>{
   if(location.hash){if(!jump()){observer=new MutationObserver(()=>{if(jump())observer?.disconnect();});observer.observe(document.getElementById('main-content')!,{childList:true,subtree:true});}}
   else window.scrollTo({top:0,left:0,behavior:'instant'});
  });return()=>{cancelAnimationFrame(frame);observer?.disconnect();};
 // A change of query string alone (register filters, pages, an open contract) keeps the reader where they are.
 },[location.pathname,location.hash]);
 return null;
}
