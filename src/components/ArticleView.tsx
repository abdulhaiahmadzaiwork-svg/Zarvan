import type {CSSProperties,ReactNode} from 'react';
import {Link} from '@tanstack/react-router';
import type {ArticleDoc} from '../lib/articles';
import {MINERALS,findContract,formatDate,money,shown,type MineralKey} from '../lib/contracts';

// Paragraph text may carry [label](https://…) links. Only http(s) addresses become links; anything else stays as text.
const LINK=/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
function inline(text:string):ReactNode[]{
 const out:ReactNode[]=[];let last=0;
 for(const m of text.matchAll(LINK)){const at=m.index??0;if(at>last)out.push(text.slice(last,at));out.push(<a key={at} href={m[2]} target="_blank" rel="noopener noreferrer" className="art-link">{m[1]}</a>);last=at+m[0].length;}
 if(last<text.length)out.push(text.slice(last));return out;
}

// Contract reports share their slug with a register record, so the key terms come from the same data file as /contracts.
function ContractTerms({slug}:{slug:string}){
 const c=findContract(slug);if(!c)return null;
 const m=MINERALS[c.mineral as MineralKey]??MINERALS.svc;
 const rows:[string,string][]=[['Signed',formatDate(c.signed)],['Counterparty',c.counterparty],['Location',[c.district_or_area,c.province.replace(/;\s*/g,' and ')].filter(Boolean).join(', ')],['Announced value',money(c)],['Term',c.term_years?`${c.term_years} years`:'Not disclosed'],['Royalty',shown(c.royalty)]];
 return <aside className="art-terms" style={{'--mineral':m.hex} as CSSProperties} aria-label="Key terms">
  <div className="art-terms-head"><span className="art-terms-chip" aria-hidden="true"/><p><span className="font-mono text-xs uppercase tracking-[0.2em]">{m.family}</span><br/><span className="font-display text-xl">{m.name}</span></p></div>
  <dl>{rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  <Link to="/contracts/$slug" params={{slug:c.id}} className="art-terms-more">Full record in the contracts register <span aria-hidden="true">→</span></Link>
 </aside>;
}

export function ArticleView({article,preview=false}:{article:ArticleDoc;preview?:boolean}){
 const rtl=article.language==='fa'||article.language==='ps';
 return <article lang={article.language||'en'} dir={rtl?'rtl':'ltr'} className={`mx-auto max-w-4xl ${preview?'':'px-6 py-16'}`}>
  <p className="text-sm uppercase tracking-widest text-primary">{article.kind} · {article.date}{article.read&&` · ${article.read} read`}</p>
  <h1 className="mt-5 font-display text-4xl leading-tight md:text-6xl">{article.title||'Untitled article'}</h1>
  {article.author&&<p className="mt-4 text-base text-muted-foreground">{article.author}</p>}
  <p className="mt-6 text-xl leading-relaxed text-muted-foreground">{article.summary}</p>
  {article.image&&<img width={1280} height={720} loading="lazy" decoding="async" src={article.image} alt={article.imageAlt||article.title} className="my-10 aspect-video w-full rounded-2xl object-cover"/>}
  <ContractTerms slug={article.slug}/>
  <div className="mt-10 space-y-6 text-lg leading-loose text-foreground/90">{article.body.filter(Boolean).map((text,index)=>text.startsWith('### ')?<h3 className="pt-4 font-display text-2xl text-foreground" key={index}>{text.slice(4)}</h3>:text.startsWith('## ')?<h2 className="pt-6 font-display text-3xl text-foreground" key={index}>{text.slice(3)}</h2>:<p key={index} className="whitespace-pre-line">{inline(text)}</p>)}</div>
 </article>;
}
