// Isometric drawing for the investment and project development workflow.
// Geometry and colours come from the supplied Zarvan_Investment_Project_Development_2.5D
// (index.html); this module returns the same SVG markup. Changes from the supplied file:
// the road truck is moved clear of stage marker 6, and the builder can run more than once.
/* eslint-disable */
const C={ink:'#25383c',navy:'#29484d',teal:'#527a7c',mid:'#78a09c',light:'#b5c8bd',pale:'#dbe3da',paper:'#f4f4ed',gold:'#ba955a',goldLight:'#dec191',sand:'#c2b49b',rock:'#9a8b76',steel:'#94a4a2',dark:'#526464',white:'#fdfdf8',red:'#a27564'};
const p=(x,y,z=0)=>[260+x*.95-y*.64,146+x*.135+y*.48-z];
const pt=(a)=>a.map(v=>Number(v.toFixed(2))).join(',');
const poly=(points,fill,stroke='none',sw=1)=>'<polygon points="'+points.map(pt).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linejoin="round"/>';
const P=(coords)=>coords.map(v=>p(...v));
function plate(x,y,w,d,z=0,fill=C.paper,stroke='none'){return poly(P([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]]),fill,stroke)}
function box(x,y,z,w,d,h,top=C.paper,left=C.steel,right=C.dark,stroke='none'){let a=p(x,y,z+h),b=p(x+w,y,z+h),c=p(x+w,y+d,z+h),e=p(x,y+d,z+h),bb=p(x+w,y,z),cc=p(x+w,y+d,z),ee=p(x,y+d,z);return poly([e,c,cc,ee],left,stroke)+poly([b,c,cc,bb],right,stroke)+poly([a,b,c,e],top,stroke)}
function line(points,col=C.ink,width=2,extra=''){return '<polyline points="'+P(points).map(pt).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>'}
function circle(x,y,r,fill,stroke='none',sw=1){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'}
function ell(x,y,rx,ry,fill,stroke='none',sw=1){let op=fill.length===9&&fill[0]==='#'?parseInt(fill.slice(7),16)/255:1;return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+(op<1?fill.slice(0,7):fill)+'" fill-opacity="'+op+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'}
function cyl(x,y,z,r,h,top=C.paper,body=C.steel,edge=C.dark){let [cx,cy]=p(x,y,z+h),[,b]=p(x,y,z),rx=r*1.12,ry=r*.53;return '<path d="M'+(cx-rx)+' '+cy+' L'+(cx-rx)+' '+b+' A'+rx+' '+ry+' 0 0 0 '+(cx+rx)+' '+b+' L'+(cx+rx)+' '+cy+'Z" fill="'+body+'" stroke="'+edge+'" stroke-width=".7"/>'+ell(cx,cy,rx,ry,top,edge,.7)}
function grp(content,cls='',delay=0,more=''){return '<g class="'+cls+'" style="animation-delay:'+delay+'s" '+more+'>'+content+'</g>'}
function lbl(x,y,text,fill=C.ink,size=11,weight=600){return '<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-family="system-ui,sans-serif" font-size="'+size+'" font-weight="'+weight+'" text-anchor="middle" letter-spacing=".55">'+text+'</text>'}
function cleanLabel(x,y,text){let w=Math.max(70,text.length*6.4+16);return '<rect x="'+(x-w/2)+'" y="'+(y-12)+'" width="'+w+'" height="21" rx="3" fill="#fafbf8" stroke="#b3bfba"/>'+lbl(x,y+2,text,C.ink,10)}
function pin(x,y,z,col=C.gold){let [a,b]=p(x,y,z);return grp(ell(a,b+1,12,5,'#8f9e935a')+'<path d="M'+a+' '+b+' C'+(a-7)+' '+(b-10)+' '+(a-13)+' '+(b-16)+' '+(a-13)+' '+(b-23)+' A13 13 0 1 1 '+(a+13)+' '+(b-23)+' C'+(a+13)+' '+(b-16)+' '+(a+7)+' '+(b-10)+' '+a+' '+b+'Z" fill="'+col+'"/>'+circle(a,b-23,5,C.white),'floaty',.3)}
function person(x,y,z=0,coat=C.navy,helmet=false){let [a,b]=p(x,y,z);return '<g transform="translate('+a+' '+b+')">'+ell(0,1,13,5,'#485a552c')+'<path d="M-5 -24l-3 23h6l6-20m1-3 2 23h6l-2-26" fill="#304044"/><path d="M-11 -48q11-6 22 0l-2 26h-19z" fill="'+coat+'"/><path d="M-11 -44l-9 17 4 3 10-13 M11 -44l9 15-4 3-10-12" fill="'+coat+'"/><path d="M-5 -51l5 8 5-8" fill="#e6e9df"/><path d="M-3 -43l3 11 3-11-3-4z" fill="'+C.gold+'"/>'+circle(0,-59,8,'#bd946e')+(helmet?'<path d="M-9 -60a9 9 0 0 1 18 0v2H-9z" fill="#e0b768"/><rect x="-11" y="-58" width="22" height="3" rx="1" fill="#caa04b"/>':'<path d="M-8 -60a8 8 0 0 1 16-2l-1 5-6-4-7 3z" fill="#394246"/>')+'</g>'}
function paper(x,y,z,w=78,d=54,type='lines',fill='#fdfcf8'){let r=box(x,y,z,w,d,2,fill,'#d7ddd4','#b9c9bf');let l=(a,b,c,dd,col,width=1.5)=>line([[x+a,y+b,z+3],[x+c,y+dd,z+3]],col,width);r+=l(8,10,w*.65,10,C.teal,2.4);if(type==='check'){for(let i=0;i<3;i++){let yy=22+i*10;r+=l(9,yy,13,yy+3,C.gold,1.8)+l(13,yy+3,19,yy-3,C.gold,1.8)+l(25,yy,w-9,yy,C.steel,1.3)}}else if(type==='chart'){for(let i=0;i<4;i++)r+=plate(x+10+i*13,y+30-(i%3)*3,8,12+(i%3)*3,z+3,i%2?C.teal:C.gold)}else{for(let i=0;i<4;i++)r+=l(8,21+i*7,w-9-(i%2)*13,21+i*7,C.steel,1.1)}return r}
function base(){let s=ell(480,424,330,46,'#243d371d');s+=box(10,12,-21,490,300,21,'#cbd4ca','#7f918a','#617673');s+=plate(18,20,474,284,.4,'#e4e9e1','#d1d9cf');return s}
function terrain(x,y,z,w,d){let out=box(x,y,z,w,d,8,'#c6b89e','#a18e76','#8d7761');const cols=['#b5a68c','#cdbda0','#a29178','#d7c7af'];for(let i=0;i<5;i++){let xx=x+24+i*w/5,yy=y+d*.45+(i%2?12:-9),h=19+(i%3)*10;let v=[[xx-w*.17,yy+d*.18,z+8],[xx,yy-d*.22,z+h],[xx+w*.22,yy+d*.18,z+8]];out+=poly(P(v),cols[i%4]);out+=poly(P([[xx,yy-d*.22,z+h],[xx+w*.22,yy+d*.18,z+8],[xx+w*.12,yy+d*.36,z+8]]),'#a18c74')}for(let i=0;i<6;i++)out+=line([[x+10,y+d*.7+i*2,z+9],[x+w*.37,y+d*.6+i*3,z+9],[x+w*.65,y+d*.73+i*3,z+9],[x+w-8,y+d*.5+i*4,z+9]],'#ad9c84',1);return out}
function tree(x,y,z=0){let s=box(x-2,y-2,z,4,4,15,'#977c59','#8f7657','#80694b');let [a,b]=p(x,y,z+22);return s+ell(a,b,13,17,'#7b9584')+ell(a-5,b+3,10,12,'#8fa897')}
function officeTable(x,y,z,w,d){let s='';for(let xx of [x+7,x+w-7])for(let yy of [y+7,y+d-7])s+=box(xx,yy,z,4,4,30,C.steel,C.dark,C.ink);s+=box(x,y,z+30,w,d,5,'#c1ad8a','#a08f73','#8e7c63');return s}
function laptop(x,y,z){let a=box(x,y,z,30,23,2,'#9dacaa','#6f8483','#41595b');let b=box(x,y,z+2,30,2,20,'#627e80','#33575a','#3e5355');let q=P([[x+2,y+2.2,z+4],[x+28,y+2.2,z+4],[x+28,y+2.2,z+20],[x+2,y+2.2,z+20]]);return a+b+poly(q,'#d9e7de')}
function panel(x,y,z,w,h,kind='chart'){let a=p(x,y,z),b=p(x+w,y,z),c=p(x+w,y,z+h),d=p(x,y,z+h);let s=poly([a,b,c,d],'#f6f7f1','#78918e',1.8);s+=line([[x+8,y,z+h-9],[x+w-8,y,z+h-9]],C.teal,2);if(kind==='chart'){for(let i=0;i<4;i++){let hh=15+11*i;s+=grp(poly(P([[x+12+i*(w-22)/4,y,z+8],[x+22+i*(w-22)/4,y,z+8],[x+22+i*(w-22)/4,y,z+8+hh],[x+12+i*(w-22)/4,y,z+8+hh]]),i===3?C.gold:C.teal),'grow',.3+i*.16)}}else{for(let i=0;i<3;i++){let yy=z+h-20-i*13;s+=line([[x+8,y,yy],[x+w-10,y,yy]],C.steel,2);s+=line([[x+8,y,yy],[x+w*(.4+i*.13),y,yy]],C.gold,3,'class="trace" pathLength="1"')}}return s}
function arrow(points,col=C.gold){return line(points,col,3,'pathLength="1" class="trace" stroke-dasharray="1"')}
function truck(x,y,z){let s=box(x,y,z+5,35,18,6,'#637a79','#465d5b','#334849');s+=box(x+1,y,z+11,26,18,9,C.goldLight,C.gold,'#937040');s+=box(x+26,y,z+11,10,18,12,'#d2dcd5','#aebfb7','#607b79');for(let xx of [x+8,x+29]){let [a,b]=p(xx,y+18,z+6);s+=circle(a,b,5,'#2d3e40')+circle(a,b,2.2,'#a4b4af')}return s}
function tank(x,y,z,r=17,h=30){let s=cyl(x,y,z,r,h,'#e0e5dc','#a9bcb7','#7f9a97');s+=cyl(x,y,z+h,r+.4,3,'#c9d4cd','#c1ccca');s+=line([[x+r*.7,y+r*.7,z+1],[x+r*.7,y+r*.7,z+h]],C.gold,1.4);return s}
function pumpSite(x,y,z){let s=box(x,y,z,95,85,5,'#bdc9bc','#8fa59c','#708a83');s+=box(x+9,y+8,z+5,38,53,18,'#dce4db','#8da4a0','#75918d');s+=tank(x+67,y+24,z+5,15,28)+tank(x+64,y+58,z+5,13,24);s+=line([[x+18,y+53,z+25],[x+18,y+73,z+25],[x+68,y+73,z+25],[x+68,y+53,z+25]],C.gold,2.5);s+=cyl(x+40,y+17,z+23,4,45,'#cab98b','#9b9d88');return s}
function excavator(x,y,z){let s=box(x,y,z,35,20,5,'#506467','#374b50','#2c4246');s+=box(x+4,y+3,z+5,24,14,12,C.goldLight,C.gold,'#987440');s+=box(x+5,y+4,z+17,10,12,12,'#557778','#4e686b','#365457');s+=line([[x+22,y+8,z+17],[x+43,y+8,z+35],[x+53,y+8,z+15]],C.gold,7);s+=box(x+50,y+3,z+7,10,11,8,'#a58c59','#937a4d','#705e45');return s}
function openPit(x,y,w,d){
 let s=box(x,y,1,w,d,31,'#c4b79e','#a5977f','#897c65');
 let ring=(inset,z)=>[[x+inset,y+inset,z],[x+w-inset,y+inset,z],[x+w-inset,y+d-inset,z],[x+inset,y+d-inset,z]];
 let outer=ring(0,32);
 for(let i=0;i<3;i++){let inset=10+i*18,inner=ring(inset,32-i*8),lower=ring(inset+6,24-i*8);
 for(let j=0;j<4;j++){let k=(j+1)%4;s+=poly(P([outer[j],outer[k],inner[k],inner[j]]),['#cabda7','#b8a78d','#c3b39a','#d2c4ac'][j]);s+=poly(P([inner[j],inner[k],lower[k],lower[j]]),['#9b8a72','#86775f','#a4977e','#b1a087'][j]);}
 outer=lower;
 }
 s+=poly(P(outer),'#b2a18c');return s;
}



function derrick(x,y,z){let s=box(x-13,y-13,z,26,26,4,'#a4b2a7','#728989','#4d666b');for(let dx of [-10,10])for(let dy of [-10,10])s+=line([[x+dx,y+dy,z+4],[x+dx*.22,y+dy*.22,z+92]],'#bdc8be',2);for(let h=15;h<87;h+=15){let a=10*(1-h/115);s+=line([[x-a,y-a,z+h],[x+a,y-a,z+h],[x+a,y+a,z+h],[x-a,y+a,z+h],[x-a,y-a,z+h]],'#8da4a1',1.5);s+=line([[x-a,y+a,z+h],[x+a*.85,y+a*.85,z+h+15]],'#9aaea8',1.3)}s+=box(x-4,y-4,z+92,8,8,4,C.goldLight,C.gold,C.dark);return s}
function shed(x,y,z,w,d,h){let s=box(x,y,z,w,d,h,'#b8c5bd','#879c98','#586e70');for(let a=6;a<w-3;a+=11)s+=line([[x+a,y+d,z+1],[x+a,y+d,z+h]],'#a9bab0',.7);s+=box(x-2,y-2,z+h,w+4,d+4,3,'#d7ded4','#9dada5','#647d7e');return s}
const districts=[];
function district(i,s){districts.push('<g id="district'+i+'" class="district" style="animation-delay:'+(.12+i*.17)+'s">'+s+'</g>')}
function dot(x,y,i){let [a,b]=p(x,y,10);return '<g class="pin-dot" style="animation-delay:'+(.55+i*.17)+'s">'+circle(a,b,13,'#17292c','#e4c487',1.5)+lbl(a,b+4,String(i+1),'#f8deb0',12,700)+'</g>'}
export function buildInvestmentScene(){
districts.length=0;
let s=box(0,0,-23,1150,325,23,'#b1bdb0','#536c69','#394f50');
s+=box(0,0,-7,1150,325,3,'#b89b63','#a98b54','#6a653e');
s+=box(0,0,-4,1150,325,4,'#c4cbbd','#466362','#3c5555');
s+=plate(7,7,1136,311,.5,'#c1cbbd','#899c90');
for(let x=14;x<1140;x+=35)s+=line([[x,7,1],[x,318,1]],'#9ead9d',.52);
for(let y=12;y<318;y+=27)s+=line([[7,y,1],[1143,y,1]],'#9ead9d',.52);
s+=plate(13,257,1124,42,1.2,'#576c6b');
s+=line([[18,278,2],[1131,278,2]],'#d5d4bd',1.0,'stroke-dasharray="8 8"');
for(let x of [180,347,514,681,850]){s+=line([[x,15,2],[x,245,2]],'#87998e',1,'stroke-dasharray="5 6"');s+=plate(x-6,227,12,30,1.3,'#7e9186')}
let r=terrain(18,30,1,145,137)+plate(21,179,143,61,2,'#b4c6b8');r+=line([[30,141,11],[60,84,23],[99,110,16],[144,65,21]],'#426d68',2.4);r+=pin(60,84,23)+pin(144,65,21,C.teal)+officeTable(40,188,2,98,36)+paper(51,192,37,44,26,'chart')+laptop(103,191,37);district(0,r);
r=box(195,18,1,135,222,5,'#cbd7c9','#839c90','#718b84');r+=shed(208,33,6,109,57,36)+panel(212,36,45,94,58,'lines');r+=officeTable(210,119,6,108,67)+paper(217,128,41,53,43,'check')+laptop(277,128,41);r+=person(239,197,6,C.navy)+person(310,203,6,C.teal,true);district(1,r);
r=box(362,24,1,135,216,5,'#cdd7cb','#82988b','#67847e')+panel(375,35,6,107,105,'chart')+officeTable(376,135,6,108,70)+paper(381,140,41,57,49,'chart')+laptop(448,142,41)+person(405,215,6,C.navy);district(2,r);
r=box(529,26,1,135,214,5,'#cbd6cc','#8ca296','#6a8980')+shed(540,36,6,111,59,39)+officeTable(539,119,6,108,75)+paper(550,129,41,85,54,'check')+person(545,207,6,C.navy)+person(645,206,6,C.teal);district(3,r);
r=box(696,26,1,139,214,4,'#b8c9bc','#8da89d','#67847e');r+=plate(704,37,123,180,6,'#d8dfd3','#a0b1a2');for(let x=711;x<823;x+=20)r+=line([[x,38,7],[x,215,7]],'#a8b7a8',.8);for(let y=42;y<213;y+=22)r+=line([[705,y,7],[826,y,7]],'#a8b7a8',.8);r+=box(716,60,7,42,52,22,'#adc8bf','#7fa59b','#597f78')+box(772,70,7,44,32,14,'#cbd8ce','#9eb6aa','#7e9c92')+tank(746,148,7,14,24)+tank(790,154,7,14,24);r+=line([[716,126,8],[809,126,8],[809,190,8]],'#b2965d',2.7);r+=person(817,212,7,C.navy,true);district(4,r);
r=plate(865,18,273,226,1,'#b9c5b7');r+=openPit(866,22,121,119)+excavator(900,65,8)+truck(927,94,8);r+=pumpSite(1000,25,2)+derrick(1110,39,2)+tank(1101,105,2,12,23)+tank(1122,130,2,10,19);r+=shed(872,156,2,84,62,29)+shed(976,158,2,68,61,24)+tank(1075,175,2,19,30)+tank(1113,185,2,15,25);r+=line([[951,192,34],[974,192,34],[974,161,34],[1068,161,34],[1068,176,34]],'#d9b674',3);r+=tree(868,232,2)+tree(1133,232,2);district(5,r);
let route=line([[30,307,3],[1128,307,3]],'#ebc783',2.7,'pathLength="1" class="path-glow"');let pins=[90,262,429,596,766,998].map((x,i)=>dot(x,307,i)).join('');
let roadtruck=truck(1042,262,2);
let grid='<defs><radialGradient id="shadow"><stop stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="695" cy="454" rx="655" ry="80" fill="url(#shadow)"/>';
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="20 38 1390 490" role="img" aria-label="Isometric project development workflow: from resource screening and due diligence through feasibility, project structuring, engineering planning and industrial development"><g class="whole">'+grid+s+districts.join('')+roadtruck+route+pins+'</g></svg>'
}
