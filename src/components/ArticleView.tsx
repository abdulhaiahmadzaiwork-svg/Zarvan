import type {ArticleDoc} from '../lib/articles';
export function ArticleView({article,preview=false}:{article:ArticleDoc;preview?:boolean}){
 const rtl=article.language==='fa'||article.language==='ps';
 return <article lang={article.language||'en'} dir={rtl?'rtl':'ltr'} className={`mx-auto max-w-4xl ${preview?'':'px-6 py-16'}`}>
  <p className="text-sm uppercase tracking-widest text-primary">{article.kind} · {article.date}{article.read&&` · ${article.read} read`}</p>
  <h1 className="mt-5 font-display text-4xl leading-tight md:text-6xl">{article.title||'Untitled article'}</h1>
  {article.author&&<p className="mt-4 text-base text-muted-foreground">{article.author}</p>}
  <p className="mt-6 text-xl leading-relaxed text-muted-foreground">{article.summary}</p>
  {article.image&&<img width={1280} height={720} loading="lazy" decoding="async" src={article.image} alt={article.imageAlt||article.title} className="my-10 aspect-video w-full rounded-2xl object-cover"/>}
  <div className="mt-10 space-y-6 text-lg leading-loose text-foreground/90">{article.body.filter(Boolean).map((text,index)=>text.startsWith('### ')?<h3 className="pt-4 font-display text-2xl text-foreground" key={index}>{text.slice(4)}</h3>:text.startsWith('## ')?<h2 className="pt-6 font-display text-3xl text-foreground" key={index}>{text.slice(3)}</h2>:<p key={index} className="whitespace-pre-line">{text}</p>)}</div>
 </article>;
}
