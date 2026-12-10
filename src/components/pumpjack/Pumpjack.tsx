import {useEffect,useId,useRef,useState} from 'react';
import copy from './pumpjack-copy.json';
import './pumpjack.css';

const P={x:300,y:130},C={x:430,y:270},a=170,b=130,r=38,L=140;
const TAU=Math.PI*2;
export type PumpSpeed=6|10;
/** Coordinates are illustrative SVG units, not an engineering drawing. */
export function solvePumpjack(phi:number){
 const k={x:C.x+r*Math.cos(phi),y:C.y+r*Math.sin(phi)};
 const residual=(theta:number)=>Math.hypot(P.x+b*Math.cos(theta)-k.x,P.y-b*Math.sin(theta)-k.y)-L;
 let lo=-.8,hi=.8,flo=residual(lo);
 if(flo*residual(hi)>0)throw new Error('Pumpjack linkage does not close in the supplied bracket.');
 for(let i=0;i<48;i++){const mid=(lo+hi)/2,fmid=residual(mid);if(flo*fmid<=0)hi=mid;else{lo=mid;flo=fmid;}}
 const theta=(lo+hi)/2;
 return {theta,k,rear:{x:P.x+b*Math.cos(theta),y:P.y-b*Math.sin(theta)},displacement:a*theta};
}
export function advanceFluid(offset:number,previousDisplacement:number,nextDisplacement:number){
 // Fluid rises only on an upstroke; SVG y increases downward.
 return (offset+Math.max(0,previousDisplacement-nextDisplacement)*.7)%32;
}
const initial=solvePumpjack(0);
const deg=(radians:number)=>radians*180/Math.PI;
const prefersReduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface PumpjackProps {compact?:boolean;defaultSpeed?:PumpSpeed;className?:string}
export function Pumpjack({compact=false,defaultSpeed=10,className=''}:PumpjackProps){
 const id=useId().replaceAll(':',''),figure=useRef<HTMLElement>(null);
 const beam=useRef<SVGGElement>(null),crank=useRef<SVGGElement>(null),pitman=useRef<SVGLineElement>(null);
 const bridle=useRef<SVGPathElement>(null);
 const carrier=useRef<SVGGElement>(null),rod=useRef<SVGGElement>(null),fluid=useRef<SVGGElement>(null);
 const horseLeader=useRef<SVGPathElement>(null),weightLeader=useRef<SVGPathElement>(null);
 const phase=useRef(0),fluidOffset=useRef(0),previousRod=useRef(initial.displacement);
 const [playing,setPlaying]=useState(()=>!prefersReduced()),[speed,setSpeed]=useState<PumpSpeed>(defaultSpeed);
 const [onScreen,setOnScreen]=useState(false),[tabVisible,setTabVisible]=useState(true);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>{if(media.matches)setPlaying(false);};reduced();media.addEventListener('change',reduced);
  const visibility=()=>setTabVisible(document.visibilityState==='visible');visibility();document.addEventListener('visibilitychange',visibility);
  if(!('IntersectionObserver' in window)){setOnScreen(true);return()=>{media.removeEventListener('change',reduced);document.removeEventListener('visibilitychange',visibility);};}
  const observer=new IntersectionObserver(([entry])=>setOnScreen(Boolean(entry?.isIntersecting)),{threshold:0});
  if(figure.current)observer.observe(figure.current);
  return()=>{observer.disconnect();media.removeEventListener('change',reduced);document.removeEventListener('visibilitychange',visibility);};
 },[]);
 useEffect(()=>{
  if(!playing||!onScreen||!tabVisible)return;
  let frame=0,last:number|undefined;
  const update=(now:number)=>{
   // Reset the timestamp on every resume: hidden/off-screen time is not accumulated.
   const dt=last===undefined?0:Math.min((now-last)/1000,.05);last=now;
   phase.current=(phase.current+dt*TAU*speed/60)%TAU;
   const pose=solvePumpjack(phase.current),theta=pose.theta,dy=pose.displacement;
   beam.current?.setAttribute('transform',`rotate(${-deg(theta)} 300 130)`);
   crank.current?.setAttribute('transform',`rotate(${deg(phase.current)} 430 270)`);
   pitman.current?.setAttribute('x1',String(pose.rear.x));pitman.current?.setAttribute('y1',String(pose.rear.y));
   pitman.current?.setAttribute('x2',String(pose.k.x));pitman.current?.setAttribute('y2',String(pose.k.y));
   bridle.current?.setAttribute('d',`M126 130V${290+dy}M134 130V${290+dy}`);
   carrier.current?.setAttribute('transform',`translate(0 ${dy})`);rod.current?.setAttribute('transform',`translate(0 ${dy})`);
   fluidOffset.current=advanceFluid(fluidOffset.current,previousRod.current,dy);previousRod.current=dy;
   fluid.current?.setAttribute('transform',`translate(0 ${-fluidOffset.current})`);
   horseLeader.current?.setAttribute('d',`M550 48H510L${300-a*Math.cos(theta)} ${130+a*Math.sin(theta)}`);
   weightLeader.current?.setAttribute('d',`M550 245H520L${430-53*Math.cos(phase.current)} ${270-53*Math.sin(phase.current)}`);
   frame=requestAnimationFrame(update);
  };
  frame=requestAnimationFrame(update);return()=>cancelAnimationFrame(frame);
 },[playing,onScreen,tabVisible,speed]);
 return <figure ref={figure} className={`pumpjack ${compact?'pumpjack--compact':''} ${className}`}>
  <div className="pumpjack__visual">
   <svg viewBox="0 0 700 650" width="700" height="650" role="img" aria-labelledby={`${id}-title ${id}-description`}>
    <title id={`${id}-title`}>{copy.title}</title><desc id={`${id}-description`}>{copy.description}</desc>
    <defs><clipPath id={`${id}-well`}><rect x="113" y="382" width="34" height="244"/></clipPath></defs>
    {/* Ground and an illustrative shallow cutaway, without a claimed depth scale. */}
    <path d="M22 365H678V630H22Z" fill="#D8C7A0"/>
    <path d="M22 433Q160 415 315 442T678 426V510Q500 528 310 501T22 516Z" fill="#C9B386"/>
    <path d="M22 547Q170 568 334 543T678 558V630H22Z" fill="#B39C70"/>
    <path d="M22 365H678" stroke="#8A6F2E" strokeWidth="2"/>
    {/* Casing and tubing remain fixed; rods travel inside them. */}
    <path d="M108 369V626H152V369" fill="#2B3A4A" stroke="#6B7C8C" strokeWidth="3"/>
    <path d="M117 376V622M143 376V622" stroke="#D4B05A" strokeWidth="3"/>
    <g clipPath={`url(#${id}-well)`}>
     <g ref={fluid} stroke="#E8A317" strokeWidth="3" strokeLinecap="round">{Array.from({length:10},(_,i)=><path key={i} d={`M122 ${390+i*32}v12M138 ${406+i*32}v12`}/>)}</g>
     <g ref={rod} transform={`translate(0 ${initial.displacement})`}>
      <path d="M130 300V730" stroke="#C9D2DB" strokeWidth="2.5"/>
      {Array.from({length:8},(_,i)=><rect key={i} x="126.5" y={350+i*48} width="7" height="9" rx="1" fill="#C9D2DB" stroke="#6B7C8C" strokeWidth="1"/>)}
     </g>
    </g>
    {/* Skid and A-frame Sampson post. */}
    <path d="M226 347H508V359H226Z" fill="#2B3A4A" stroke="#6B7C8C" strokeWidth="2"/>
    <path d="M250 347L292 140H308L358 347H341L300 171L267 347Z" fill="#C9A24A" stroke="#8A6F2E" strokeWidth="3"/>
    <path d="M270 263L333 313M280 215L323 264M267 315L328 263M277 264L317 215" stroke="#8A6F2E" strokeWidth="6"/>
    {/* Electric motor and guarded belt drive connect to the gearbox input. */}
    <rect x="350" y="314" width="37" height="28" rx="4" fill="#6B7C8C" stroke="#2B3A4A" strokeWidth="3"/>
    <path d="M358 319V337M366 319V337M374 319V337" stroke="#2B3A4A" strokeWidth="2"/>
    <path d="M383 317L416 289M386 332L432 309" stroke="#6B7C8C" strokeWidth="3"/>
    <circle cx="383" cy="325" r="8" fill="#2B3A4A" stroke="#D4B05A" strokeWidth="2"/>
    <path d="M406 253H453L465 337H395Z" fill="#C9A24A" stroke="#8A6F2E" strokeWidth="3"/>
    <circle cx="430" cy="270" r="18" fill="#D4B05A" stroke="#8A6F2E" strokeWidth="3"/>
    {/* Crank pin lies at +r; counterweight lies opposite it on the same rotating group. */}
    <g ref={crank} transform="rotate(0 430 270)">
     <path d="M374 270H468" stroke="#8A6F2E" strokeWidth="12" strokeLinecap="round"/>
     <ellipse cx="377" cy="270" rx="30" ry="17" fill="#C9A24A" stroke="#8A6F2E" strokeWidth="3"/>
     <path d="M369 260V280M380 260V280" stroke="#D4B05A" strokeWidth="3"/>
     <circle cx="430" cy="270" r="8" fill="#6B7C8C"/>
     <circle cx="468" cy="270" r="5" fill="#C9D2DB"/>
    </g>
    <line ref={pitman} x1={initial.rear.x} y1={initial.rear.y} x2={initial.k.x} y2={initial.k.y} stroke="#6B7C8C" strokeWidth="8" strokeLinecap="round"/>
    {/* A circular horsehead sector centred on P pays cable out by a*theta. */}
    <g ref={beam} transform={`rotate(${-deg(initial.theta)} 300 130)`}>
     <path d="M143 120H430V138H143Z" fill="#C9A24A" stroke="#8A6F2E" strokeWidth="3"/>
     <path d="M155.08 41.15A170 170 0 0 0 155.08 218.85L177 199L162 130L177 61Z" fill="#D4B05A" stroke="#8A6F2E" strokeWidth="3"/>
     <path d="M155.08 41.15A170 170 0 0 0 155.08 218.85" fill="none" stroke="#8A6F2E" strokeWidth="5"/>
     <circle cx="430" cy="130" r="6" fill="#C9D2DB"/>
    </g>
    {/* Saddle bearing is fixed to the post, not carried around the crank. */}
    <path d="M281 143V130H319V143" fill="#2B3A4A" stroke="#6B7C8C" strokeWidth="3"/>
    <circle cx="300" cy="130" r="10" fill="#6B7C8C" stroke="#C9D2DB" strokeWidth="3"/>
    {/* Tangency stays at x=P.x-a. Cable lower endpoint follows the carrier. */}
    <path ref={bridle} d={`M126 130V${initial.displacement+290}M134 130V${initial.displacement+290}`} fill="none" stroke="#C9D2DB" strokeWidth="1.5"/>
    <g ref={carrier} transform={`translate(0 ${initial.displacement})`}>
     <rect x="114" y="286" width="32" height="9" rx="2" fill="#6B7C8C" stroke="#C9D2DB" strokeWidth="1.5"/>
     <path d="M130 295V430" stroke="#C9D2DB" strokeWidth="3"/>
    </g>
    {/* Stationary stuffing box and wellhead. */}
    <path d="M120 337H140V356H120Z" fill="#6B7C8C" stroke="#2B3A4A" strokeWidth="2"/>
    <path d="M114 356H146V371H114ZM107 371H153V380H107Z" fill="#2B3A4A" stroke="#6B7C8C" strokeWidth="2"/>
    <path d="M141 362H166M166 353V371M159 353H173" fill="none" stroke="#6B7C8C" strokeWidth="3"/>
    {!compact&&<g className="pumpjack__labels" fill="#E6ECF2" fontSize="12" fontFamily="'JetBrains Mono',monospace">
     <g fill="none" stroke="#9FB3C8" strokeWidth=".6"><path ref={horseLeader} d={`M550 48H510L${300-a*Math.cos(initial.theta)} ${130+a*Math.sin(initial.theta)}`}/><path d="M550 83H518L375 130"/><path ref={weightLeader} d="M550 245H520L377 270"/><path d="M550 306H518L450 316"/><path d="M18 275H80L130 316"/><path d="M18 328H80L118 362"/><path d="M215 565H181L130 565"/></g>
     <rect x="203" y="540" width="110" height="28" rx="3" fill="#12304F"/><text x="550" y="42">{copy.labels.horsehead}</text><text x="550" y="77">{copy.labels.beam}</text><text x="550" y="239">{copy.labels.weight}</text><text x="550" y="300">{copy.labels.gearbox}</text><text x="18" y="269">{copy.labels.polished}</text><text x="18" y="322">{copy.labels.wellhead}</text><text x="215" y="559">{copy.labels.rod}</text>
    </g>}
   </svg>
  </div>
  <div className="pumpjack__controls">
   <button type="button" onClick={()=>setPlaying(value=>!value)} aria-label={playing?copy.pause:copy.play} aria-pressed={playing}>{playing?copy.pauseShort:copy.playShort}</button>
   <div role="group" aria-label={copy.speed}>{([6,10] as const).map(value=><button type="button" key={value} aria-pressed={speed===value} aria-label={`${value} ${copy.spm}`} onClick={()=>setSpeed(value)}>{value} <span>{copy.spm}</span></button>)}</div>
  </div>
  <figcaption>{copy.caption}</figcaption>
 </figure>;
}
