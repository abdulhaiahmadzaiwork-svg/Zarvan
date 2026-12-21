import site from '../data/site.json';
import {homeServices} from '../src/components/home/home-content';
import services from '../data/services.json';
import insights from '../data/insights.json';
export const siteOrigin='https://zarvan-project-intelligence-khan.nicelyric128.chatgpt.site';
const pages:Record<string,[string,string]>={
 '/':['Mining and petroleum advisory',site.company.description],
 '/about':['About Zarvan','Independent technical and commercial advice for mining and petroleum projects.'],
 '/services':['Services','Exploration studies, petroleum contracts, procurement, project supervision and environmental advice.'],
 '/sectors':['Sectors','Mining and petroleum advisory from exploration planning through project delivery.'],
 '/sectors/oil-gas':['Oil & Gas','Petroleum exploration, development planning, production studies and project economics.'],
 '/sectors/mining-minerals':['Mining & Minerals','Geological, mine planning, processing and economic advice for mineral projects.'],
 '/projects':['Selected work','Illustrative service scopes. Verified project records are pending.'],
 '/industry-intelligence/mining-petroleum-contracts':['Afghanistan Mining and Petroleum Contracts','Explore Afghanistan’s publicly disclosed mining and petroleum contracts through an interactive map, commodity statistics, provincial distribution and searchable contract register.'],
 '/insights':['Insights','Draft articles on mining and petroleum project decisions.'],
 '/contact':['Contact Zarvan','Discuss your mining or petroleum project with Zarvan Consultancy Services.'],
};
for(const item of [...services,...homeServices])pages[`/services/${item.slug}`]=[item.title,item.summary];
for(const item of insights)pages[`/insights/${item.slug}`]=[item.title,item.summary];
export const seoPaths=Object.keys(pages);
const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function seoHead(path:string){const page=pages[path];if(!page)return '';const [name,description]=page,title=path==='/industry-intelligence/mining-petroleum-contracts'?'Afghanistan Mining and Petroleum Contracts | Zarvan Consultancy':`${name} | ${site.company.name}`,url=siteOrigin+(path==='/'?'/':path);
 const organisation={'@context':'https://schema.org','@type':'Organization','@id':siteOrigin+'/#organisation',name:site.company.name,url:siteOrigin,logo:siteOrigin+'/logo.webp',address:{'@type':'PostalAddress',addressLocality:'Kabul',addressCountry:'AF'}};
 const service=homeServices.find(item=>path===`/services/${item.slug}`)||services.find(item=>path===`/services/${item.slug}`);
 const structured:unknown[]=[organisation];if(service)structured.push({'@context':'https://schema.org','@type':'Service',name:service.title,description:service.summary,url,provider:{'@id':siteOrigin+'/#organisation'}});
 return `<title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${url}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${siteOrigin}/logo.webp"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><script data-client-schema type="application/ld+json">${JSON.stringify(structured).replaceAll('<','\\u003c')}</script>`;
}
export function sitemap(){return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${seoPaths.map(path=>`<url><loc>${siteOrigin}${path}</loc></url>`).join('')}</urlset>`;}
