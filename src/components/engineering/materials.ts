// Physically based material upgrades, applied by material name to the supplied GLB models.
// The models carry flat colours only. These adjustments add surface response, procedural geological
// detail (laminations, grain, relief) and illustrative animated effects in world space, so no texture
// files are needed.
import * as THREE from "three";

type Kind = "rock" | "reservoir" | "aggregate" | "concrete" | "strata";

/** Uniforms shared by every upgraded material; the engine updates them each frame. */
export const effectUniforms = {
  uEngTime: { value: 0 },
  /** 1 when the seismic wave illustration is active (exploration scene). */
  uSeismic: { value: 0 },
  uSeismicSource: { value: new THREE.Vector3(-18, 0, 18) },
  /** Approximate interface depths used for the illustrative reflections. */
  uSeismicInterfaces: { value: new THREE.Vector4(-6.5, -13.5, -20, -26) },
  /** Seismic loop time in seconds. */
  uSeismicT: { value: 0 },
  /** Producer well positions (x1, z1, x2, z2) for the illustrative reservoir drainage. */
  uWells: { value: new THREE.Vector4(-3, 25, 13, 25) },
};

export const SEISMIC_SPEED = 16;
export const SEISMIC_PERIOD = 6.5;

const NOISE_FUNCS = /* glsl */ `
float engHash(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float engNoise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(engHash(i),engHash(i+vec3(1,0,0)),f.x),mix(engHash(i+vec3(0,1,0)),engHash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(engHash(i+vec3(0,0,1)),engHash(i+vec3(1,0,1)),f.x),mix(engHash(i+vec3(0,1,1)),engHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float engFbm(vec3 p){float v=0.0;float a=.5;for(int i=0;i<4;i++){v+=a*engNoise(p);p*=2.03;a*=.5;}return v;}
float engRidge(vec3 p){return 1.0-abs(engNoise(p)*2.0-1.0);}
`;

const DECLS =
  /* glsl */ `
varying vec3 vEngWorld;
uniform float uEngKind;
uniform float uEngTime;
uniform float uSeismic;
uniform vec3 uSeismicSource;
uniform vec4 uSeismicInterfaces;
uniform float uSeismicT;
uniform vec4 uWells;
` +
  NOISE_FUNCS +
  /* glsl */ `
// Height field used for bump relief, per surface kind.
float engHeight(vec3 wp){
  if(uEngKind<1.5||uEngKind>4.5){
    float lam=sin(wp.y*7.5+engFbm(wp*vec3(.035,.12,.035))*7.0);
    float frac=pow(engRidge(wp*vec3(.35,.12,.35)),6.0);
    return .25*lam+.8*engFbm(wp*.9)-.8*frac;
  }
  if(uEngKind<2.5) return engNoise(wp*5.0)*.5+engFbm(wp*1.5)*.5;
  if(uEngKind<3.5) return engNoise(wp*5.0)+.4*engNoise(wp*11.0);
  return engFbm(wp*3.0)*.5;
}
float engRing(float d,float r,float w){float x=(d-r)/w;return exp(-x*x);}
`;

const KIND_CODE: Record<Kind, number> = {
  rock: 1,
  reservoir: 2,
  aggregate: 3,
  concrete: 4,
  strata: 5,
};
const BUMP: Record<Kind, number> = {
  rock: 0.14,
  reservoir: 0.08,
  aggregate: 0.1,
  concrete: 0.03,
  strata: 0.14,
};

const COLOUR = /* glsl */ `
vec3 wp=vEngWorld;
vec3 faceN=normalize(cross(dFdx(wp),dFdy(wp)));
float upward=smoothstep(.55,.85,abs(faceN.y));
float lamFade=1.0-smoothstep(.25,.9,fwidth(wp.y*7.5));
float engVar=1.0;
if(uEngKind<1.5){
  float warp=engFbm(wp*vec3(.035,.12,.035))*7.0;
  float lam=sin(wp.y*7.5+warp)*.5+.5;
  float band=sin(wp.y*1.6+warp*.6)*.5+.5;
  float grain=engNoise(wp*6.0);
  float side=.86+.07*lam*lamFade+.08*band+.08*(grain-.5)+.1*(engFbm(wp*.25)-.5);
  float top=.9+.18*(engFbm(wp*vec3(.09,0.,.09))-.5)+.08*(engNoise(wp*2.5)-.5)+.05*(engHash(floor(wp*11.0))-.5);
  engVar=mix(side,top,upward);
  // Ground surface: pale dry soil matching the surrounding landscape.
  float isGround=upward*smoothstep(-1.0,-.1,wp.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.38,.28),isGround);
}else if(uEngKind>4.5){
  float warp=engFbm(wp*vec3(.03,.1,.03))*4.0;
  float d=clamp((-wp.y+warp)/6.5,0.0,5.999);
  float i=floor(d);float f=smoothstep(.82,1.0,fract(d));
  vec3 pal[6];
  pal[0]=vec3(.26,.17,.10);pal[1]=vec3(.31,.24,.15);pal[2]=vec3(.20,.21,.15);
  pal[3]=vec3(.18,.17,.16);pal[4]=vec3(.14,.13,.12);pal[5]=vec3(.11,.10,.09);
  int ii=int(i);vec3 a=pal[0];vec3 b=pal[1];
  for(int k=0;k<6;k++){if(k==ii){a=pal[k];b=pal[min(k+1,5)];}}
  vec3 bed=mix(a,b,f);
  float lam=sin(wp.y*7.5+warp*1.5)*.5+.5;
  vec3 side=bed*(.9+.07*lam*lamFade+.1*(engNoise(wp*5.0)-.5));
  vec3 soil=vec3(.46,.38,.28)*(.92+.16*(engFbm(wp*vec3(.08,0.,.08))-.5)+.06*(engHash(floor(wp*11.0))-.5));
  float isTop=upward*smoothstep(-1.5,-.2,wp.y);
  diffuseColor.rgb=mix(side,soil,isTop);
}else if(uEngKind<2.5){
  float grain=engHash(floor(wp*14.0));
  float lam=sin(wp.y*11.0+wp.x*.6+engFbm(wp*.1)*5.0)*.5+.5;
  engVar=.86+.12*(grain-.5)*2.0+.08*lam;
}else if(uEngKind<3.5){
  float g=engHash(floor(wp*9.0));
  engVar=.82+.3*g+.08*(engFbm(wp*.6)-.5);
}else{
  engVar=.93+.1*(engFbm(wp*.8)-.5)+.03*(engHash(floor(wp*20.0))-.5);
}
diffuseColor.rgb*=engVar;
`;

const RELIEF = (strength: number) => /* glsl */ `
{
  // Bump relief from the procedural height field (screen-space derivatives, view-space normal).
  vec3 vSx=dFdx(-vViewPosition);vec3 vSy=dFdy(-vViewPosition);
  float h=engHeight(vEngWorld);
  float dhx=dFdx(h);float dhy=dFdy(h);
  vec3 R1=cross(vSy,normal);vec3 R2=cross(normal,vSx);
  float fDet=dot(vSx,R1)*(gl_FrontFacing?1.0:-1.0);
  vec3 vGrad=sign(fDet)*(dhx*R1+dhy*R2);
  normal=normalize(abs(fDet)*normal-vGrad*${strength.toFixed(3)});
}
`;

const EMISSIVE = /* glsl */ `
#include <emissivemap_fragment>
if(uSeismic>.5&&vEngWorld.y<.2){
  // Illustrative wavefronts: a direct wave from the source and reflections from each interface,
  // drawn with the image-source construction. Not a calculated wave-propagation model.
  float r=uSeismicT*${SEISMIC_SPEED.toFixed(1)};
  float fade=smoothstep(0.0,.4,uSeismicT)*(1.0-smoothstep(${(SEISMIC_PERIOD - 1.2).toFixed(1)},${SEISMIC_PERIOD.toFixed(1)},uSeismicT));
  vec3 src=uSeismicSource;
  float d0=distance(vEngWorld,src);
  float wave=engRing(d0,r,1.1)/(1.0+d0*.035);
  float refl=0.0;
  for(int k=0;k<4;k++){
    float yi=uSeismicInterfaces[k];
    vec3 img=vec3(src.x,2.0*yi-src.y,src.z);
    float d1=distance(vEngWorld,img);
    float above=step(yi,vEngWorld.y);
    float travelled=step(src.y-yi,r);
    refl+=engRing(d1,r,.9)/(1.0+d1*.035)*above*travelled*(.75-.13*float(k));
  }
  float trail=engRing(d0,r-2.2,1.4)*.25/(1.0+d0*.035);
  totalEmissiveRadiance+=vec3(.95,.86,.62)*(wave*1.1+refl*.9+trail)*fade;
}
if(uEngKind>1.5&&uEngKind<2.5&&uWells.x>-900.0){
  // Illustrative drainage: slow pulses travelling through the reservoir towards each producer.
  float da=length(vEngWorld.xz-uWells.xy);float db=length(vEngWorld.xz-uWells.zw);
  float dw=min(da,db);
  float pulse=pow(.5+.5*sin(dw*.9+uEngTime*2.2+engFbm(vEngWorld*.4)*3.0),10.0);
  float near=exp(-dw*.05);
  totalEmissiveRadiance+=vec3(.55,.28,.06)*pulse*near*.55;
}
`;

/** Adds world-space geological detail, relief and the shared animated effects to a standard material. */
function addSurfaceDetail(material: THREE.MeshStandardMaterial, kind: Kind) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms["uEngKind"] = { value: KIND_CODE[kind] };
    Object.assign(shader.uniforms, effectUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vEngWorld;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvEngWorld=(modelMatrix*vec4(transformed,1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\n" + DECLS)
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\n" + COLOUR,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(1.0-engVar)*.35,0.04,1.0);",
      )
      .replace(
        "#include <normal_fragment_maps>",
        "#include <normal_fragment_maps>\n" + RELIEF(BUMP[kind]),
      )
      .replace("#include <emissivemap_fragment>", EMISSIVE);
  };
  material.customProgramCacheKey = () => "eng-" + kind;
}

const baseName = (name: string) => name.replace(/\.\d+$/, "").trim();
const lin = (hex: string) => new THREE.Color(hex);
const isRock = (name: string) =>
  /^Rock( layer)? \d+$/.test(name) || name === "Deep cutaway";

/** True for the materials that make up the geological block and its ground surface. */
export const isGroundMaterial = (material: THREE.Material) =>
  isRock(baseName(material.name));

/** Upgrade one material in place, by name. Returns the material to use. */
export function upgradeMaterial(
  source: THREE.Material,
  options: { unifiedStrata?: boolean } = {},
): THREE.Material {
  if (!(source instanceof THREE.MeshStandardMaterial)) return source;
  const m = source;
  const name = baseName(m.name);
  m.envMapIntensity = 0.8;

  if (isRock(name)) {
    m.roughness = 0.92;
    m.metalness = 0;
    if (options.unifiedStrata) {
      m.color.set(0xffffff);
      addSurfaceDetail(m, "strata");
      return m;
    }
    // The exported factors are pale under physically based lighting: deepen and enrich them slightly.
    const hsl = { h: 0, s: 0, l: 0 };
    m.color.getHSL(hsl);
    m.color.setHSL(
      hsl.h,
      Math.min(1, hsl.s * 1.45),
      hsl.l * (name === "Deep cutaway" ? 0.9 : 0.5),
    );
    addSurfaceDetail(m, "rock");
    return m;
  }
  switch (name) {
    case "Porous conceptual reservoir sandstone":
      m.roughness = 0.95;
      m.color.set(lin("#7d5c38"));
      addSurfaceDetail(m, "reservoir");
      return m;
    case "Compacted gravel":
    case "Compacted haul road":
    case "Crushed ore":
    case "Rock fragments":
      if (name === "Compacted haul road") m.color.multiplyScalar(0.72);
      if (name === "Compacted gravel") m.color.multiplyScalar(0.85);
      m.roughness = 0.97;
      m.metalness = 0;
      addSurfaceDetail(m, "aggregate");
      return m;
    case "Concrete":
      m.color.multiplyScalar(0.85);
      m.roughness = 0.88;
      m.metalness = 0;
      addSurfaceDetail(m, "concrete");
      return m;
    case "Galvanised steel":
      m.color.set(lin("#a3aaae"));
      m.metalness = 0.9;
      m.roughness = 0.34;
      m.envMapIntensity = 1.1;
      return m;
    case "Production pipeline":
      m.color.set(lin("#4c5650"));
      m.metalness = 0.6;
      m.roughness = 0.42;
      return m;
    case "Industrial ochre":
    case "Mine plant ochre":
      // Painted steel: a muted equipment yellow rather than a saturated orange.
      m.color.set(lin("#c08a2c"));
      m.metalness = 0.2;
      m.roughness = 0.42;
      return m;
    case "Safety red":
      m.color.set(lin("#8e2a1d"));
      m.metalness = 0.2;
      m.roughness = 0.45;
      return m;
    case "Black rubber and casing":
    case "Rubber":
    case "Conveyor rubber":
      m.color.set(lin("#1c1d1c"));
      m.metalness = 0.05;
      m.roughness = 0.78;
      return m;
    case "Industrial pale cladding":
    case "Industrial cladding":
      m.color.set(lin("#c9c6bb"));
      m.metalness = 0.35;
      m.roughness = 0.5;
      return m;
    case "Bright silver mineralised vein":
      // Stibnite and galena-type sulphides: lead-grey metallic lustre.
      m.color.set(lin("#a9afb4"));
      m.metalness = 0.75;
      m.roughness = 0.32;
      m.envMapIntensity = 2.2;
      return m;
    case "Illustrative mineralised zone":
      // Sphalerite-rich zone: resinous brown with a subtle sheen.
      m.color.set(lin("#6b4a2c"));
      m.metalness = 0.35;
      m.roughness = 0.45;
      addSurfaceDetail(m, "reservoir");
      return m;
    case "Dark steel":
      m.color.set(lin("#3f4a4c"));
      m.metalness = 0.55;
      m.roughness = 0.45;
      return m;
    case "Vessel white":
      m.color.set(lin("#cfcdc4"));
      m.metalness = 0.15;
      m.roughness = 0.42;
      return m;
    case "Equipment green":
      m.color.set(lin("#46604f"));
      m.metalness = 0.2;
      m.roughness = 0.48;
      return m;
    case "Oxide red":
      m.color.set(lin("#7c4a35"));
      m.metalness = 0.25;
      m.roughness = 0.62;
      return m;
    case "Blockwork":
    case "Building render":
      m.color.set(lin(name === "Blockwork" ? "#a8977c" : "#c2bdac"));
      m.metalness = 0;
      m.roughness = 0.92;
      addSurfaceDetail(m, "concrete");
      return m;
    case "Roof sheeting":
      m.color.set(lin("#a9b1ad"));
      m.metalness = 0.6;
      m.roughness = 0.4;
      return m;
    case "Foliage":
      m.color.set(lin("#6a6c4a"));
      m.metalness = 0;
      m.roughness = 0.95;
      return m;
    case "Bark":
      m.color.set(lin("#4e4438"));
      m.metalness = 0;
      m.roughness = 1;
      return m;
    case "Lane paint":
      m.color.set(lin("#d8d0b0"));
      m.metalness = 0;
      m.roughness = 0.8;
      return m;
    case "Drilling mud":
      m.color.set(lin("#3f3428"));
      m.metalness = 0;
      m.roughness = 0.25;
      return m;
    case "Site earth":
      // Dry desert soil matching the photographed ground beyond it.
      m.color.setRGB(0.4, 0.33, 0.24);
      m.metalness = 0;
      m.roughness = 0.97;
      addSurfaceDetail(m, "concrete");
      return m;
    default:
      break;
  }

  if (
    name === "Illustrative transparent pipe shell" ||
    name === "Cab glass" ||
    name === "Process water" ||
    name === "Water"
  ) {
    const glass = new THREE.MeshPhysicalMaterial({ name: m.name });
    if (name === "Illustrative transparent pipe shell") {
      glass.color.set(lin("#b9cdd0"));
      glass.transparent = true;
      glass.opacity = 0.2;
      glass.roughness = 0.1;
      glass.clearcoat = 0.5;
      glass.clearcoatRoughness = 0.1;
      glass.depthWrite = false;
      glass.envMapIntensity = 0.8;
      glass.side = THREE.DoubleSide;
    } else if (name === "Cab glass") {
      glass.color.set(lin("#1d2a2e"));
      glass.roughness = 0.05;
      glass.metalness = 0.2;
      glass.clearcoat = 1;
      glass.envMapIntensity = 1.5;
    } else {
      glass.color.set(lin("#2d4247"));
      glass.roughness = 0.08;
      glass.metalness = 0.1;
      glass.clearcoat = 0.8;
      glass.envMapIntensity = 1.3;
    }
    m.dispose();
    return glass;
  }
  if (name === "Visible oil tracer") {
    // Crude is dark amber; a faint emission keeps it legible inside the pipe shell without glowing.
    m.color.set(lin("#7a4a12"));
    m.emissive.set(lin("#8a4a0a"));
    m.emissiveIntensity = 0.9;
    m.roughness = 0.2;
    m.metalness = 0;
    return m;
  }
  if (name === "Water tracer") {
    // The supplied wavefront rings are replaced by the shader illustration in the rock.
    m.transparent = true;
    m.opacity = 0;
    m.depthWrite = false;
    return m;
  }
  return m;
}

/** True when a mesh should not block label visibility tests. */
export const isSeeThrough = (material: THREE.Material | THREE.Material[]) =>
  (Array.isArray(material) ? material : [material]).every(
    (item) => item.transparent,
  );
