import {seoHead,sitemap,siteOrigin} from './seo';
import {cms,type Env} from './cms';
export default {async fetch(request:Request,env:Env):Promise<Response>{
 const url=new URL(request.url);
 if(url.pathname==='/sitemap.xml')return new Response(sitemap(),{headers:{'Content-Type':'application/xml; charset=utf-8'}});
 if(url.pathname==='/robots.txt')return new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${siteOrigin}/sitemap.xml\n`,{headers:{'Content-Type':'text/plain'}});
 if(url.pathname.startsWith('/api/')||url.pathname.startsWith('/media/'))return cms(request,env);
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 let response=await env.ASSETS.fetch(request);
 // Sites can serve the asset binding without applying Wrangler's SPA fallback.
 // Resolve application routes explicitly; missing files and API routes stay 404.
 const appRoute=/^\/(?:admin|about|sectors(?:\/(?:oil-gas|mining-minerals))?|services(?:\/[a-z0-9-]+)?|projects|contracts(?:\/[a-z0-9-]+)?|industry-intelligence(?:\/mining-petroleum-contracts)?|insights(?:\/[a-z0-9-]+)?|contact)\/?$/.test(url.pathname);
 if(response.status===404&&appRoute)response=await env.ASSETS.fetch(new Request(new URL('/',url),request));
 const headers=new Headers(response.headers);
 headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','strict-origin-when-cross-origin');headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 if(url.pathname.startsWith('/admin')){headers.set('Cache-Control','private, no-store');headers.set('X-Robots-Tag','noindex, nofollow');}
 else if(headers.get('Content-Type')?.includes('text/html'))headers.set('Cache-Control','no-cache');
 if(headers.get('Content-Type')?.includes('text/html')&&!url.pathname.startsWith('/admin')){const head=seoHead(url.pathname.replace(/\/$/,'')||'/');if(head){const html=(await response.text()).replace(/<title>[\s\S]*?<\/title>/i,'').replace(/<meta[^>]+(?:name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/gi,'').replace('</head>',head+'</head>');return new Response(html,{status:response.status,headers});}}
 return new Response(response.body,{status:response.status,headers});
}};
