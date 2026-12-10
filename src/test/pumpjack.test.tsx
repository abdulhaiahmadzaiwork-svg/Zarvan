import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,beforeEach,describe,it,expect,vi} from 'vitest';
import {Pumpjack,solvePumpjack,advanceFluid} from '../components/pumpjack/Pumpjack';
let intersection:((entries:Partial<IntersectionObserverEntry>[])=>void)|undefined;
let visibility='visible';
beforeEach(()=>{
 visibility='visible';vi.spyOn(document,'visibilityState','get').mockImplementation(()=>visibility as DocumentVisibilityState);
 vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
 vi.stubGlobal('IntersectionObserver',class{constructor(callback:typeof intersection){intersection=callback;}observe(){intersection?.([{isIntersecting:true}]);}disconnect(){}});
 vi.stubGlobal('requestAnimationFrame',vi.fn(()=>42));vi.stubGlobal('cancelAnimationFrame',vi.fn());
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.restoreAllMocks();});
describe('Pumpjack linkage',()=>{
 it('closes the 140-unit pitman through a complete crank revolution',()=>{let low=1,high=-1;for(let i=0;i<=720;i++){const phi=i*Math.PI/360,pose=solvePumpjack(phi);expect(Math.hypot(pose.rear.x-pose.k.x,pose.rear.y-pose.k.y)).toBeCloseTo(140,9);expect(Math.hypot(pose.k.x-430,pose.k.y-270)).toBeCloseTo(38,9);expect(pose.displacement).toBe(170*pose.theta);low=Math.min(low,pose.theta);high=Math.max(high,pose.theta);}expect(low).toBeGreaterThan(-.8);expect(high).toBeLessThan(.8);expect(high-low).toBeGreaterThan(.5);});
 it('is continuous at the revolution boundary and raises fluid only on an upstroke',()=>{expect(solvePumpjack(0).theta).toBeCloseTo(solvePumpjack(2*Math.PI).theta,12);expect(advanceFluid(8,10,14)).toBe(8);expect(advanceFluid(8,10,10)).toBe(8);expect(advanceFluid(8,10,6)).toBeCloseTo(10.8);});
});
describe('Pumpjack controls and rendering gates',()=>{
 it('starts at 10 strokes/min and offers pause and the 6-stroke setting',()=>{render(<Pumpjack/>);expect(screen.getByRole('img',{name:/Conventional crank-balanced oil pumpjack/})).toBeInTheDocument();expect(screen.getByRole('button',{name:'10 strokes/min'})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'6 strokes/min'}));expect(screen.getByRole('button',{name:'6 strokes/min'})).toHaveAttribute('aria-pressed','true');fireEvent.click(screen.getByRole('button',{name:'Pause pumpjack animation'}));expect(screen.getByRole('button',{name:'Play pumpjack animation'})).toHaveAttribute('aria-pressed','false');expect(cancelAnimationFrame).toHaveBeenCalled();});
 it('starts paused for reduced motion with no scheduled animation frame',()=>{vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));render(<Pumpjack/>);expect(screen.getByRole('button',{name:'Play pumpjack animation'})).toBeInTheDocument();expect(requestAnimationFrame).not.toHaveBeenCalled();});
 it('cancels animation off-screen and when the tab is hidden',()=>{render(<Pumpjack/>);fireEvent(window,new Event('noop'));expect(requestAnimationFrame).toHaveBeenCalled();importedAct(()=>intersection?.([{isIntersecting:false}]));expect(cancelAnimationFrame).toHaveBeenCalled();visibility='hidden';fireEvent(document,new Event('visibilitychange'));expect(screen.getByRole('button',{name:'Pause pumpjack animation'})).toBeInTheDocument();});
 it('shows seven equipment labels only on the large version and contains no image',()=>{const {container,rerender}=render(<Pumpjack/>);expect(container.querySelectorAll('.pumpjack__labels text')).toHaveLength(7);expect(container.querySelector('image,img')).toBeNull();rerender(<Pumpjack compact/>);expect(container.querySelector('.pumpjack__labels')).toBeNull();});
});
import {act as importedAct} from '@testing-library/react';
