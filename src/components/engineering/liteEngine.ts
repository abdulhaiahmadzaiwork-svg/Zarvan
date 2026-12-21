// Light renderer for the supplied GLB scenes on the sector pages. It follows the same approach as
// the home page process viewer: simple shading from a sky fill and one sun, no shadows, no
// environment photograph and no post-processing. Parts that never move are merged by material,
// rock is coloured by depth once on load, and frames are drawn only while something on screen
// changes, so an idle model costs nothing. The heavier engine (engine.ts) is kept for the
// procedural oil field site visit, which is built in code and loads only on request.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import type { EngineOptions } from "./engine";
import { isGroundMaterial, upgradeMaterial } from "./materials";
import type { EngineeringSceneDef } from "./scenes";

interface Pin {
  el: HTMLDivElement;
  label: HTMLSpanElement;
  width: number;
  height: number;
  world: THREE.Vector3;
  view: number;
  visible: boolean;
}

const SUN = new THREE.Vector3(-0.45, 1, 0.6).normalize();
// Rock beds by depth, top to bottom, with the dry soil used on upward faces near the surface.
const BEDS = [
  "#8a6a4c",
  "#93785a",
  "#6f6f57",
  "#66615a",
  "#57534d",
  "#4a4642",
].map((hex) => new THREE.Color(hex));
const SOIL = new THREE.Color("#a8916f");
const BED_DEPTH = 6.5;
const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class LiteEngine {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.5, 4000);
  private controls: OrbitControls;
  private model: THREE.Object3D | undefined;
  private mixer: THREE.AnimationMixer | undefined;
  private def: EngineeringSceneDef | undefined;
  private pins: Pin[] = [];
  private labelLayer: HTMLDivElement;
  private clock = new THREE.Timer();
  private raf = 0;
  private visible = false;
  private paused = false;
  private disposed = false;
  private explore = false;
  private mode: "guided" | "free" = "guided";
  private progress = 0;
  private activeView = 0;
  private goalPos = new THREE.Vector3();
  private goalTarget = new THREE.Vector3();
  private distanceScale = 1;
  private resizeObserver: ResizeObserver;
  private loadToken = 0;
  private touring = false;
  private dirty = true;
  private sinceDraw = 0;

  constructor(
    private container: HTMLElement,
    private options: EngineOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "default",
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    const canvas = this.renderer.domElement;
    canvas.className = "eng-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    this.labelLayer = document.createElement("div");
    this.labelLayer.className = "eng-labels";
    this.labelLayer.setAttribute("aria-hidden", "true");
    container.appendChild(this.labelLayer);

    this.scene.add(new THREE.HemisphereLight("#e8ece8", "#6b5a45", 1.5));
    const sun = new THREE.DirectionalLight("#fff1dc", 2.3);
    sun.position.copy(SUN).multiplyScalar(500);
    this.scene.add(sun);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableZoom = false;
    this.controls.rotateSpeed = 0.6;
    this.controls.panSpeed = 0.6;
    this.controls.maxPolarAngle = Math.PI * 0.6;
    this.controls.addEventListener("start", () => this.setMode("free"));
    this.controls.addEventListener("change", () => this.wake());
    this.setExplore(!options.coarsePointer);

    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  /** Load a scene's model, replacing the current one. Resolves when the first frame is drawn. */
  async load(
    def: EngineeringSceneDef,
    onProgress?: (fraction: number) => void,
  ): Promise<void> {
    if (def.field) throw new Error("Procedural scenes need the full engine.");
    const token = ++this.loadToken;
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(def.model, (event) => {
      if (event.total) onProgress?.(event.loaded / event.total);
    });
    const root = gltf.scene;
    if (this.disposed || token !== this.loadToken) {
      disposeObject(root);
      return;
    }
    this.unloadModel();
    this.def = def;
    root.updateMatrixWorld(true);
    // Label anchors are measured before static parts are merged away.
    this.model = root;
    this.buildPins(def);

    // Nodes driven by animation clips (and everything beneath them) stay as they are.
    const animated = new Set<THREE.Object3D>();
    for (const clip of gltf.animations)
      for (const track of clip.tracks) {
        const name = THREE.PropertyBinding.parseTrackName(track.name).nodeName;
        const node = name ? root.getObjectByName(name) : undefined;
        node?.traverse((child) => animated.add(child));
      }

    const strata = !!def.unifiedStrata;
    const shaded = new Map<THREE.Material, THREE.MeshPhongMaterial>();
    const simple = (source: THREE.Material) => {
      let material = shaded.get(source);
      if (material) return material;
      const layered = strata && isGroundMaterial(source);
      // The full engine's colour choices, by material name, without its shader detail.
      const tuned = upgradeMaterial(
        source.clone(),
        {},
      ) as THREE.MeshStandardMaterial;
      const base = layered
        ? new THREE.Color(0xffffff)
        : (tuned.color ?? new THREE.Color("#888888")).clone();
      if (!layered && isGroundMaterial(source)) {
        // Rock factors were darkened for physically based light; this lighting wants them lighter.
        base.multiplyScalar(1.45);
      }
      const metal = tuned.metalness ?? 0;
      const rough = tuned.roughness ?? 1;
      material = new THREE.MeshPhongMaterial({
        color: base,
        specular: new THREE.Color(0.1, 0.1, 0.1)
          .lerp(base, metal * 0.6)
          .multiplyScalar(0.7),
        shininess: THREE.MathUtils.lerp(60, 6, rough),
        transparent: tuned.transparent,
        opacity: tuned.opacity,
        side: tuned.side,
        depthWrite: !tuned.transparent,
      });
      tuned.dispose();
      if (layered) addBeds(material);
      shaded.set(source, material);
      return material;
    };

    const groups = new Map<THREE.MeshPhongMaterial, THREE.BufferGeometry[]>();
    const statics: THREE.Mesh[] = [];
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const source = Array.isArray(mesh.material)
        ? mesh.material[0]!
        : mesh.material;
      const material = simple(source);
      mesh.material = material;
      let keep = animated.has(mesh);
      mesh.traverse((child) => {
        if (animated.has(child)) keep = true;
      });
      if (keep) return;
      const geometry = mesh.geometry.clone();
      for (const key of Object.keys(geometry.attributes))
        if (key !== "position" && key !== "normal")
          geometry.deleteAttribute(key);
      toFloat(geometry);
      if (!geometry.index) {
        const count = geometry.attributes["position"]!.count;
        geometry.setIndex([...Array(count).keys()]);
      }
      geometry.applyMatrix4(mesh.matrixWorld);
      if (!geometry.attributes["normal"]) geometry.computeVertexNormals();
      const list = groups.get(material) ?? [];
      list.push(geometry);
      groups.set(material, list);
      statics.push(mesh);
    });
    for (const mesh of statics) mesh.removeFromParent();
    const merged = new THREE.Group();
    for (const [material, list] of groups) {
      const geometry = mergeGeometries(list, false);
      for (const item of list) item.dispose();
      if (!geometry) continue;
      const mesh = new THREE.Mesh(geometry, material);
      if (material.transparent) mesh.renderOrder = 2;
      merged.add(mesh);
    }
    const holder = new THREE.Group();
    holder.add(root, merged);
    this.scene.add(holder);
    this.model = holder;

    const box = new THREE.Box3().setFromObject(root);
    const radius = box.getSize(tmp).length() / 2;
    this.controls.minDistance = radius * 0.25;
    this.controls.maxDistance = radius * 4;
    this.camera.near = Math.max(0.1, radius / 500);
    this.camera.far = radius * 20;
    this.camera.updateProjectionMatrix();

    if (gltf.animations.length) {
      this.mixer = new THREE.AnimationMixer(root);
      for (const clip of gltf.animations) this.mixer.clipAction(clip).play();
    }

    this.touring = false;
    this.progress = 0;
    this.mode = "guided";
    this.options.onModeChange?.("guided");
    this.computeGoal(true);
    this.snap();
    this.controls.update();
    this.draw(0);
    this.start();
  }

  goToView(index: number) {
    if (!this.def) return;
    const count = this.def.views.length;
    this.progress = count > 1 ? index / (count - 1) : 0;
    this.setMode("guided");
    this.computeGoal(false);
    if (this.options.reducedMotion) this.snap();
    this.wake();
  }

  reset() {
    this.setMode("guided");
    this.computeGoal(false);
    if (this.options.reducedMotion) this.snap();
    this.wake();
  }

  setTour(on: boolean) {
    if (!this.def) return;
    this.touring = on;
    if (on) {
      if (this.progress > 0.98) this.progress = 0;
      this.setMode("guided");
      this.computeGoal(false);
    }
    this.wake();
  }

  get isTouring() {
    return this.touring;
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.wake();
  }

  setExplore(on: boolean) {
    this.explore = on;
    this.controls.enabled = on;
    this.renderer.domElement.style.touchAction = on ? "none" : "pan-y";
  }

  zoom(factor: number) {
    this.setMode("free");
    const offset = tmp.copy(this.camera.position).sub(this.controls.target);
    offset.setLength(
      THREE.MathUtils.clamp(
        offset.length() * factor,
        this.controls.minDistance,
        this.controls.maxDistance,
      ),
    );
    this.camera.position.copy(this.controls.target).add(offset);
    this.wake();
  }

  orbit(azimuth: number, polar: number) {
    this.setMode("free");
    const offset = tmp.copy(this.camera.position).sub(this.controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += azimuth;
    spherical.phi = THREE.MathUtils.clamp(
      spherical.phi + polar,
      0.15,
      this.controls.maxPolarAngle,
    );
    this.camera.position
      .copy(this.controls.target)
      .add(offset.setFromSpherical(spherical));
    this.wake();
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (visible) this.wake();
  }

  get currentView() {
    return this.activeView;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.renderer.domElement.removeEventListener("wheel", this.onWheel);
    this.unloadModel();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.labelLayer.remove();
  }

  // ----- internals -----

  /** Something changed: make sure a frame is drawn. */
  private wake() {
    this.dirty = true;
    this.start();
  }

  private setMode(mode: "guided" | "free") {
    if (this.mode === mode) return;
    this.mode = mode;
    if (mode === "free") this.touring = false;
    this.options.onModeChange?.(mode);
  }

  private snap() {
    this.camera.position.copy(this.goalPos);
    this.controls.target.copy(this.goalTarget);
  }

  private computeGoal(initial: boolean) {
    const views = this.def?.views;
    if (!views?.length) return;
    const span = Math.max(1, views.length - 1);
    const scaled = this.progress * span;
    const index = Math.min(views.length - 1, Math.floor(scaled));
    const next = Math.min(views.length - 1, index + 1);
    const local = smooth(clamp01((scaled - index - 0.2) / 0.6));
    const a = views[index]!,
      b = views[next]!;
    this.goalPos.fromArray(a.position).lerp(tmp2.fromArray(b.position), local);
    this.goalTarget.fromArray(a.target).lerp(tmp2.fromArray(b.target), local);
    this.goalPos
      .sub(this.goalTarget)
      .multiplyScalar(this.distanceScale)
      .add(this.goalTarget);
    // Keep the guided views inside the orbit limits, or the camera would never settle.
    const distance = this.goalPos.distanceTo(this.goalTarget);
    if (distance * 1.25 > this.controls.maxDistance)
      this.controls.maxDistance = distance * 1.25;
    const previous = this.activeView;
    this.activeView = initial ? index : Math.round(scaled);
    if (this.activeView !== previous)
      this.options.onViewChange?.(this.activeView);
  }

  private buildPins(def: EngineeringSceneDef) {
    this.labelLayer.replaceChildren();
    this.pins = [];
    def.views.forEach((view, viewIndex) => {
      for (const label of view.labels) {
        const node = this.model?.getObjectByName(label.node);
        if (!node) continue;
        const box = new THREE.Box3().setFromObject(node);
        if (box.isEmpty()) continue;
        const world = box.getCenter(new THREE.Vector3());
        const anchor = label.anchor ?? (box.max.y > -0.5 ? "top" : "front");
        if (anchor === "top") world.y = box.max.y;
        else if (anchor === "front") world.z = box.max.z;
        const el = document.createElement("div");
        el.className = "eng-pin";
        const text = document.createElement("span");
        text.textContent = label.text;
        el.appendChild(text);
        this.labelLayer.appendChild(el);
        this.pins.push({
          el,
          label: text,
          width: 0,
          height: 0,
          world,
          view: viewIndex,
          visible: false,
        });
      }
    });
  }

  private updatePins() {
    const width = this.container.clientWidth,
      height = this.container.clientHeight;
    const placed: [number, number, number, number][] = [];
    for (const pin of this.pins) {
      tmp.copy(pin.world).project(this.camera);
      const onScreen =
        tmp.z < 1 && Math.abs(tmp.x) < 0.96 && Math.abs(tmp.y) < 0.92;
      let visible = pin.view === this.activeView && onScreen;
      const x = (tmp.x * 0.5 + 0.5) * width;
      const y = (-tmp.y * 0.5 + 0.5) * height;
      let shift = 0;
      if (visible) {
        if (!pin.width) {
          pin.width = pin.label.offsetWidth;
          pin.height = pin.label.offsetHeight;
        }
        const half = pin.width / 2;
        shift =
          Math.min(0, width - 8 - (x + half)) + Math.max(0, 8 - (x - half));
        const box: [number, number, number, number] = [
          x + shift - half - 4,
          x + shift + half + 4,
          y - 10 - pin.height - 4,
          y - 6,
        ];
        if (
          placed.some(
            (b) =>
              box[0] < b[1] && box[1] > b[0] && box[2] < b[3] && box[3] > b[2],
          )
        )
          visible = false;
        else placed.push(box);
      }
      if (visible !== pin.visible) {
        pin.visible = visible;
        pin.el.classList.toggle("is-visible", visible);
      }
      if (visible) {
        pin.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        pin.label.style.setProperty("--shift", `${shift.toFixed(1)}px`);
      }
    }
  }

  private start() {
    if (this.raf || this.disposed || !this.visible || document.hidden) return;
    this.clock.reset();
    const loop = () => {
      this.raf = 0;
      if (this.disposed || !this.visible || document.hidden) return;
      this.clock.update();
      const delta = Math.min(this.clock.getDelta(), 0.1);
      const moving = this.step(delta);
      const animating = !!this.mixer && !this.paused;
      this.sinceDraw += delta;
      // Camera movement draws every frame; machinery alone draws about 30 times a second.
      if (moving || this.dirty || (animating && this.sinceDraw >= 1 / 31)) {
        this.draw(this.sinceDraw);
        this.sinceDraw = 0;
        this.dirty = false;
      }
      // With nothing moving the loop stops until the next interaction or view change.
      if (moving || animating || this.dirty)
        this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** Advance the camera. Returns true while it is still moving. */
  private step(delta: number) {
    let moving = false;
    if (this.touring && this.def) {
      const span = Math.max(1, this.def.views.length - 1);
      this.progress = Math.min(1, this.progress + delta / (span * 11));
      this.computeGoal(false);
      moving = true;
      if (this.progress >= 1) {
        this.touring = false;
        this.options.onTourEnd?.();
      }
    }
    if (this.mode === "guided") {
      const k = this.options.reducedMotion ? 1 : 1 - Math.exp(-delta * 3.2);
      const far =
        this.camera.position.distanceToSquared(this.goalPos) +
        this.controls.target.distanceToSquared(this.goalTarget);
      if (far > 1e-4) {
        this.camera.position.lerp(this.goalPos, k);
        this.controls.target.lerp(this.goalTarget, k);
        moving = true;
      }
    }
    if (this.controls.update(delta)) moving = true;
    return moving;
  }

  private draw(elapsed: number) {
    if (this.mixer && !this.paused) this.mixer.update(Math.min(elapsed, 0.1));
    this.renderer.render(this.scene, this.camera);
    this.updatePins();
  }

  private resize() {
    const width = Math.max(1, this.container.clientWidth),
      height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 46 : 32;
    this.distanceScale =
      1.2 *
      (aspect < 1.35
        ? // Portrait screens: a wider lens does part of the work, so the camera moves out less.
          THREE.MathUtils.clamp(1.35 / aspect, 1, 1.9) * (aspect < 1 ? 0.85 : 1)
        : 1);
    this.camera.setViewOffset(
      width,
      height,
      0,
      height * (aspect < 1 ? 0.1 : 0.06),
      width,
      height,
    );
    this.camera.updateProjectionMatrix();
    // Sharp at normal sizes; very large windows get fewer pixels so the frame rate holds.
    const budget = Math.sqrt(2_400_000 / (width * height));
    this.renderer.setPixelRatio(
      Math.max(0.75, Math.min(window.devicePixelRatio || 1, 1.5, budget)),
    );
    this.renderer.setSize(width, height, false);
    if (this.mode === "guided") {
      this.computeGoal(false);
      if (!this.visible) this.snap();
    }
    if (this.model) this.wake();
  }

  private onWheel = (event: WheelEvent) => {
    if (!(event.ctrlKey || event.metaKey) || !this.explore) return;
    event.preventDefault();
    this.zoom(event.deltaY > 0 ? 1.08 : 1 / 1.08);
  };

  private onVisibility = () => {
    if (!document.hidden && this.visible) this.wake();
  };

  private unloadModel() {
    this.mixer?.stopAllAction();
    this.mixer = undefined;
    if (this.model) {
      this.scene.remove(this.model);
      disposeObject(this.model);
    }
    this.model = undefined;
    this.pins = [];
    this.labelLayer.replaceChildren();
  }
}

/** Colour rock by depth in the fragment shader: flat beds with a gentle warp and dry soil on top. */
function addBeds(material: THREE.MeshPhongMaterial) {
  const palette = BEDS.map(
    (c) => `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`,
  );
  const soil = `vec3(${SOIL.r.toFixed(3)},${SOIL.g.toFixed(3)},${SOIL.b.toFixed(3)})`;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vBedWorld;\nvarying float vBedUp;",
      )
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvBedWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvBedUp = normalize(mat3(modelMatrix) * objectNormal).y;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vBedWorld;
varying float vBedUp;
vec3 bedColour(vec3 p, float up){
  float warp = sin(p.x * 0.045) * 1.2 + cos(p.z * 0.05) * 1.0;
  float d = clamp((-p.y + warp) / ${BED_DEPTH.toFixed(1)}, 0.0, ${(BEDS.length - 1.001).toFixed(3)});
  float i = floor(d);
  float f = smoothstep(0.82, 1.0, fract(d));
  vec3 pal[${BEDS.length}];
  ${palette.map((c, k) => `pal[${k}] = ${c};`).join(" ")}
  vec3 a = pal[0]; vec3 b = pal[1];
  for (int k = 0; k < ${BEDS.length}; k++) { if (k == int(i)) { a = pal[k]; b = pal[min(k + 1, ${BEDS.length - 1})]; } }
  vec3 bed = mix(a, b, f) * (0.94 + 0.06 * sin(p.y * 7.5 + warp * 1.5));
  float top = clamp(up, 0.0, 1.0) * smoothstep(-1.5, -0.2, p.y);
  return mix(bed, ${soil}, top);
}`,
      )
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb *= bedColour(vBedWorld, vBedUp);",
      );
  };
  material.customProgramCacheKey = () => "lite-beds";
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material])
      material.dispose();
  });
}

/** Compressed models store positions and normals as small integers; transforms need floats. */
function toFloat(geometry: THREE.BufferGeometry) {
  for (const key of ["position", "normal"]) {
    const attribute = geometry.getAttribute(key) as
      THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined;
    if (
      !attribute ||
      (attribute.array instanceof Float32Array &&
        !(attribute as THREE.InterleavedBufferAttribute)
          .isInterleavedBufferAttribute)
    )
      continue;
    const array = new Float32Array(attribute.count * 3);
    for (let i = 0; i < attribute.count; i++) {
      array[i * 3] = attribute.getX(i);
      array[i * 3 + 1] = attribute.getY(i);
      array[i * 3 + 2] = attribute.getZ(i);
    }
    geometry.setAttribute(key, new THREE.BufferAttribute(array, 3));
  }
}
