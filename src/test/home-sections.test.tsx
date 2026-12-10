import {cleanup,fireEvent,render,screen,within} from '@testing-library/react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {HomeSections} from '../components/home/HomeSections';
import {homeServices,workSteps} from '../components/home/home-content';
vi.mock('@tanstack/react-router',()=>({Link:({to,params,children,...rest}:any)=><a href={params?to.replace('$slug',params.slug):to} {...rest}>{children}</a>}));
beforeEach(()=>{
 vi.stubGlobal('matchMedia',(query:string)=>({matches:query.includes('prefers-reduced-motion'),addEventListener:vi.fn(),removeEventListener:vi.fn()}));
 HTMLElement.prototype.scrollIntoView=vi.fn();
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('Home sections one to five',()=>{
 it('updates the service preview on hover and keyboard focus',()=>{
  render(<HomeSections/>);
  const costs=screen.getByRole('button',{name:/04 Procurement & Cost Recovery/});
  fireEvent.mouseEnter(costs.closest('li')!);
  expect(screen.getByRole('heading',{name:'Procurement & Cost Recovery',level:3})).toBeInTheDocument();
  expect(screen.getByText('Trace each cost from its record to its treatment under the contract.')).toBeInTheDocument();
  const geology=screen.getByRole('button',{name:/07 Geological Data Review/});
  fireEvent.focus(geology);
  expect(geology).toHaveAttribute('aria-pressed','true');
  expect(screen.getByRole('heading',{name:'Geological Data Review',level:3})).toBeInTheDocument();
 });
 it('provides a separate scope link for every service without replacing the preview controls',()=>{
  render(<HomeSections/>);
  for(const service of homeServices)expect(screen.getByRole('link',{name:`View ${service.title}`})).toHaveAttribute('href',`/services/${service.slug}`);
  expect(new Set(homeServices.map(service=>service.slug)).size).toBe(8);
 });
 it('keeps the five-step process readable without motion',()=>{
  render(<HomeSections/>);
  const process=screen.getByRole('region',{name:'Five-step project process'});
  for(const step of workSteps)expect(within(process).getByRole('heading',{name:step.title})).toBeInTheDocument();
  expect(process.closest('section')).toHaveClass('is-reduced');
 });
 it('labels placeholder imagery and shows the supplied lifecycle stages',()=>{
  render(<HomeSections/>);
  expect(screen.getByRole('figure',{name:'[REAL TEAM PHOTOGRAPH]'})).toBeInTheDocument();
  expect(screen.getByRole('figure',{name:'[REAL MINING PROJECT PHOTO]'})).toBeInTheDocument();
  expect(screen.getByRole('img',{name:/Conventional crank-balanced oil pumpjack/})).toBeInTheDocument();
  expect(screen.getByRole('img',{name:'Mining lifecycle: Exploration, Feasibility, Development, Operation, Closure'})).toBeInTheDocument();
  expect(screen.getByRole('img',{name:'Oil & Gas lifecycle: Block award, Seismic, Drilling, Development, Production'})).toBeInTheDocument();
  expect(screen.queryByRole('heading',{name:'Selected work'})).not.toBeInTheDocument();
 });
});
