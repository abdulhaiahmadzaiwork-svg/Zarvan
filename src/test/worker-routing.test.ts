// @vitest-environment node
import {describe,it,expect} from 'vitest';
import worker from '../../worker/index';
import type {Env} from '../../worker/cms';

function environment(){
 const calls:string[]=[];
 const env:Env={BUCKET:{get:async()=>null,put:async()=>({})},ASSETS:{async fetch(request){const path=new URL(request.url).pathname;calls.push(path);if(path==='/index.html')return new Response(null,{status:308,headers:{Location:'/'}});if(path==='/')return new Response(request.method==='HEAD'?null:'<html>Application shell</html>',{headers:{'Content-Type':'text/html'}});if(path==='/assets/app.js')return new Response('application code',{headers:{'Content-Type':'text/javascript'}});return new Response(null,{status:404});}}};
 return {env,calls};
}
describe('Direct website routes on hosting without an asset fallback',()=>{
 it('loads the app shell at admin and public page addresses, with or without a trailing slash',async()=>{const {env}=environment();for(const path of ['/admin','/admin/','/about','/sectors','/sectors/oil-gas','/sectors/mining-minerals','/services','/services/feasibility-studies','/projects','/insights','/insights/example-article','/contact']){const response=await worker.fetch(new Request('https://zarvan.test'+path),env);expect(response.status,path).toBe(200);expect(await response.text(),path).toContain('Application shell');}});
 it('keeps missing assets and unknown routes as 404',async()=>{const {env,calls}=environment();for(const path of ['/assets/missing.js','/images/missing.jpg','/unknown-page'])expect((await worker.fetch(new Request('https://zarvan.test'+path),env)).status,path).toBe(404);expect(calls).not.toContain('/index.html');});
 it('does not replace API errors with the app shell or bypass admin access',async()=>{const {env,calls}=environment();const response=await worker.fetch(new Request('https://zarvan.test/api/admin/articles'),env);expect(response.status).toBe(403);expect(response.headers.get('Content-Type')).toContain('application/json');expect(calls).toHaveLength(0);});
 it('keeps admin HTML private and supports HEAD requests',async()=>{const {env}=environment();const response=await worker.fetch(new Request('https://zarvan.test/admin',{method:'HEAD'}),env);expect(response.status).toBe(200);expect(await response.text()).toBe('');expect(response.headers.get('Cache-Control')).toBe('private, no-store');expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');});
 it('continues serving real assets directly',async()=>{const {env,calls}=environment();const response=await worker.fetch(new Request('https://zarvan.test/assets/app.js'),env);expect(response.status).toBe(200);expect(await response.text()).toBe('application code');expect(calls).toEqual(['/assets/app.js']);});
});
