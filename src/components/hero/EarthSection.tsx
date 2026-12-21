import {useEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useLoader} from '@react-three/fiber';
import {Color,ExtrudeGeometry,Group,MathUtils,Shape,TextureLoader,Vector3,SRGBColorSpace} from 'three';
import {boundary,callouts,layerCount,type EarthPalette} from './strata';
export interface EarthProps {active:boolean;selected:number;palette:EarthPalette;lines:React.RefObject<(SVGPathElement|null)[]>;onReady:()=>void}
function Strata({selected,palette,lines,onReady}:EarthProps){
 const group=useRef<Group>(null);
 const logo=useLoader(TextureLoader,'/logo.webp');
 const geometry=useMemo(()=>Array.from({length:layerCount},(_,layer)=>{
  const shape=new Shape();
  for(let n=0;n<=32;n++){const x=-2+n/8,y=boundary(layer,x)-.012;n===0?shape.moveTo(x,y):shape.lineTo(x,y);}
  for(let n=32;n>=0;n--){const x=-2+n/8;shape.lineTo(x,boundary(layer+1,x)+.012);}
  shape.closePath();const mesh=new ExtrudeGeometry(shape,{depth:2.2,steps:1,bevelEnabled:false});mesh.translate(0,0,-1.1);return mesh;
 }),[]);
 const colours=useMemo(()=>palette.strata.map(tone=>new Color(tone)),[palette]);
 useEffect(()=>{logo.colorSpace=SRGBColorSpace;onReady();return()=>{geometry.forEach(item=>item.dispose());};},[geometry,logo,onReady]);
 const point=useMemo(()=>new Vector3(),[]);
 useFrame(({clock,pointer,camera},delta)=>{
  if(!group.current)return;
  group.current.rotation.y=MathUtils.damp(group.current.rotation.y,-.45+Math.sin(clock.elapsedTime*.16)*.045+pointer.x*.055,3,Math.min(delta,.05));
  group.current.rotation.x=MathUtils.damp(group.current.rotation.x,pointer.y*.025,3,Math.min(delta,.05));
  group.current.updateWorldMatrix(true,false);
  callouts.forEach((item,index)=>{
   point.set(item.anchor[0],item.anchor[1],item.anchor[2]).applyMatrix4(group.current!.matrixWorld).project(camera);
   const x=(point.x*.5+.5)*600,y=(-point.y*.5+.5)*500,[endX,endY]=item.end;
   const end=endX<100?endX+115:endX;
   lines.current[index]?.setAttribute('d',`M ${x.toFixed(2)} ${y.toFixed(2)} L ${endX<100?end+24:end-24} ${endY+14} L ${end} ${endY+14}`);
  });
 });
 return <group ref={group} rotation={[0,-.45,0]}>
  {geometry.map((mesh,index)=><mesh key={index} geometry={mesh}><meshStandardMaterial color={colours[index]!} roughness={.96} metalness={.015} emissive={palette.gold} emissiveIntensity={callouts[selected]?.layer===index? .035:0}/></mesh>)}
  <mesh position={[-.35,1.02,.15]}><cylinderGeometry args={[.012,.012,.42,8]}/><meshStandardMaterial color={palette.gold} roughness={.6}/></mesh>
  <mesh position={[-.35,1.47,.15]} rotation={[0,.45,0]}><planeGeometry args={[.62,.62]}/><meshBasicMaterial map={logo} transparent alphaTest={.08} toneMapped={false}/></mesh>
 </group>;
}
export default function EarthSection(props:EarthProps){return <Canvas dpr={[1,1.5]} frameloop={props.active?'always':'never'} camera={{position:[5,3.8,7.8],fov:36,near:.1,far:40}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} fallback={null} style={{width:'100%',height:'100%'}}>
 <ambientLight intensity={1.4}/><directionalLight position={[2,6,5]} intensity={2} color={props.palette.ivory}/><directionalLight position={[-4,3,-4]} intensity={2.2} color={props.palette.gold}/><Strata {...props}/>
 </Canvas>;}
