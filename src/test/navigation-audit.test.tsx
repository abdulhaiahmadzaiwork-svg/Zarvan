import {render,cleanup} from '@testing-library/react';
import {afterEach,beforeEach,it,expect,vi} from 'vitest';
import {NavigationEffects} from '../components/NavigationEffects';
let route={pathname:'/',hash:'',searchStr:''};
vi.mock('@tanstack/react-router',()=>({useRouterState:({select}:any)=>select({location:route})}));
beforeEach(()=>{route={pathname:'/',hash:'',searchStr:''};vi.stubGlobal('requestAnimationFrame',(fn:any)=>{fn();return 1;});vi.stubGlobal('cancelAnimationFrame',vi.fn());vi.stubGlobal('matchMedia',()=>({matches:false}));window.scrollTo=vi.fn();});
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
it('resets route navigation to the document top',()=>{render(<NavigationEffects/>);expect(window.scrollTo).toHaveBeenCalledWith({top:0,left:0,behavior:'instant'});});
it('scrolls to an anchor and honours reduced motion',()=>{route={pathname:'/',hash:'services',searchStr:''};const target=document.createElement('section');target.id='services';target.scrollIntoView=vi.fn();document.body.append(target);vi.stubGlobal('matchMedia',()=>({matches:true}));render(<NavigationEffects/>);expect(target.scrollIntoView).toHaveBeenCalledWith({behavior:'instant'});target.remove();});
