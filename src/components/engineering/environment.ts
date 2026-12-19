// Outdoor setting for the engineering explorer: a photographed quarry environment (CC0, Poly Haven)
// projected onto the ground, sunlight aligned with it, scattered stones and shrubs, dust near crushers,
// and a photographic finishing pass.
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { GroundedSkybox } from "three/addons/objects/GroundedSkybox.js";
import type { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

export const ENVIRONMENT_URL = `${import.meta.env.BASE_URL}models/environment/quarry_01_1k.hdr`;

/** The photograph's sun sits at about 36 degrees azimuth (equirectangular u = 0.6), 10 degrees up. */
const PHOTO_SUN_AZIMUTH = THREE.MathUtils.degToRad(36);
/** Turn the environment so the sun comes from the front left of every model. */
export const ENVIRONMENT_ROTATION = THREE.MathUtils.degToRad(-88);

/**
 * Key light direction: the photograph's azimuth after rotation, raised to 26 degrees so the ground
 * surface and equipment read clearly (the photograph's own sun is very low).
 */
export function sunDirection() {
  const azimuth = PHOTO_SUN_AZIMUTH - ENVIRONMENT_ROTATION;
  const elevation = THREE.MathUtils.degToRad(26);
  return new THREE.Vector3(
    Math.cos(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.sin(azimuth) * Math.cos(elevation),
  );
}

let environmentPromise: Promise<THREE.DataTexture> | undefined;

/** Load the environment photograph once per page. */
export function loadEnvironment() {
  environmentPromise ??= new HDRLoader()
    .loadAsync(ENVIRONMENT_URL)
    .then((texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      return texture;
    });
  return environmentPromise;
}

/** Background that projects the photographed ground under the model, with its horizon and sky beyond. */
export function createGroundedSky(texture: THREE.Texture, groundY: number) {
  // Projection height close to the cameras' height above the ground keeps the horizon undistorted.
  const height = 95;
  const sky = new GroundedSkybox(texture, height, 7000, 128);
  sky.position.y = groundY + height - 0.05;
  sky.rotation.y = ENVIRONMENT_ROTATION;
  const material = sky.material as THREE.MeshBasicMaterial;
  material.fog = false;
  material.depthWrite = false;
  sky.renderOrder = -1;
  sky.name = "Engineering explorer environment";
  return sky;
}

/** Invisible ground that only shows the shadows cast by the model. */
export function createShadowCatcher(groundY: number, size: number) {
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.ShadowMaterial({
      opacity: 0.42,
      color: new THREE.Color("#2a1f14"),
    }),
  );
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = groundY + 0.02;
  plane.receiveShadow = true;
  plane.name = "Engineering explorer shadow catcher";
  return plane;
}

/** Scatter stones and low desert shrubs on upward-facing ground, avoiding pads, roads and equipment. */
export function scatterGround(
  ground: THREE.Mesh[],
  blockers: THREE.Object3D[],
  box: THREE.Box3,
  count: number,
) {
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const groundSet = new Set(ground);
  const candidates = [...ground, ...blockers];
  const stones: THREE.Matrix4[] = [];
  const shrubs: THREE.Matrix4[] = [];
  const m = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    s = new THREE.Vector3(),
    p = new THREE.Vector3();
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count * 3 && stones.length + shrubs.length < count; i++) {
    p.set(
      THREE.MathUtils.lerp(box.min.x + 1, box.max.x - 1, rand()),
      box.max.y + 50,
      THREE.MathUtils.lerp(box.min.z + 1, box.max.z - 1, rand()),
    );
    ray.set(p, down);
    const hit = ray.intersectObjects(candidates, false)[0];
    if (!hit || !groundSet.has(hit.object as THREE.Mesh) || !hit.face) continue;
    const normal = hit.face.normal
      .clone()
      .transformDirection(hit.object.matrixWorld);
    if (normal.y < 0.9 || hit.point.y < -1.5) continue;
    const shrub = rand() < 0.35;
    const scale = shrub
      ? 0.25 + rand() * 0.35
      : 0.08 + Math.pow(rand(), 3) * 0.45;
    q.setFromEuler(
      new THREE.Euler(rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6),
    );
    s.set(
      scale * (0.8 + rand() * 0.5),
      scale * (shrub ? 0.55 : 0.5 + rand() * 0.4),
      scale * (0.8 + rand() * 0.5),
    );
    m.compose(
      hit.point.clone().add(new THREE.Vector3(0, shrub ? scale * 0.15 : 0, 0)),
      q,
      s,
    );
    (shrub ? shrubs : stones).push(m.clone());
  }
  const group = new THREE.Group();
  group.name = "Engineering explorer ground cover";
  const stoneGeometry = new THREE.IcosahedronGeometry(1, 1);
  jitter(stoneGeometry, 0.22);
  const stoneMesh = new THREE.InstancedMesh(
    stoneGeometry,
    new THREE.MeshStandardMaterial({ color: "#6d6153", roughness: 0.95 }),
    Math.max(1, stones.length),
  );
  const shrubGeometry = new THREE.IcosahedronGeometry(1, 2);
  jitter(shrubGeometry, 0.35);
  const shrubMesh = new THREE.InstancedMesh(
    shrubGeometry,
    new THREE.MeshStandardMaterial({ color: "#5d5a3c", roughness: 1 }),
    Math.max(1, shrubs.length),
  );
  stones.forEach((matrix, index) => stoneMesh.setMatrixAt(index, matrix));
  shrubs.forEach((matrix, index) => shrubMesh.setMatrixAt(index, matrix));
  stoneMesh.count = stones.length;
  shrubMesh.count = shrubs.length;
  const tint = new THREE.Color();
  for (let i = 0; i < stones.length; i++)
    stoneMesh.setColorAt(
      i,
      tint.setHSL(0.08, 0.15 + rand() * 0.1, 0.32 + rand() * 0.18),
    );
  for (let i = 0; i < shrubs.length; i++)
    shrubMesh.setColorAt(
      i,
      tint.setHSL(
        0.14 + rand() * 0.04,
        0.18 + rand() * 0.1,
        0.2 + rand() * 0.08,
      ),
    );
  for (const mesh of [stoneMesh, shrubMesh]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

function jitter(geometry: THREE.BufferGeometry, amount: number) {
  const position = geometry.attributes["position"] as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    const n = Math.sin(v.x * 12.9 + v.y * 78.2 + v.z * 37.7) * 43758.5;
    v.multiplyScalar(1 + (n - Math.floor(n) - 0.5) * amount);
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
}

/** Soft dust drifting up from a point, used at crushers and transfer points. */
export class DustPlume {
  readonly points: THREE.Points;
  private seeds: Float32Array;
  private material: THREE.ShaderMaterial;
  constructor(origin: THREE.Vector3, count = 90, spread = 1.6) {
    const geometry = new THREE.BufferGeometry();
    this.seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++)
      this.seeds.set(
        [Math.random(), Math.random(), Math.random(), Math.random()],
        i * 4,
      );
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(count * 3), 3),
    );
    geometry.setAttribute("seed", new THREE.BufferAttribute(this.seeds, 4));
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uOrigin: { value: origin.clone() },
        uSpread: { value: spread },
        uScale: { value: 300 },
      },
      vertexShader: /* glsl */ `
        attribute vec4 seed; uniform float uTime; uniform vec3 uOrigin; uniform float uSpread; uniform float uScale;
        varying float vAlpha;
        void main(){
          float life=fract(uTime*.12+seed.x);
          vec3 p=uOrigin+vec3((seed.y-.5)*uSpread+life*2.2*(seed.z-.3), life*4.5, (seed.w-.5)*uSpread+life*1.2);
          vAlpha=smoothstep(0.,.15,life)*(1.-smoothstep(.45,1.,life))*.22;
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_PointSize=uScale*(.5+life*1.6)/-mv.z;
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d)*vAlpha; gl_FragColor=vec4(.78,.72,.62,a); }`,
    });
    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
  }
  update(time: number, pixelScale: number) {
    this.material.uniforms["uTime"]!.value = time;
    this.material.uniforms["uScale"]!.value = pixelScale;
  }
  dispose() {
    this.points.geometry.dispose();
    this.material.dispose();
  }
}

/** Final photographic touches after tone mapping: lens vignette, fine film grain, slight warm toe. */
export const finishShader: ConstructorParameters<typeof ShaderPass>[0] = {
  name: "EngineeringFinish",
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrain: { value: 0.035 },
    uVignette: { value: 0.32 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; uniform float uGrain; uniform float uVignette; varying vec2 vUv;
    float rand(vec2 c){ return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec4 c=texture2D(tDiffuse,vUv);
      vec2 q=vUv-.5; float v=1.-uVignette*smoothstep(.25,.85,length(q*vec2(1.15,1.)));
      c.rgb*=v;
      float g=rand(vUv*vec2(1733.,977.)+fract(uTime*7.))-.5;
      c.rgb+=g*uGrain*(1.-c.rgb*.6);
      gl_FragColor=c;
    }`,
};
