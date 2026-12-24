/* Contract register engine: renders sections 1 to 7 of the register page and the contract profile into
   markup from ./markup.ts. State lives in the address (query string) so every view and contract has a permanent link.
   Plain JavaScript on purpose: it renders HTML strings and owns its own DOM, which React does not touch. */
/* eslint-disable */
export function mountRegister(root, opts){
const {D,G,C}=opts, UPDATED=opts.updated, SAMPLE=!!opts.sample, DISC=opts.disclaimer;
const ac=new AbortController(), on=(t,ev,fn,o)=>t.addEventListener(ev,fn,{...(o&&typeof o==='object'?o:{capture:!!o}),signal:ac.signal});
const com=Object.fromEntries(C.c.map(c=>[c.id,c])), grp=Object.fromEntries(C.g.map(g=>[g.id,g]));
const P=G.p, codes=Object.keys(P).sort((a,b)=>P[a][0].localeCompare(P[b][0]));
const ND='Not publicly disclosed';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:0});
const date=d=>d?new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'';
const money=v=>v>=1e9?'US$ '+(v/1e9).toFixed(1)+' bn':'US$ '+fmt(v/1e6)+' m';
const R=D.map((r,i)=>Object.assign(r,{no:i+1,year:r.sig.slice(0,4),groups:[...new Set(r.com.map(c=>com[c].group))],usd:r.inv&&r.inv.currency==='USD'&&r.inv.basis==='commitment'?r.inv.amount:null}));
const byId=Object.fromEntries(R.map(r=>[r.id,r]));
const YS=R.map(r=>+r.year).filter(Boolean),Y0=YS.length?Math.min(...YS):new Date().getFullYear(),Y1=YS.length?Math.max(...YS):Y0;
const pn=k=>P[k]?P[k][0]:k;
for(const r of R)r.text=[r.name,r.ref,r.cos.join(' '),r.op,r.com.map(c=>com[c].name).join(' '),r.prov.map(pn).join(' '),r.dist.join(' '),r.block,r.basin,r.type].join(' ').toLowerCase();

/* ---------- state, kept in the address so every view and contract has a permanent link ---------- */
const FK=['grp','com','prov','cos','type','status','year'];
const FL={grp:'Commodity group',com:'Commodity',prov:'Province',cos:'Contractor',type:'Contract type',status:'Status',year:'Year signed'};
const val={grp:r=>r.groups,com:r=>r.com,prov:r=>r.prov,cos:r=>r.cos,type:r=>[r.type],status:r=>[r.status||'Not recorded'],year:r=>[r.year]};
const lab={grp:v=>grp[v]?.name||v,com:v=>com[v]?.name||v,prov:pn,cos:v=>v,type:v=>v,status:v=>v,year:v=>v};
let st;
const UK={grp:'group',com:'commodity',prov:'province',cos:'contractor',type:'type',status:'status',year:'year'};
const unq=v=>v&&/^".*"$/.test(v)?v.slice(1,-1):v;
let lastUrl='';
function read(){const loc=opts.location();lastUrl=loc.pathname+loc.search;const h=new URLSearchParams(loc.search),g=k=>unq(h.get(k));const sec=g('sector')||'';st={s:/^p/i.test(sec)?'P':/^m/i.test(sec)?'M':'',q:g('q')||'',view:g('view')==='cards'?'cards':'table',sort:g('sort')||'no:asc',page:Math.max(1,Math.floor(+g('page')||1)),per:[50,100].includes(+g('per'))?+g('per'):25,contract:g('contract')||'',f:{}};for(const k of FK)st.f[k]=(g(UK[k])||'').split('|').filter(Boolean)}
function write(push=true){const h=new URLSearchParams();if(st.s)h.set('sector',st.s==='M'?'mining':'petroleum');if(st.q)h.set('q',st.q);for(const k of FK)if(st.f[k].length)h.set(UK[k],st.f[k].join('|'));if(st.view!=='table')h.set('view',st.view);if(st.sort!=='no:asc')h.set('sort',st.sort);if(st.page>1)h.set('page',st.page);if(st.per!==25)h.set('per',st.per);if(st.contract)h.set('contract',st.contract);const loc=opts.location(),u=loc.pathname+(h.toString()?'?'+h:'');if(u===loc.pathname+loc.search)return;lastUrl=u;if(push)opts.push(u);else opts.replace(u)}
const active=()=>!!(st.s||st.q||FK.some(k=>st.f[k].length));
const match=(r,skip)=>(!st.s||r.sec===st.s)&&FK.every(k=>k===skip||!st.f[k].length||val[k](r).some(v=>st.f[k].includes(v)))&&(!st.q||st.q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>r.text.includes(w)));
const sel=skip=>R.filter(r=>match(r,skip));
const count=(list,f)=>{const m={};for(const r of list)for(const k of new Set(f(r)))m[k]=(m[k]||0)+1;return m};
const lead=m=>Object.entries(m).sort((a,b)=>b[1]-a[1])[0];
function setF(k,v,only){st.f[k]=only?(st.f[k].length===1&&st.f[k][0]===v?[]:[v]):(st.f[k].includes(v)?st.f[k].filter(x=>x!==v):[...st.f[k],v]);st.page=1;write();all()}

/* ---------- 1 overview ---------- */
function overview(){
 const L=sel(), byP=count(L,r=>r.prov), byC=count(L,r=>r.com), tp=lead(byP), tc=lead(byC);
 const usd=L.filter(r=>r.usd!=null), area=L.filter(r=>r.area!=null), stat=L.filter(r=>r.status);
 const sc=s=>L.filter(r=>r.status===s).length;
 $('finding').textContent=L.length?`${L.length} contract${L.length===1?'':'s'} across ${Object.keys(byP).length} of 34 provinces. ${tp?pn(tp[0])+' has the most ('+tp[1]+')':''}${tc?' and '+com[tc[0]].name.toLowerCase()+' is the most contracted commodity ('+tc[1]+').':'.'}`:'No contracts match this selection.';
 const fig=(v,l,n,act)=>act?`<button type="button" class="fig" data-fig="${act}" aria-pressed="${act==='M'&&st.s==='M'||act==='P'&&st.s==='P'}"><b>${v}</b><span>${esc(l)}</span>${n?`<small>${esc(n)}</small>`:''}</button>`:`<div class="fig"><b>${v}</b><span>${esc(l)}</span>${n?`<small>${esc(n)}</small>`:''}</div>`;
 $('figs').innerHTML=[fig(L.length,'contracts','unique contracts','all'),fig(L.filter(r=>r.sec==='M').length,'mining','','M'),fig(L.filter(r=>r.sec==='P').length,'petroleum','','P'),fig(Object.keys(byC).length,'commodities','','#commodities'),
  fig(Object.keys(byP).length+'<small> of 34</small>','provinces',`${L.reduce((n,r)=>n+r.prov.length,0)} province associations`,'#map-section'),
  fig(area.length?fmt(area.reduce((s,r)=>s+r.area,0))+' km²':'<span class="nd" style="font-size:16px">'+ND+'</span>','contract area',`${area.length} of ${L.length} records state an area`),
  fig(usd.length?money(usd.reduce((s,r)=>s+r.usd,0)):'<span class="nd" style="font-size:16px">'+ND+'</span>','committed investment',`US$ commitments only; ${usd.length} of ${L.length} records`),
  fig(stat.length?sc('Active')+sc('Production')+sc('Development')+sc('Exploration'):'<span class="nd" style="font-size:16px">'+ND+'</span>','current contracts',`active, exploration, development or production; ${stat.length} of ${L.length} state a status`)].join('');
 $('mcount').textContent=String(R.length);
 $('navf').innerHTML=active()?`${L.length} of ${R.length} shown · <button type="button" class="linkbtn" data-clear="all">Clear filters</button>`:'';
 document.querySelectorAll('.seg button[data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===st.s));
}

/* ---------- 2 map ---------- */
const FULL={x:0,y:0,w:1000,h:780};let vb={...FULL};
function map(){
 const L=sel('prov'), byP=count(L,r=>r.prov), max=Math.max(1,...Object.values(byP)), mode=$('mapview').value;
 const RAMP=['#e6e0d1','#e8d7b2','#d8bb85','#b8935a','#8a6a32','#5c4621'];
 const bin=n=>n?Math.min(5,1+Math.floor(4*Math.sqrt(n/max)+.0001)):0;
 const one=st.f.prov.length===1?st.f.prov[0]:null;
 const top=Object.entries(byP).sort((a,b)=>b[1]-a[1]).slice(0,6).map(e=>e[0]);
 const leadOf=k=>lead(count(L.filter(r=>r.prov.includes(k)),r=>r.com));
 $('map').innerHTML=codes.map(k=>{const n=byP[k]||0;let fill,op=1;if(mode==='count')fill=RAMP[bin(n)];else if(n){fill=com[leadOf(k)[0]].colour;op=(.45+.55*Math.sqrt(n/max)).toFixed(2)}else fill='#e6e0d1';
  return `<path class="p${st.f.prov.includes(k)?' sel':''}${st.f.prov.length&&!st.f.prov.includes(k)?' dim':''}" data-k="${k}" d="${P[k][1]}" fill="${fill}" fill-opacity="${op}" fill-rule="evenodd" tabindex="0" role="button" aria-pressed="${st.f.prov.includes(k)}" aria-label="${esc(pn(k))}: ${n} contract${n===1?'':'s'}"></path>`}).join('')
  +`<path class="out" d="${G.o}" fill-rule="evenodd"></path>`+top.map(k=>`<text x="${P[k][2]}" y="${P[k][3]}">${byP[k]}</text><text class="n" x="${P[k][2]}" y="${P[k][3]+20}">${esc(pn(k))}</text>`).join('');
 $('map').setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);$('map').classList.toggle('zoomed',vb.w<999);
 if(mode==='count'){const steps=['0','fewest','','','','most'];$('key').innerHTML='Number of contracts: '+RAMP.map((c,i)=>`<span><i class="sw" style="background:${c}"></i>${i===0?'none':i===1?'fewer':i===5?'more':''}</span>`).join('')}
 else{const used=[...new Set(Object.keys(byP).map(k=>leadOf(k)[0]))];$('key').innerHTML='<span style="flex-basis:100%">Colour: leading commodity in the province. Stronger colour: more contracts.</span>'+used.map(c=>`<span><i class="sw" style="background:${com[c].colour}"></i>${esc(com[c].name)}</span>`).join('')}
 // province panel
 if(one){const H=L.filter(r=>r.prov.includes(one)), o={m:H.filter(r=>r.sec==='M').length,p:H.filter(r=>r.sec==='P').length};const bc=Object.entries(count(H,r=>r.com)).sort((a,b)=>b[1]-a[1]);const cos=[...new Set(H.flatMap(r=>r.cos))];const ar=H.filter(r=>r.area!=null),us=H.filter(r=>r.usd!=null);
  $('pp').innerHTML=`<p class="fine">Province</p><h3>${esc(pn(one))}</h3><dl><div><dt>Contracts</dt><dd>${H.length}</dd></div><div><dt>Mining / petroleum</dt><dd>${o.m} / ${o.p}</dd></div><div><dt>Contract area</dt><dd class="s">${ar.length?fmt(ar.reduce((s,r)=>s+r.area,0))+' km² ('+ar.length+' records)':ND}</dd></div><div><dt>US$ commitments</dt><dd class="s">${us.length?money(us.reduce((s,r)=>s+r.usd,0))+' ('+us.length+' records)':ND}</dd></div></dl>
  <ul class="pl">${bc.map(([c,n])=>`<li><i class="sw" style="background:${com[c].colour}"></i>${esc(com[c].name)}<span>${n}</span></li>`).join('')||'<li>No contracts for the current selection.</li>'}</ul>
  <p class="fine" style="margin-top:12px">Contractors: ${esc(cos.slice(0,6).join(', ')||'none')}${cos.length>6?` and ${cos.length-6} more`:''}</p>${H.some(r=>r.prov.length>1)?`<p class="fine">${H.filter(r=>r.prov.length>1).length} of these also cover other provinces.</p>`:''}
  <div class="btns" style="margin-top:14px"><a class="btn" href="#register" style="border-color:var(--gold);color:#fff">View matching contracts</a><button type="button" class="btn" data-clear="prov">Clear province</button></div>`}
 else{const t=Object.entries(byP).sort((a,b)=>b[1]-a[1]).slice(0,10);$('pp').innerHTML=`<h3>Select a province</h3><p class="fine">Choose a province on the map or below to see its contracts, commodities and contractors.${st.f.prov.length>1?' '+st.f.prov.length+' provinces are selected.':''}</p><ul class="pl">${t.map(([k,n])=>`<li><button type="button" data-k="${k}">${esc(pn(k))}<span>${n}</span></button></li>`).join('')}</ul>`}
}
function zoom(f,cx=vb.x+vb.w/2,cy=vb.y+vb.h/2){const w=Math.min(1000,Math.max(180,vb.w*f)),h=w*.78;vb={w,h,x:Math.min(1000-w,Math.max(0,cx-(cx-vb.x)/vb.w*w)),y:Math.min(780-h,Math.max(0,cy-(cy-vb.y)/vb.h*h))};$('map').setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);$('map').classList.toggle('zoomed',vb.w<999)}

/* ---------- 3 contracts signed by year ---------- */
const NAVY='#1f3a5f',GOLD='#c9a46a';let tlPer='y',tlCols=[];
function timeline(){
 const L=sel('year'),Y=[];for(let y=Y0;y<=Y1;y++)Y.push(String(y));
 const keys=tlPer==='y'?Y:Y.flatMap(y=>[1,2,3,4].map(q=>y+'Q'+q));
 const by=Object.fromEntries(keys.map(k=>[k,{k,m:0,p:0,rs:[]}]));
 for(const r of L){const k=tlPer==='y'?r.year:r.year+'Q'+(Math.floor((+r.sig.slice(5,7)-1)/3)+1);const o=by[k];if(!o)continue;o[r.sec==='P'?'p':'m']++;o.rs.push(r)}
 tlCols=keys.map(k=>by[k]);
 const W=Math.max(300,$('yc').clientWidth),narrow=W<560,H=narrow?230:280,padL=30,padT=22,padB=26,ch=H-padT-padB,cw=W-padL;
 const max=Math.max(1,...tlCols.map(c=>c.m+c.p)),step=max<=6?1:max<=12?2:max<=30?5:10,top=Math.ceil(max/step)*step,sy=v=>padT+ch-v/top*ch;
 const n=keys.length,slot=cw/n,bw=tlPer==='y'?Math.min(56,slot*.58):Math.max(3,Math.min(16,slot*.62)),showTot=tlPer==='y'||slot>=20;
 let g='';for(let v=0;v<=top;v+=step)g+=`<line class="${v?'gl':'base'}" x1="${padL}" x2="${W}" y1="${sy(v)}" y2="${sy(v)}"/><text x="${padL-8}" y="${sy(v)+4}" text-anchor="end">${v}</text>`;
 const yf=st.f.year;
 g+=tlCols.map((c,i)=>{const x=padL+slot*i+(slot-bw)/2,t=c.m+c.p,yr=c.k.slice(0,4),dim=yf.length&&!yf.includes(yr);
  const hm=c.m/top*ch,hp=c.p/top*ch;
  return `<g class="col${dim?' dim':''}" data-i="${i}" data-y="${yr}" tabindex="0" role="button" aria-label="${plab(c.k)}: ${t} contracts, ${c.m} mining, ${c.p} petroleum. Select to filter the register to ${yr}."><rect class="hit" x="${padL+slot*i}" y="${padT}" width="${slot}" height="${ch}"/>${c.m?`<rect class="m" x="${x}" y="${sy(c.m)}" width="${bw}" height="${hm}" fill="${NAVY}"/>`:''}${c.p?`<rect class="p" x="${x}" y="${sy(c.m+c.p)}" width="${bw}" height="${hp}" fill="${GOLD}"/>`:''}${showTot&&t?`<text class="tot" x="${x+bw/2}" y="${sy(t)-6}" text-anchor="middle">${t}</text>`:''}</g>`}).join('');
 g+=Y.map((y,j)=>{const span=tlPer==='y'?1:4,x=padL+slot*(j*span+span/2);return `<text x="${x}" y="${H-6}" text-anchor="middle"${yf.includes(y)?' style="fill:var(--ink);font-weight:600"':''}>${narrow&&tlPer==='q'?"'"+y.slice(2):y}</text>`}).join('');
 if(tlPer==='q')g+=Y.slice(1).map((y,j)=>`<line class="gl" x1="${padL+slot*(j+1)*4}" x2="${padL+slot*(j+1)*4}" y1="${H-padB}" y2="${H-padB+6}"/>`).join('');
 const sv=$('ysvg');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.setAttribute('height',H);sv.innerHTML=g;
 $('yleg').innerHTML=(st.s!=='P'?`<span><i style="background:${NAVY}"></i>Mining</span>`:'')+(st.s!=='M'?`<span><i style="background:${GOLD}"></i>Petroleum</span>`:'')+`<span>${L.length} contracts, ${(tlPer==='y'?'':'by quarter, ')+(Y0===Y1?Y0:Y0+' to '+Y1)}</span>`;
 document.querySelectorAll('[data-per]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.per===tlPer));
 $('ysel').innerHTML=yf.length?`Register filtered to ${yf.sort().join(', ')}. <button type="button" class="linkbtn" data-clear="year">Clear year</button>`:'Select a column to filter the register by year.';
 $('ytip').style.display='none';
 $('ylede').textContent=(tlPer==='y'?'Annual':'Quarterly')+' distribution of mining and petroleum contracts, by date of signature.';
}
function plab(k){return k.length>4?k.slice(5)+' '+k.slice(0,4):k}
function ytip(i){const c=tlCols[i];if(!c)return;const g=document.querySelector(`#ysvg .col[data-i="${i}"]`),b=g.querySelector('.hit').getBBox(),sv=$('ysvg'),sc=sv.clientWidth/sv.viewBox.baseVal.width,t=c.m+c.p;
 const tc=count(c.rs,r=>r.com.slice(0,1)),top=Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,3);
 const ex=c.rs.slice().sort((a,b)=>a.sig<b.sig?-1:1).slice(0,3);
 const tp=$('ytip');tp.innerHTML=`<b>${plab(c.k)}</b>${t} contract${t===1?'':'s'}${st.s?'':`: ${c.m} mining, ${c.p} petroleum`}${top.length?`<br>Leading: ${top.map(([k,n])=>esc(com[k].name)+' '+n).join(', ')}`:''}${ex.length?`<br><span class="fine">${ex.map(r=>esc(r.name)).join('<br>')}${c.rs.length>3?`<br>and ${c.rs.length-3} more`:''}</span>`:''}`;
 tp.style.display='block';const x=(b.x+b.width/2)*sc,w=tp.offsetWidth,cw=$('yc').clientWidth;tp.style.left=Math.min(cw-w/2,Math.max(w/2,x))+'px';const bar=g.querySelector('rect.p,rect.m');tp.style.top=((bar?bar.getBBox().y:b.y+b.height)*sc-10)+'px'}

/* ---------- 4 commodities ---------- */
let comRows=[];
function comp(){
 const L=sel('com'), byC=count(L,r=>r.com), links=Object.values(byC).reduce((a,b)=>a+b,0)||1, max=Math.max(1,...Object.values(byC));
 const list=C.c.filter(c=>byC[c.id]).sort((a,b)=>C.g.findIndex(g=>g.id===a.group)-C.g.findIndex(g=>g.id===b.group)||byC[b.id]-byC[a.id]);
 $('stack').innerHTML=list.map(c=>`<button type="button" data-f="com" data-v="${c.id}" style="width:${(byC[c.id]/links*100).toFixed(2)}%;background:${c.colour};${st.f.com.length&&!st.f.com.includes(c.id)?'opacity:.25':''}" title="${esc(c.name)}: ${byC[c.id]}" aria-label="${esc(c.name)}: ${byC[c.id]} contracts"></button>`).join('');
 $('groups').innerHTML=C.g.map(g=>{const cs=list.filter(c=>c.group===g.id);if(!cs.length)return '';const n=L.filter(r=>r.groups.includes(g.id)).length;return `<div><h3><button type="button" data-f="grp" data-v="${g.id}" aria-pressed="${st.f.grp.includes(g.id)}">${esc(g.name)}</button><small>${n} contract${n===1?'':'s'} · ${Math.round(n/(L.length||1)*100)}%</small></h3>${cs.map(c=>`<button type="button" class="row${st.f.com.includes(c.id)?' on':''}" data-f="com" data-v="${c.id}" aria-pressed="${st.f.com.includes(c.id)}"><span>${esc(c.name)}</span><span class="bar"><i style="width:${(byC[c.id]/max*100).toFixed(1)}%;background:${c.colour}"></i></span><b>${byC[c.id]}</b></button>`).join('')}</div>`}).join('');
 const t=list.slice().sort((a,b)=>byC[b.id]-byC[a.id]).slice(0,3);
 $('comh').textContent=t.length>=3?`${t[0].name}, ${t[1].name.toLowerCase()} and ${t[2].name.toLowerCase()} lead the register`:'What is under contract';
 $('comnote').textContent=`Counts are contracts; group shares are of the ${L.length} contracts in view. A contract with two commodities counts under each. Select a commodity or group to filter the page.`;
 comRows=list.map(c=>[grp[c.group].name,c.name,byC[c.id],+(byC[c.id]/(L.length||1)*100).toFixed(1)]);
}

/* ---------- 5 matrix (all 34 provinces) ---------- */
let mxAll=false, mxData=null;
function matrix(){
 const L=sel('prov'), byP=count(L,r=>r.prov), cs=C.c.filter(c=>L.some(r=>r.com.includes(c.id))), cell={};
 for(const r of L)for(const p of r.prov)for(const c of r.com)cell[p+'|'+c]=(cell[p+'|'+c]||0)+1;
 const max=Math.max(1,...Object.values(cell)), ord=$('mxsort').value;
 let rows=codes.slice().sort(ord==='name'?(a,b)=>pn(a).localeCompare(pn(b)):(a,b)=>(byP[b]||0)-(byP[a]||0)||pn(a).localeCompare(pn(b)));
 const shown=mxAll?rows:rows.slice(0,12);
 const unplaced=L.filter(r=>!r.prov.length);
 const colTot=Object.fromEntries(cs.map(c=>[c.id,L.filter(r=>r.com.includes(c.id)).length]));
 $('mx').innerHTML=`<thead><tr><th><span style="writing-mode:horizontal-tb;transform:none">Province</span></th>${cs.map(c=>`<th><span><i class="sw" style="background:${c.colour}"></i>${esc(c.name)}</span></th>`).join('')}<th><span>Total</span></th></tr></thead>
 <tbody>${shown.map(p=>`<tr class="${byP[p]?'':'z'}"><th><button type="button" data-f="prov" data-v="${p}" data-only="1">${esc(pn(p))}</button></th>${cs.map(c=>{const n=cell[p+'|'+c.id]||0,d=n?Math.round(8+22*Math.sqrt(n/max)):0;return `<td>${n?`<button type="button" data-cell="${p}|${c.id}" title="${esc(pn(p))}, ${esc(c.name)}: ${n}" aria-label="${esc(pn(p))}, ${esc(c.name)}: ${n} contracts"><i style="width:${d}px;height:${d}px;background:${c.colour}"></i></button>`:''}</td>`}).join('')}<td class="t">${byP[p]||0}</td></tr>`).join('')}
 ${mxAll&&unplaced.length?`<tr><th>Province not stated</th>${cs.map(c=>{const n=unplaced.filter(r=>r.com.includes(c.id)).length;return `<td>${n||''}</td>`}).join('')}<td class="t">${unplaced.length}</td></tr>`:''}</tbody>
 <tfoot><tr><th>Contracts</th>${cs.map(c=>`<td>${colTot[c.id]}</td>`).join('')}<td class="t">${L.length}</td></tr></tfoot>`;
 $('mxall').textContent=mxAll?'Show the 12 leading provinces':'Show all 34 provinces';$('mxall').setAttribute('aria-expanded',mxAll);
 const tp=rows[0];$('mxh').textContent=byP[tp]?`${pn(tp)} leads, with ${byP[tp]} contract${byP[tp]===1?'':'s'}`:'Where each commodity is contracted';
 mxData={header:['Province',...cs.map(c=>c.name),'Total'],rows:rows.map(p=>[pn(p),...cs.map(c=>cell[p+'|'+c.id]||0),byP[p]||0]).concat(unplaced.length?[['Province not stated',...cs.map(c=>unplaced.filter(r=>r.com.includes(c.id)).length),unplaced.length]]:[])};
}

/* ---------- 6 petroleum ---------- */
let epscRows=[];
function blocks(){
 if(st.s==='M'){$('blocks').innerHTML='<p class="empty">Mining is selected. Choose All contracts or Petroleum to see the petroleum blocks.</p>';epscRows=[];return}
 const L=sel().filter(r=>r.sec==='P'), max=Math.max(1,...L.map(r=>r.area||0));
 $('blocks').innerHTML=L.length?L.map(r=>{const e=r.epsc||{};return `<button type="button" class="blk" data-open="${r.id}"><span class="m">${esc(r.ref||'')}</span><h3>${esc(r.block||r.name)}</h3><span class="m">${esc(r.basin||'Basin not disclosed')} · ${esc(r.prov.map(pn).join(', ')||'Province not stated')}</span><span class="m">${r.com.map(c=>`<i class="sw" style="background:${com[c].colour}"></i>${esc(com[c].name)}`).join(' ')}</span><span class="ab"><i style="width:${r.area?(r.area/max*100).toFixed(1):0}%"></i></span><span class="m">${r.area?fmt(r.area)+' km²':'Area not disclosed'} · signed ${date(r.sig)}</span>
  <dl><dt>Operator</dt><dd>${esc(r.op||ND)}</dd><dt>Exploration period</dt><dd>${esc(r.expl||ND)}</dd><dt>Firm programme</dt><dd>${e.firm?e.firm.length+' commitment'+(e.firm.length===1?'':'s'):ND}</dd><dt>Royalty</dt><dd>${esc(e.royalty||ND)}</dd></dl><span class="st">${esc(r.status||'Status not recorded')}</span></button>`}).join(''):'<p class="empty">No petroleum contracts match the current filters.</p>';
 epscRows=L.map(r=>{const e=r.epsc||{};return [r.ref||'',r.block||'',r.basin||'',r.com.map(c=>com[c].name).join('; '),r.prov.map(pn).join('; '),r.area??'',r.cos.join('; '),r.op||'',r.sig,r.eff||'',r.expl||'',r.status||'',(e.firm||[]).join('; '),(e.cond||[]).join('; '),e.royalty||'',e.cost||'',e.profit||'',e.bonus||'']});
}

/* ---------- 7 register ---------- */
const COLS=[['no','No.',r=>r.no,1],['name','Contract',r=>r.name],['com','Commodity',r=>r.com.map(c=>com[c].name).join(', ')],['cos','Contractor',r=>r.cos.join(', ')],['prov','Province',r=>r.prov.map(pn).join(', ')||'Not stated'],['type','Type',r=>r.type],['status','Status',r=>r.status||'Not recorded'],['sig','Signed',r=>r.sig]];
let regList=[];
function facets(){
 const open=[...document.querySelectorAll('#facets details[open]')].map(d=>d.dataset.k);
 $('facets').innerHTML=['com','prov','status','grp','cos','type','year'].map(k=>{const c=count(sel(k),val[k]);const vals=[...new Set(R.flatMap(val[k]))].sort((a,b)=>k==='year'?b.localeCompare(a):String(lab[k](a)).localeCompare(String(lab[k](b))));
  return `<details class="facet" data-k="${k}"${open.includes(k)?' open':''}><summary>${FL[k]}${st.f[k].length?' · '+st.f[k].length:''}</summary><div class="fb" role="group" aria-label="${FL[k]}">${vals.map(v=>`<label class="${c[v]?'':'dim'}"><input type="checkbox" data-f="${k}" data-v="${esc(v)}"${st.f[k].includes(v)?' checked':''}>${k==='com'?`<i class="sw" style="background:${com[v].colour}"></i>`:''}${esc(lab[k](v))}<span>${c[v]||0}</span></label>`).join('')}</div></details>`}).join('');
 const ch=FK.flatMap(k=>st.f[k].map(v=>[k,v]));
 $('chips').innerHTML=(st.s?`<button type="button" class="chip" data-seg="">Sector: ${st.s==='M'?'Mining':'Petroleum'} ×</button>`:'')+(st.q?`<button type="button" class="chip" data-clearq="1">Search: “${esc(st.q)}” ×</button>`:'')+ch.map(([k,v])=>`<button type="button" class="chip" data-f="${k}" data-v="${esc(v)}" aria-label="Remove ${esc(FL[k])}: ${esc(lab[k](v))}">${esc(FL[k])}: ${esc(lab[k](v))} ×</button>`).join('')+(active()?'<button type="button" class="linkbtn" data-clear="all">Clear all</button>':'');
}
function register(){
 const [key,dir]=st.sort.split(':'), col=COLS.find(c=>c[0]===key)||COLS[0];
 regList=sel().sort((a,b)=>{const x=col[2](a),y=col[2](b);return (typeof x==='number'?x-y:String(x).localeCompare(String(y)))*(dir==='desc'?-1:1)});
 const n=regList.length, pages=Math.max(1,Math.ceil(n/st.per));if(st.page>pages)st.page=pages;
 const from=(st.page-1)*st.per, page=regList.slice(from,from+st.per);
 $('count').textContent=n===R.length?`${n} contracts`:`${n} of ${R.length} contracts`;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===st.view));
 if(!n){$('reglist').innerHTML=`<div class="emptyreg"><p>No contracts match these filters.</p><button type="button" class="btn solid" data-clear="all">Reset all filters</button></div>`;$('pager').innerHTML='';return}
 if(st.view==='cards')$('reglist').innerHTML=`<div class="cards">${page.map(r=>`<button type="button" class="card" data-open="${r.id}"><i class="st" style="background:linear-gradient(${r.com.map((c,j,a)=>`${com[c].colour} ${j/a.length*100}% ${(j+1)/a.length*100}%`).join(',')})"></i><b>${esc(r.name)}</b><span>${esc(r.com.map(c=>com[c].name).join(', '))} · ${esc(r.prov.map(pn).join(', ')||'Province not stated')}</span><span>${esc(r.cos.join(', '))} · ${date(r.sig)}${r.status?' · '+esc(r.status):''}</span></button>`).join('')}</div>`;
 else $('reglist').innerHTML=`<div class="tbl"><table class="stack"><thead><tr>${COLS.map(c=>`<th scope="col" aria-sort="${c[0]===key?(dir==='desc'?'descending':'ascending'):'none'}"><button type="button" data-sort="${c[0]}">${c[1]}<i aria-hidden="true">${c[0]===key?(dir==='desc'?'↓':'↑'):''}</i></button></th>`).join('')}</tr></thead><tbody>${page.map(r=>`<tr><td class="n" data-l="No.">${r.no}</td><td data-l="Contract"><button type="button" class="nm" data-open="${r.id}">${esc(r.name)}</button></td><td data-l="Commodity">${r.com.map(c=>`<span style="white-space:nowrap"><i class="sw" style="background:${com[c].colour}"></i>${esc(com[c].name)}</span>`).join(' ')}</td><td data-l="Contractor">${esc(r.cos.join(', '))}</td><td data-l="Province">${esc(r.prov.map(pn).join(', ')||'Not stated')}</td><td data-l="Type">${esc(r.type)}</td><td data-l="Status">${esc(r.status||'Not recorded')}</td><td data-l="Signed" style="white-space:nowrap">${date(r.sig)}</td></tr>`).join('')}</tbody></table></div>`;
 $('pager').innerHTML=`<span>${from+1}–${Math.min(from+st.per,n)} of ${n}</span><div class="btns" style="align-items:center"><button type="button" class="btn" data-page="${st.page-1}"${st.page<=1?' disabled':''}>Previous</button><label class="fine">Page <select id="pg" aria-label="Page">${Array.from({length:pages},(_,i)=>`<option${i+1===st.page?' selected':''}>${i+1}</option>`).join('')}</select> of ${pages}</label><button type="button" class="btn" data-page="${st.page+1}"${st.page>=pages?' disabled':''}>Next</button></div><label class="fine">Rows per page <select id="per">${[25,50,100].map(v=>`<option${v===st.per?' selected':''}>${v}</option>`).join('')}</select></label>`;
}

/* ---------- contract profile ---------- */
function section(id,title,rows,extra=''){const have=rows.filter(r=>r[1]!=null&&r[1]!==''&&!(Array.isArray(r[1])&&!r[1].length)), miss=rows.filter(r=>!have.includes(r)).map(r=>r[0].toLowerCase());
 return `<div class="ps"><h3><span>${id}</span>${title}</h3>${have.length?`<dl>${have.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(Array.isArray(v)?v.join(', '):v)}</dd></div>`).join('')}</dl>`:''}${extra}${miss.length?`<p class="miss">${ND}: ${esc(miss.join(', '))}.</p>`:''}</div>`}
function profile(){
 const r=byId[st.contract];const dr=$('drawer');
 if(!r){dr.classList.remove('open');document.body.style.overflow='';return}
 const e=r.epsc, pet=r.sec==='P';
 const inv=r.inv?(r.inv.basis==='commitment'?(r.inv.currency==='USD'?money(r.inv.amount):r.inv.currency+' '+fmt(r.inv.amount/1e6)+' m'):null):null;
 $('db').innerHTML=`<div class="dtop"><button type="button" class="x" data-close="1">← Back to the register</button><div class="btns"><button type="button" class="btn" data-dl="print-contract">Print or PDF</button><button type="button" class="btn" id="copy2">Copy link</button></div></div>
 <p class="ref" style="margin-top:12px">${esc([r.ref,pet?'Petroleum':'Mining',SAMPLE?'Sample record':opts.verification[r.ver]].filter(Boolean).join(' · '))}</p><h2 id="dt">${esc(r.name)}</h2>
 <svg class="mini" viewBox="0 0 1000 780" aria-hidden="true">${codes.map(k=>`<path d="${P[k][1]}" fill-rule="evenodd" class="${r.prov.includes(k)?'on':''}"></path>`).join('')}</svg>
 ${section('A','General information',[['Contract type',r.type],['Commodity',r.com.map(c=>com[c].name)],['Commodity group',r.groups.map(g=>grp[g].name)],['Awarding authority',r.auth],['Award method',r.method],['Signature date',date(r.sig)],['Effective date',date(r.eff)],['Expiry date',date(r.exp)],['Term',r.term?r.term+' years':null],['Current status',r.status]])}
 ${section('B','Contractor',[['Contractor',r.cos],['Operator',r.op]])}
 ${section('C','Geography',[['Province',r.prov.map(pn)],['District and locality',r.dist],...(pet?[['Basin',r.basin],['Block',r.block]]:[]),['Contract area',r.area!=null?fmt(r.area)+' km²':null]],'<p class="miss">The map shows the provinces named in the source, not the contract boundary.</p>')}
 ${pet?section('D','Exploration and production sharing terms',[['Exploration period',r.expl],['Royalty',e?.royalty],['Cost recovery limit',e?.cost],['Profit sharing',e?.profit],['Signature bonus',e?.bonus],['Relinquishment',e?.relinq],['Guarantee',e?.guarantee]],(e&&(e.firm||e.cond))?`<div class="wp"><div><h4>Firm work commitments</h4><ul>${(e.firm||[]).map(x=>`<li>${esc(x)}</li>`).join('')||`<li class="nd">${ND}</li>`}</ul></div><div class="c"><h4>Conditional commitments</h4><ul>${(e.cond||[]).map(x=>`<li>${esc(x)}</li>`).join('')||`<li class="nd">${ND}</li>`}</ul></div></div>`:''):section('D','Commercial and fiscal terms',[['Committed investment',inv],['Royalty',r.royalty]])}
 ${pet?section('E','Commercial terms',[['Committed investment',inv]]):section('E','Technical commitments',[['Mining and processing',r.tech]])}
 ${section('F','Social and environmental obligations',[['Employment',r.emp],['Community development',r.social]])}
 <div class="ps"><h3><span>G</span>Contract history</h3><p class="fine">${r.hist.length?r.hist.map(h=>`${date(h.date)}: ${esc(h.event)}`).join('<br>'):`${date(r.sig)}: contract signed.`}</p></div>
 <div class="ps"><h3><span>H</span>Sources</h3><p class="fine">${r.src.length?r.src.map(s=>s.url?`<a href="${esc(s.url)}" rel="noopener noreferrer" target="_blank">${esc(s.title||s.issuer||s.url)}</a>`:esc([s.issuer,s.title,s.reference,s.page?'page '+s.page:''].filter(Boolean).join(', '))).join('<br>'):(SAMPLE?'Sample record: no sources.':'No sources listed.')}</p>${r.pub?`<dl class="aslisted" dir="rtl" lang="fa">${[['province','ولایت'],['locality','ساحه معدن'],['commodity','مواد معدنی'],['signed','تاریخ عقد قرارداد'],['end','تاریخ ختم یا مدت قرارداد'],['status','حالت']].map(([k,l])=>`<div><dt>${l}</dt><dd>${esc(r.pub[k]||'—')}</dd></div>`).join('')}</dl><p class="miss">The row as listed in the source, in Dari. English names are Zarvan transliterations; the Dari text is authoritative.</p>`:''}${r.notes.length?`<p class="miss"><b>Source notes:</b> ${r.notes.map(esc).join(' ')}</p>`:''}</div>
 <div class="ps"><h3><span>I</span>Related information</h3><p class="fine">${R.filter(o=>o.id!==r.id&&o.cos.some(c=>r.cos.includes(c))).slice(0,4).map(o=>`<button type="button" class="linkbtn" data-open="${o.id}">${esc(o.name)}</button>`).join(' ')||'No related records yet.'}</p></div>
 <div class="penq"><span>Need a detailed assessment of this contract?</span><a class="btn" href="${esc(opts.enquiryHref(r))}" data-nav="1">Enquire about ${esc(r.ref||'this contract')}</a></div>`;
 if(!dr.classList.contains('open')){dr.classList.add('open');document.body.style.overflow='hidden';dr.querySelector('.x').focus()}
 dr.querySelector('.dp').scrollTop=0;
}
function openC(id){st.contract=id;write();profile()}
function closeC(){st.contract='';write();profile()}

/* ---------- downloads: real files, independent of any host ---------- */
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const filtersText=()=>{const p=[];if(st.s)p.push('sector: '+(st.s==='M'?'Mining':'Petroleum'));if(st.q)p.push('search: "'+st.q+'"');for(const k of FK)if(st.f[k].length)p.push(FL[k].toLowerCase()+': '+st.f[k].map(lab[k]).join(', '));return p.join('; ')||'none (complete register)'};
const ABOUT=(title,n,filtered)=>[['Zarvan Consultancy',title],['Generated',today()],['Data updated',UPDATED],['Records',n],['Filters',filtered?filtersText():'none (complete register)'],['Counting','One row per contract. Province and commodity totals can exceed the number of contracts.'],['Disclaimer',DISC]].concat(SAMPLE?[['Sample data','ILLUSTRATIVE SAMPLE DATA. NOT REAL CONTRACTS.']]:[]);
const REGH=['No.','Reference','Contract','Sector','Contract type','Commodities','Provinces','Districts','Contractors','Operator','Signed','Effective','Term (years)','Status','Area (km²)','Investment','Currency','Basis','Locality as listed','Commodity as listed','Signed as listed','End or term as listed','Status as listed','Source notes'];
const regRow=r=>[r.no,r.ref||'',r.name,r.sec==='M'?'Mining':'Petroleum',r.type,r.com.map(c=>com[c].name).join('; '),r.prov.map(pn).join('; '),r.dist.join('; '),r.cos.join('; '),r.op||'',r.sig,r.eff||'',r.term??'',r.status||'',r.area??'',r.inv?.amount??'',r.inv?.currency||'',r.inv?.basis||'',r.pub?.locality||'',r.pub?.commodity||'',r.pub?.signed||'',r.pub?.end||'',r.pub?.status||'',r.notes.join(' ')];
function save(name,blob){const u=URL.createObjectURL(blob),a=Object.assign(document.createElement('a'),{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
function csv(name,title,header,rows,filtered){const c=v=>{const s=String(v??'');return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};save(`${SAMPLE?'SAMPLE-':''}${name}-${today()}.csv`,new Blob(['\ufeff'+[`# Zarvan Consultancy. ${title}${SAMPLE?' (ILLUSTRATIVE SAMPLE DATA)':''}`,`# Generated ${today()}; data updated ${UPDATED}; filters: ${filtered?filtersText():'none'}`,`# ${DISC}`,header.map(c).join(','),...rows.map(r=>r.map(c).join(','))].join('\n')],{type:'text/csv;charset=utf-8'}))}
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=b=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&0xff]^(c>>>8);return(c^0xffffffff)>>>0};
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;for(const f of files){const nm=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;const l=new DataView(new ArrayBuffer(30));l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint32(14,crc,true);l.setUint32(18,sz,true);l.setUint32(22,sz,true);l.setUint16(26,nm.length,true);parts.push(new Uint8Array(l.buffer),nm,f.data);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+sz}
 const cs=cen.reduce((n,p)=>n+p.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);const all=[...parts,...cen,new Uint8Array(e.buffer)],out=new Uint8Array(all.reduce((n,p)=>n+p.length,0));let o=0;for(const p of all){out.set(p,o);o+=p.length}return out}
const xe=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
const colN=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+((i-1)%26))+s;return s};
const sheet=s=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${s.widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>{if(v===null||v===undefined||v==='')return '';const ref=colN(ci)+(ri+1),sty=ri===0?' s="1"':'';return typeof v==='number'&&isFinite(v)?`<c r="${ref}"${sty}><v>${v}</v></c>`:`<c r="${ref}" t="inlineStr"${sty}><is><t xml:space="preserve">${xe(String(v))}</t></is></c>`}).join('')}</row>`).join('')}</sheetData></worksheet>`;
function xlsx(name,title,header,rows,filtered){const sheets=[{name:title.slice(0,31),rows:[header,...rows],widths:header.map((_,i)=>i===2||i===0&&header[0]==='Province'?30:16)},{name:'About',rows:ABOUT(title,rows.length,filtered),widths:[22,110]}];const e=new TextEncoder();
 const files=[{name:'[Content_Types].xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`},
 {name:'_rels/.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`},
 {name:'xl/workbook.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`},
 {name:'xl/_rels/workbook.xml.rels',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
 {name:'xl/styles.xml',data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`},
 ...sheets.map((s,i)=>({name:`xl/worksheets/sheet${i+1}.xml`,data:sheet(s)}))].map(f=>({name:f.name,data:e.encode(f.data)}));
 save(`${SAMPLE?'SAMPLE-':''}${name}-${today()}.xlsx`,new Blob([zip(files)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))}
function printView(mode){document.documentElement.dataset.print=mode;const done=()=>{delete document.documentElement.dataset.print;window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);print();setTimeout(done,1500)}
function download(k){
 if(k==='xlsx-all')return xlsx('zarvan-contract-register','Contract register',REGH,R.map(regRow),false);
 if(k==='xlsx')return xlsx('zarvan-contract-register-filtered','Contract register',REGH,regList.map(regRow),true);
 if(k==='csv')return csv('zarvan-contract-register-filtered','Contract register',REGH,regList.map(regRow),true);
 if(k==='print')return printView('register');
 if(k==='print-contract')return printView('contract');
 const CH=['Group','Commodity','Contracts','Share of contracts (%)'], EH=['Reference','Block','Basin','Hydrocarbon','Provinces','Area (km²)','Contractor','Operator','Signed','Effective','Exploration period','Status','Firm commitments','Conditional commitments','Royalty','Cost recovery','Profit sharing','Signature bonus'];
 if(k==='com-xlsx')return xlsx('commodity-distribution','Commodity distribution',CH,comRows,true);
 if(k==='com-csv')return csv('commodity-distribution','Commodity distribution',CH,comRows,true);
 if(k==='mx-xlsx')return xlsx('province-commodity-matrix','Province and commodity matrix',mxData.header,mxData.rows,true);
 if(k==='mx-csv')return csv('province-commodity-matrix','Province and commodity matrix',mxData.header,mxData.rows,true);
 if(k==='epsc-xlsx')return xlsx('petroleum-contracts','Petroleum contracts',EH,epscRows,true);
 if(k==='epsc-csv')return csv('petroleum-contracts','Petroleum contracts',EH,epscRows,true);
}

/* ---------- events ---------- */
function all(){overview();map();timeline();comp();matrix();blocks();facets();register();profile()}
function copy(){navigator.clipboard?.writeText(location.href).then(()=>{},()=>{})}
on(document,'click',e=>{
 const t=e.target.closest('button,a,[data-open]');if(!t||!root.contains(t))return;const d=t.dataset;
 if(t.tagName==='A'&&d.nav){e.preventDefault();const href=t.getAttribute('href');st.contract='';profile();opts.go(href);return}
 if(t.tagName==='A'&&(t.getAttribute('href')||'').startsWith('#')){e.preventDefault();if(d.close)closeC();document.getElementById(t.getAttribute('href').slice(1))?.scrollIntoView({behavior:'smooth'});return}
 if(d.close){if(t.tagName!=='A')e.preventDefault();closeC();return}
 if(d.open){openC(d.open);return}
 if(d.s!==undefined&&t.closest('.seg')){st.s=d.s;st.page=1;write();all();return}
 if(d.seg!==undefined){st.s='';st.page=1;write();all();return}
 if(d.fig){if(d.fig==='all'){st.s='';for(const k of FK)st.f[k]=[];st.q='';$('q').value=''}else if(d.fig==='M'||d.fig==='P')st.s=st.s===d.fig?'':d.fig;else{document.querySelector(d.fig).scrollIntoView({behavior:'smooth'});return}st.page=1;write();all();return}
 if(d.clear){if(d.clear==='all'){st.s='';st.q='';$('q').value='';for(const k of FK)st.f[k]=[]}else st.f[d.clear]=[];st.page=1;write();all();return}
 if(d.clearq){st.q='';$('q').value='';st.page=1;write();all();return}
 if(d.cell){const[p,c]=d.cell.split('|');st.f.prov=[p];st.f.com=[c];st.page=1;write();all();$('register').scrollIntoView({behavior:'smooth'});return}
 if(d.f&&t.tagName==='BUTTON'){setF(d.f,d.v,!!d.only);return}
 if(d.k&&t.tagName==='BUTTON'){setF('prov',d.k,true);return}
 if(d.sort){const[k,dir]=st.sort.split(':');st.sort=d.sort+':'+(k===d.sort&&dir==='asc'?'desc':'asc');st.page=1;write();register();return}
 if(d.page){st.page=+d.page;write();register();$('register').scrollIntoView({behavior:'smooth'});return}
 if(d.view){st.view=d.view;write();register();return}
 if(d.dl){download(d.dl);return}
 if(t.id==='copy'||t.id==='copy2'){copy();t.textContent='Link copied';setTimeout(()=>t.textContent='Copy link',1500)}
});
on(document,'change',e=>{const t=e.target;if(t.matches('input[data-f]')){setF(t.dataset.f,t.dataset.v);return}if(t.id==='pg'){st.page=+t.value;write();register();return}if(t.id==='per'){st.per=+t.value;st.page=1;write();register();return}if(t.id==='mapview'){map();return}if(t.id==='mxsort'){matrix();return}});
on(document,'keydown',e=>{if(e.key==='Escape'&&st.contract){closeC();return}const k=e.target.dataset?.k,o=e.target.dataset?.open;if((e.key==='Enter'||e.key===' ')&&(k&&e.target.tagName==='path'||o&&e.target.tagName==='I')){e.preventDefault();k?setF('prov',k,true):openC(o)}});
$('drawer').addEventListener('click',e=>{if(e.target.id==='drawer')closeC()});
$('mxall').addEventListener('click',()=>{mxAll=!mxAll;matrix()});
document.querySelectorAll('[data-per]').forEach(b=>b.addEventListener('click',()=>{tlPer=b.dataset.per;timeline()}));
let ro;{const sv=$('ysvg');const ix=e=>e.target.closest&&e.target.closest('.col');
 sv.addEventListener('pointerover',e=>{const g=ix(e);if(g)ytip(+g.dataset.i)});
 sv.addEventListener('pointerleave',()=>{$('ytip').style.display='none'});
 sv.addEventListener('focusin',e=>{const g=ix(e);if(g)ytip(+g.dataset.i)});
 sv.addEventListener('focusout',()=>{$('ytip').style.display='none'});
 const pick=g=>{const i=+g.dataset.i;setF('year',g.dataset.y,true);const n=document.querySelector(`#ysvg .col[data-i="${i}"]`);if(n){n.focus({preventScroll:true});ytip(i)}};
 sv.addEventListener('click',e=>{const g=ix(e);if(g)pick(g)});
 sv.addEventListener('keydown',e=>{const g=ix(e);if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(g)}});
 let rw=0;ro=new ResizeObserver(()=>{const w=$('yc').clientWidth;if(w!==rw){rw=w;timeline()}}).observe($('yc'))}
let qt;$('q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{st.q=e.target.value.trim();st.page=1;write(false);overview();map();timeline();comp();matrix();blocks();facets();register()},200)});
const unsub=opts.subscribe(()=>{const loc=opts.location();if(loc.pathname!==opts.path||loc.pathname+loc.search===lastUrl)return;read();$('q').value=st.q;all()});
// map tooltip, zoom, pan, pinch
const svg=$('map');
svg.addEventListener('pointermove',e=>{const k=e.target.dataset?.k;const tip=$('tip');if(!k||e.pointerType!=='mouse'){tip.style.display='none';return}const L=sel('prov').filter(r=>r.prov.includes(k));const bc=Object.entries(count(L,r=>r.com)).sort((a,b)=>b[1]-a[1]).slice(0,3);const box=$('mapbox').getBoundingClientRect();tip.style.display='block';tip.style.left=(e.clientX-box.left)+'px';tip.style.top=(e.clientY-box.top)+'px';tip.innerHTML=`<b>${esc(pn(k))}</b>${L.length} contract${L.length===1?'':'s'}${bc.length?'<br>'+bc.map(([c,n])=>`${esc(com[c].name)} ${n}`).join(' · '):''}`});
svg.addEventListener('pointerleave',()=>$('tip').style.display='none');
const toSvg=(x,y)=>{const r=svg.getBoundingClientRect();return{x:vb.x+(x-r.left)/r.width*vb.w,y:vb.y+(y-r.top)/r.height*vb.h}};
const ptrs=new Map();let drag=null,moved=false;
svg.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;const p=[...ptrs.values()];drag={x:e.clientX,y:e.clientY,vb:{...vb},dist:p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}});
svg.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)||!drag)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...ptrs.values()];
 if(p.length===2&&drag.dist){const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);const m=toSvg((p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2);vb={...drag.vb};zoom(drag.dist/d,m.x,m.y);moved=true;return}
 if(vb.w>=999)return;const r=svg.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*drag.vb.w,dy=(e.clientY-drag.y)/r.height*drag.vb.h;if(Math.abs(dx)+Math.abs(dy)>4){moved=true;svg.setPointerCapture?.(e.pointerId)}
 vb={...vb,x:Math.min(1000-vb.w,Math.max(0,drag.vb.x-dx)),y:Math.min(780-vb.h,Math.max(0,drag.vb.y-dy))};svg.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`)});
const up=e=>{ptrs.delete(e.pointerId);if(!ptrs.size)drag=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
svg.addEventListener('click',e=>{if(moved){moved=false;return}const k=e.target.dataset?.k;if(k)setF('prov',k,true)},true);
svg.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey||$('mapbox').classList.contains('full')))return;e.preventDefault();const p=toSvg(e.clientX,e.clientY);zoom(e.deltaY>0?1.2:1/1.2,p.x,p.y)},{passive:false});
$('zin').onclick=()=>zoom(1/1.4);$('zout').onclick=()=>zoom(1.4);$('zreset').onclick=()=>{vb={...FULL};zoom(1)};
$('zfull').onclick=()=>{const b=$('mapbox'),on=!b.classList.contains('full');b.classList.toggle('full',on);$('zfull').textContent=on?'Exit full screen':'Full screen';document.body.style.overflow=on?'hidden':''};
on(document,'keydown',e=>{if(e.key==='Escape'&&$('mapbox').classList.contains('full'))$('zfull').click()});
read();$('q').value=st.q;all();
return ()=>{ac.abort();unsub();ro?.disconnect();clearTimeout(qt);document.body.style.overflow=''};
}
