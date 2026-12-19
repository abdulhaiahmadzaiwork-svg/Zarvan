// Physically based material upgrades, applied by material name to the supplied GLB models.
// The models carry flat colours only; these adjustments add surface response and procedural
// geological detail (laminations, grain, speckle) in world space, so no texture files are needed.
import * as THREE from "three";

type Kind = "rock" | "reservoir" | "aggregate" | "concrete" | "strata" | "none";

const NOISE = /* glsl */ `
varying vec3 vEngWorld;
uniform float uEngKind;
float engHash(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float engNoise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
return mix(mix(mix(engHash(i),engHash(i+vec3(1,0,0)),f.x),mix(engHash(i+vec3(0,1,0)),engHash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(engHash(i+vec3(0,0,1)),engHash(i+vec3(1,0,1)),f.x),mix(engHash(i+vec3(0,1,1)),engHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float engFbm(vec3 p){float v=0.0;float a=.5;for(int i=0;i<4;i++){v+=a*engNoise(p);p*=2.03;a*=.5;}return v;}
`;

const KIND_CODE: Record<Exclude<Kind, "none">, number> = {
  rock: 1,
  reservoir: 2,
  aggregate: 3,
  concrete: 4,
  strata: 5,
};

/** Adds world-space geological detail to a standard material. */
function addSurfaceDetail(
  material: THREE.MeshStandardMaterial,
  kind: Exclude<Kind, "none">,
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms["uEngKind"] = { value: KIND_CODE[kind] };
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
      .replace("#include <common>", "#include <common>\n" + NOISE)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 wp=vEngWorld;
        float engVar=1.0;
        if(uEngKind<1.5){
          // Sedimentary rock: fine laminations warped by low-frequency noise, plus grain.
          float warp=engFbm(wp*vec3(.035,.12,.035))*7.0;
          float lam=sin(wp.y*7.5+warp)*.5+.5;
          float band=sin(wp.y*1.6+warp*.6)*.5+.5;
          float grain=engNoise(wp*6.0);
          float side=.84+.1*lam+.08*band+.08*(grain-.5)+.1*(engFbm(wp*.25)-.5);
          // Upward-facing ground: mottled soil without laminations.
          float top=.9+.16*(engFbm(wp*vec3(.09,0.,.09))-.5)+.08*(engNoise(wp*2.5)-.5)+.05*(engHash(floor(wp*11.0))-.5);
          vec3 faceN=normalize(cross(dFdx(wp),dFdy(wp)));
          engVar=mix(side,top,smoothstep(.75,.95,abs(faceN.y)));
        }else if(uEngKind>4.5){
          // Unified strata: colour comes from depth, so pit walls show continuous horizontal beds
          // regardless of how faces were assigned in the source model.
          float warp=engFbm(wp*vec3(.03,.1,.03))*4.0;
          float d=clamp((-wp.y+warp)/6.5,0.0,5.999);
          float i=floor(d);float f=smoothstep(.82,1.0,fract(d));
          vec3 pal[6];
          // Oxidised cap, leached zone, faintly green oxide zone, then grey primary rock with depth.
          pal[0]=vec3(.26,.17,.10);pal[1]=vec3(.31,.24,.15);pal[2]=vec3(.20,.21,.15);
          pal[3]=vec3(.18,.17,.16);pal[4]=vec3(.14,.13,.12);pal[5]=vec3(.11,.10,.09);
          int ii=int(i);vec3 a=pal[0];vec3 b=pal[1];
          for(int k=0;k<6;k++){if(k==ii){a=pal[k];b=pal[min(k+1,5)];}}
          vec3 bed=mix(a,b,f);
          float lam=sin(wp.y*7.5+warp*1.5)*.5+.5;
          vec3 side=bed*(.88+.1*lam+.1*(engNoise(wp*5.0)-.5));
          vec3 soil=vec3(.25,.18,.11)*(.92+.16*(engFbm(wp*vec3(.08,0.,.08))-.5)+.06*(engHash(floor(wp*11.0))-.5));
          vec3 faceN=normalize(cross(dFdx(wp),dFdy(wp)));
          // Bench floors inside the pit keep the bed colour; only the original ground surface is soil.
          float isTop=smoothstep(.75,.95,abs(faceN.y))*smoothstep(-1.5,-.2,wp.y);
          diffuseColor.rgb=mix(side,soil,isTop);
        }else if(uEngKind<2.5){
          // Porous sandstone: speckled grain and cross-laminae.
          float grain=engHash(floor(wp*14.0));
          float lam=sin(wp.y*11.0+wp.x*.6+engFbm(wp*.1)*5.0)*.5+.5;
          engVar=.86+.12*(grain-.5)*2.0+.08*lam;
        }else if(uEngKind<3.5){
          // Gravel, haul roads, broken ore: coarse speckle.
          float g=engHash(floor(wp*9.0));
          engVar=.82+.3*g+.08*(engFbm(wp*.6)-.5);
        }else{
          // Concrete: faint mottling.
          engVar=.93+.1*(engFbm(wp*.8)-.5)+.03*(engHash(floor(wp*20.0))-.5);
        }
        diffuseColor.rgb*=engVar;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(1.0-engVar)*.35,0.04,1.0);",
      );
  };
  material.customProgramCacheKey = () => "eng-" + kind;
}

const baseName = (name: string) => name.replace(/\.\d+$/, "").trim();

/** Linear-space colour helper. */
const lin = (hex: string) => new THREE.Color(hex);

/** Upgrade one material in place, by name. Returns the material to use. */
export function upgradeMaterial(
  source: THREE.Material,
  options: { unifiedStrata?: boolean } = {},
): THREE.Material {
  if (!(source instanceof THREE.MeshStandardMaterial)) return source;
  const m = source;
  const name = baseName(m.name);
  m.envMapIntensity = 0.7;

  if (
    options.unifiedStrata &&
    (/^Rock( layer)? \d+$/.test(name) || name === "Deep cutaway")
  ) {
    m.roughness = 0.9;
    m.metalness = 0;
    m.color.set(0xffffff);
    addSurfaceDetail(m, "strata");
    return m;
  }
  if (/^Rock( layer)? \d+$/.test(name) || name === "Deep cutaway") {
    m.roughness = 0.9;
    m.metalness = 0;
    // The exported factors are pale under physically based lighting: deepen and enrich them slightly.
    const hsl = { h: 0, s: 0, l: 0 };
    m.color.getHSL(hsl);
    m.color.setHSL(
      hsl.h,
      Math.min(1, hsl.s * 1.25),
      hsl.l * (name === "Deep cutaway" ? 0.9 : 0.62),
    );
    addSurfaceDetail(m, "rock");
    return m;
  }
  switch (name) {
    case "Porous conceptual reservoir sandstone":
      m.roughness = 0.95;
      m.color.set(lin("#8a6233"));
      addSurfaceDetail(m, "reservoir");
      return m;
    case "Compacted gravel":
    case "Compacted haul road":
    case "Crushed ore":
    case "Rock fragments":
      if (name === "Compacted haul road") m.color.multiplyScalar(0.75);
      m.roughness = 0.97;
      m.metalness = 0;
      addSurfaceDetail(m, "aggregate");
      return m;
    case "Concrete":
      m.roughness = 0.88;
      m.metalness = 0;
      addSurfaceDetail(m, "concrete");
      return m;
    case "Galvanised steel":
      m.color.set(lin("#9aa2a6"));
      m.metalness = 0.85;
      m.roughness = 0.38;
      m.envMapIntensity = 1;
      return m;
    case "Production pipeline":
      m.color.set(lin("#4c5650"));
      m.metalness = 0.6;
      m.roughness = 0.42;
      return m;
    case "Industrial ochre":
    case "Mine plant ochre":
      // Painted steel: a muted equipment yellow rather than a saturated orange.
      m.color.set(lin("#c38a2e"));
      m.metalness = 0.15;
      m.roughness = 0.48;
      return m;
    case "Safety red":
      m.color.set(lin("#8e2a1d"));
      m.metalness = 0.15;
      m.roughness = 0.5;
      return m;
    case "Black rubber and casing":
    case "Rubber":
    case "Conveyor rubber":
      m.color.set(lin("#1c1d1c"));
      m.metalness = 0.05;
      m.roughness = 0.75;
      return m;
    case "Industrial pale cladding":
    case "Industrial cladding":
      m.color.set(lin("#c9c6bb"));
      m.metalness = 0.25;
      m.roughness = 0.55;
      return m;
    case "Bright silver mineralised vein": {
      // Stibnite and galena-type sulphides: lead-grey metallic lustre.
      m.color.set(lin("#a9afb4"));
      m.metalness = 0.75;
      m.roughness = 0.32;
      m.envMapIntensity = 2.2;
      return m;
    }
    case "Illustrative mineralised zone":
      // Sphalerite-rich zone: resinous brown with a subtle sheen.
      m.color.set(lin("#6b4a2c"));
      m.metalness = 0.35;
      m.roughness = 0.45;
      addSurfaceDetail(m, "reservoir");
      return m;
    default:
      break;
  }

  // Materials that need a physical (glass/fluid) response are replaced.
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
      glass.roughness = 0.12;
      glass.metalness = 0;
      glass.clearcoat = 0.4;
      glass.clearcoatRoughness = 0.1;
      glass.depthWrite = false;
      glass.envMapIntensity = 0.6;
      glass.side = THREE.DoubleSide;
    } else if (name === "Cab glass") {
      glass.color.set(lin("#1d2a2e"));
      glass.roughness = 0.06;
      glass.metalness = 0.2;
      glass.clearcoat = 1;
      glass.envMapIntensity = 1.4;
    } else {
      glass.color.set(lin("#2d4247"));
      glass.roughness = 0.12;
      glass.metalness = 0.1;
      glass.clearcoat = 0.6;
      glass.envMapIntensity = 1.1;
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
    // Illustrative wavefronts: pale and semi-transparent so they read as a diagram overlay, not an object.
    m.color.set(lin("#b8c6cf"));
    m.emissive.set(lin("#55697a"));
    m.emissiveIntensity = 0.6;
    m.transparent = true;
    m.opacity = 0.42;
    m.roughness = 0.3;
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
