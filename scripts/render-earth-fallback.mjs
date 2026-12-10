import {Color,PerspectiveCamera,Vector3,Matrix4} from 'three';
import {writeFile,readFile} from 'node:fs/promises';
import {build} from 'esbuild';
const source=await build({entryPoints:['src/components/hero/strata.ts'],bundle:true,format:'esm',write:false});
const {boundary,callouts}=await import('data:text/javascript;base64,'+Buffer.from(source.outputFiles[0].text).toString('base64'));
const tokens=await readFile('src/styles/zarvan-tokens.css','utf8');
const token=name=>tokens.match(new RegExp('--zarvan-'+name+':\\s*(#[a-fA-F0-9]{6})'))[1];
const gold=new Color(token('gold')),charcoal=new Color(token('charcoal')),colours=['sand','clay','slate','sand-light','clay-dark','slate-dark'].map(key=>new Color(token(key)));
const camera=new PerspectiveCamera(36,600/500,.1,40);camera.position.set(5,3.8,7.8);camera.lookAt(0,0,0);camera.updateMatrixWorld();
const rotation=new Matrix4().makeRotationY(-.45);
function project(x,y,z){const point=new Vector3(x,y,z).applyMatrix4(rotation).project(camera);return [(point.x*.5+.5)*600,(-point.y*.5+.5)*500];}
const point=(x,y,z)=>project(x,y,z).map(v=>v.toFixed(2)).join(',');
let shapes='';
for(let i=5;i>=0;i--){const color=colours[i];const top=[],bottom=[];for(let n=0;n<=32;n++){const x=-2+n/8;top.push(point(x,boundary(i,x)-.012,1.1));bottom.unshift(point(x,boundary(i+1,x)+.012,1.1));}shapes+=`<polygon points="${top.concat(bottom).join(' ')}" fill="#${color.getHexString()}"/>`;shapes+=`<polygon points="${[point(2,boundary(i,2)-.012,1.1),point(2,boundary(i,2)-.012,-1.1),point(2,boundary(i+1,2)+.012,-1.1),point(2,boundary(i+1,2)+.012,1.1)].join(' ')}" fill="#${color.clone().multiplyScalar(.7).getHexString()}"/>`;}
const front=[],back=[];for(let n=0;n<=32;n++){const x=-2+n/8;front.push(point(x,boundary(0,x),1.1));back.unshift(point(x,boundary(0,x),-1.1));}shapes+=`<polygon points="${front.concat(back).join(' ')}" fill="#${colours[0].clone().lerp(gold,.3).getHexString()}"/>`;
const base=project(-.35,.8,.15),marker=project(-.35,1.47,.15);
shapes+=`<path d="M ${base.join(' ')} L ${marker.join(' ')}" stroke="${token('gold')}" stroke-width="1.5"/>`;
await writeFile('public/images/earth-section-static.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500" role="img"><title>Conceptual layered earth section</title>${shapes}</svg>`);
await writeFile('data/earth-fallback.json',JSON.stringify({marker:{left:marker[0]/6,top:marker[1]/5},anchors:callouts.map(item=>project(...item.anchor))},null,2));
console.log('Rendered the static earth section from the shared geometry and design tokens.');
