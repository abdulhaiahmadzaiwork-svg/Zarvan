import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {DataIntelligenceHero} from '../components/DataIntelligenceHero';
vi.mock('@tanstack/react-router',()=>({Link:({to,children,...rest}:any)=><a href={to} {...rest}>{children}</a>}));
vi.mock('../components/hero/EarthSection',()=>({default:({active}:any)=><div data-testid="earth-canvas" data-active={String(active)}/> }));
let desktop=true,reduced=false,intersection:((entries:Partial<IntersectionObserverEntry>[])=>void)|undefined;
beforeEach(()=>{
 desktop=true;reduced=false;
 vi.stubGlobal('matchMedia',(query:string)=>({matches:query.includes('min-width')?desktop:reduced,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
 vi.stubGlobal('IntersectionObserver',class {constructor(callback:typeof intersection){intersection=callback;}observe(){intersection?.([{isIntersecting:true}]);}disconnect(){}});
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('Home hero accessibility and rendering gates',()=>{
 it('uses the static section without loading a canvas on mobile',async()=>{desktop=false;const {container}=render(<DataIntelligenceHero/>);expect(container.querySelector('.hero-earth-fallback')).toBeTruthy();expect(screen.queryByTestId('earth-canvas')).toBeNull();expect(screen.getByRole('link',{name:'Talk to our team'})).toHaveAttribute('href','/contact');});
 it('uses the static section when reduced motion is requested',()=>{reduced=true;render(<DataIntelligenceHero/>);expect(screen.queryByTestId('earth-canvas')).toBeNull();});
 it('pauses the desktop canvas off-screen and resumes it on return',async()=>{render(<DataIntelligenceHero/>);await waitFor(()=>expect(screen.getByTestId('earth-canvas')).toHaveAttribute('data-active','true'));act(()=>intersection?.([{isIntersecting:false}]));expect(screen.getByTestId('earth-canvas')).toHaveAttribute('data-active','false');act(()=>intersection?.([{isIntersecting:true}]));expect(screen.getByTestId('earth-canvas')).toHaveAttribute('data-active','true');});
 it('keeps the supplied headline and supports keyboard discipline selection',()=>{desktop=false;render(<DataIntelligenceHero/>);expect(screen.getByRole('heading',{level:1})).toHaveTextContent('We read the ground, the contract and the community before you commit.');fireEvent.keyDown(screen.getByRole('tab',{name:/^Geology$/}),{key:'End'});expect(screen.getByRole('tab',{name:/^E&S$/})).toHaveAttribute('aria-selected','true');expect(screen.getByRole('tabpanel')).toHaveTextContent('Environmental and social considerations');});
});
