// Imperative three.js engine for the engineering explorer.
// One renderer is shared by every scene in an explorer; models are swapped in and out.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import type { EngineeringSceneDef } from "./scenes";
import {
  SEISMIC_PERIOD,
  SEISMIC_SPEED,
  effectUniforms,
  isGroundMaterial,
  isSeeThrough,
  upgradeMaterial,
} from "./materials";
import {
  DustPlume,
  ENVIRONMENT_ROTATION,
  createGroundedSky,
  createShadowCatcher,
  finishShader,
  loadEnvironment,
  scatterGround,
  sunDirection,
} from "./environment";

export interface EngineOptions {
  quality: "high" | "low";
  reducedMotion: boolean;
  coarsePointer: boolean;
  onModeChange?: (mode: "guided" | "free") => void;
  /** Called when the guided camera reaches a different view (scroll or site tour). */
  onViewChange?: (index: number) => void;
  /** Called when an automatic site tour reaches its last view. */
  onTourEnd?: () => void;
}

interface Pin {
  el: HTMLDivElement;
  label: HTMLSpanElement;
  width: number;
  height: number;
  world: THREE.Vector3;
  view: number;
  visible: boolean;
  occluded: boolean;
}

const HAZE = new THREE.Color("#c4b8a4");
const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class EngineeringEngine {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.5, 8000);
  private controls: OrbitControls;
  private composer: EffectComposer;
  private ao: GTAOPass | undefined;
  private key: THREE.DirectionalLight;
  private stage = new THREE.Group();
  private model: THREE.Object3D | undefined;
  private mixer: THREE.AnimationMixer | undefined;
  private def: EngineeringSceneDef | undefined;
  private pins: Pin[] = [];
  private labelLayer: HTMLDivElement;
  private meshes: THREE.Mesh[] = [];
  private raycaster = new THREE.Raycaster();
  private clock = new THREE.Timer();
  private frame = 0;
  private raf = 0;
  private visible = false;
  private paused = false;
  private mode: "guided" | "free" = "guided";
  private progress = 0;
  private activeView = 0;
  private goalPos = new THREE.Vector3();
  private goalTarget = new THREE.Vector3();
  private distanceScale = 1;
  private disposed = false;
  private resizeObserver: ResizeObserver;
  private loadToken = 0;
  private explore = false;
  private surroundings = new THREE.Group();
  private dust: DustPlume[] = [];
  private finish: ShaderPass;
  private bloom: UnrealBloomPass | undefined;
  private geophones: {
    material: THREE.MeshStandardMaterial;
    distance: number;
  }[] = [];
  private basePos = new THREE.Vector3();
  private time = 0;
  private fieldUpdate: ((time: number, delta: number) => void) | undefined;
  private shadowFollow = false;
  /** Rendering level chosen from measured frame times: 0 light, 1 standard, 2 full effects. */
  private level = 1;
  private maxLevel = 1;
  private frameTimes: number[] = [];
  private pending = 0;
  private shadowDirty = true;
  private shadowLimit = 100;
  private positionCurve: THREE.CatmullRomCurve3 | undefined;
  private targetCurve: THREE.CatmullRomCurve3 | undefined;
  private touring = false;

  constructor(
    private container: HTMLElement,
    private options: EngineOptions,
  ) {
    const high = options.quality === "high";
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
    });
    // Start at the standard level; frame-time measurement raises or lowers it (see adapt()).
    this.maxLevel = high ? 2 : 1;
    // Every device starts at the light level and moves up only when frames stay fast.
    this.level = 0;
    this.renderer.setPixelRatio(this.pixelRatioFor(this.level));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.VSMShadowMap;
    // Shadows are redrawn only every few frames or when the light moves (see renderFrame).
    this.renderer.shadowMap.autoUpdate = false;
    const canvas = this.renderer.domElement;
    canvas.className = "eng-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    this.labelLayer = document.createElement("div");
    this.labelLayer.className = "eng-labels";
    this.labelLayer.setAttribute("aria-hidden", "true");
    container.appendChild(this.labelLayer);

    // Outdoor setting: a photographed environment (loaded with the first model) lights and surrounds the scene.
    this.scene.background = new THREE.Color("#171a18");
    this.scene.environmentRotation.y = ENVIRONMENT_ROTATION;
    this.scene.environmentIntensity = 0.55;
    this.scene.fog = new THREE.Fog(HAZE, 1400, 5200);

    const hemi = new THREE.HemisphereLight("#d8d3c6", "#5b4a37", 0.35);
    this.key = new THREE.DirectionalLight("#ffd7a6", 2.3);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.05;
    this.key.shadow.radius = 4;
    this.key.shadow.blurSamples = 8;
    // Weak bounce from the sunlit ground onto the cutaway faces.
    const bounce = new THREE.DirectionalLight("#d8c3a2", 0.35);
    bounce.position.set(20, -10, 160);
    this.scene.add(
      hemi,
      this.key,
      this.key.target,
      bounce,
      this.stage,
      this.surroundings,
    );

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableZoom = false;
    this.controls.rotateSpeed = 0.6;
    this.controls.panSpeed = 0.6;
    this.controls.maxPolarAngle = Math.PI * 0.6;
    this.controls.addEventListener("start", () => this.setMode("free"));
    this.setExplore(!options.coarsePointer);

    const target = new THREE.WebGLRenderTarget(1, 1, {
      type: THREE.HalfFloatType,
      samples: 2,
    });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (high) {
      this.ao = new GTAOPass(this.scene, this.camera, 1, 1);
      this.ao.blendIntensity = 0.85;
      this.ao.updateGtaoMaterial({
        radius: 1.6,
        distanceExponent: 1.4,
        thickness: 1.5,
        scale: 1,
        samples: 12,
      });
      this.ao.enabled = false;
      this.composer.addPass(this.ao);
    }
    if (high) {
      this.bloom = new UnrealBloomPass(
        new THREE.Vector2(1, 1),
        0.18,
        0.55,
        0.9,
      );
      this.bloom.enabled = false;
      this.composer.addPass(this.bloom);
    }
    this.composer.addPass(new OutputPass());
    this.finish = new ShaderPass(finishShader);
    this.composer.addPass(this.finish);

    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  /** Load a scene's model, replacing the current one. Resolves when the first frame is ready. */
  async load(
    def: EngineeringSceneDef,
    onProgress?: (fraction: number) => void,
  ): Promise<void> {
    const token = ++this.loadToken;
    const fieldId = def.field;
    const [loaded, environment] = await Promise.all([
      fieldId
        ? import("./fields").then((module) => {
            onProgress?.(1);
            return { field: module.buildField(fieldId), gltf: undefined };
          })
        : new GLTFLoader()
            .loadAsync(def.model, (event) => {
              if (event.total) onProgress?.(event.loaded / event.total);
            })
            .then((gltf) => ({ field: undefined, gltf })),
      loadEnvironment(),
    ]);
    const root = loaded.field?.root ?? loaded.gltf!.scene;
    this.scene.environment = environment;
    if (this.disposed || token !== this.loadToken) {
      disposeObject(root);
      return;
    }
    this.unloadModel();
    this.def = def;
    const field = loaded.field;
    this.fieldUpdate = field?.update;
    this.shadowFollow = !!field;
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (field) {
        const list = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        if (list.every((m) => m.userData["upgraded"])) {
          if (!isSeeThrough(mesh.material) && mesh !== field.ground)
            this.meshes.push(mesh);
          return;
        }
      }
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((item) =>
            upgradeMaterial(item, { unifiedStrata: !!def.unifiedStrata }),
          )
        : upgradeMaterial(mesh.material, {
            unifiedStrata: !!def.unifiedStrata,
          });
      const seeThrough = isSeeThrough(mesh.material);
      mesh.castShadow = !seeThrough;
      mesh.receiveShadow = true;
      if (seeThrough) mesh.renderOrder = 2;
      else this.meshes.push(mesh);
    });
    this.stage.add(root);
    this.model = root;
    root.updateMatrixWorld(true);

    // Fit the sun's shadow camera to the model and the ground it shades (field ground excluded).
    if (field) root.remove(field.ground);
    const box = new THREE.Box3().setFromObject(root);
    if (field) root.add(field.ground);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const radius = size.length() / 2;
    this.key.position
      .copy(centre)
      .add(sunDirection().multiplyScalar(radius * 3));
    this.key.target.position.copy(centre);
    const cam = this.key.shadow.camera;
    cam.left = cam.bottom = -radius * 1.7;
    cam.right = cam.top = radius * 1.7;
    cam.near = radius * 0.5;
    cam.far = radius * 6;
    cam.updateProjectionMatrix();
    this.controls.minDistance = field ? 10 : radius * 0.25;
    this.shadowLimit = radius * 1.7;
    this.controls.maxDistance = radius * 4;

    // Landscape, ground cover and dust.
    const ground: THREE.Mesh[] = [];
    const blockers: THREE.Mesh[] = [];
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (field) {
        (mesh === field.ground ? ground : blockers).push(mesh);
        return;
      }
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      (materials.some(isGroundMaterial) ? ground : blockers).push(mesh);
    });
    const high = this.options.quality === "high";
    const groundY = field ? 0 : box.min.y;
    this.surroundings.add(createGroundedSky(environment, groundY));
    if (!field)
      this.surroundings.add(createShadowCatcher(box.min.y, radius * 8));
    const scatterBox = field
      ? box.clone().expandByVector(new THREE.Vector3(60, 0, 60))
      : box;
    this.surroundings.add(
      scatterGround(
        ground,
        blockers,
        scatterBox,
        field ? (high ? 4000 : 1800) : high ? 900 : 450,
      ),
    );
    for (const nodeName of ["Receiving_hopper", "Crushing_feed_hopper"]) {
      const node = root.getObjectByName(nodeName);
      if (!node) continue;
      const top = new THREE.Box3().setFromObject(node);
      const origin = top.getCenter(new THREE.Vector3());
      origin.y = top.max.y;
      const plume = new DustPlume(origin, high ? 110 : 60);
      this.dust.push(plume);
      this.surroundings.add(plume.points);
    }

    // Scene-specific illustrations.
    const seismic = def.id === "exploration";
    effectUniforms.uSeismic.value = seismic ? 1 : 0;
    effectUniforms.uWells.value.set(
      def.id === "petroleum" ? -3 : -999,
      25.6,
      13,
      25.6,
    );
    if (seismic) {
      const plate = root.getObjectByName("Animated_conceptual_source_plate");
      if (plate)
        effectUniforms.uSeismicSource.value
          .copy(
            new THREE.Box3()
              .setFromObject(plate)
              .getCenter(new THREE.Vector3()),
          )
          .setY(0);
      root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (
          mesh.isMesh &&
          /^Animated_conceptual_seismic_wavefront/.test(mesh.name)
        )
          mesh.visible = false;
        if (!mesh.isMesh || !/^Geophone_station_\d+$/.test(mesh.name)) return;
        const material = (mesh.material as THREE.MeshStandardMaterial).clone();
        material.emissive.set("#ffcf7a");
        material.emissiveIntensity = 0;
        mesh.material = material;
        const p = new THREE.Box3()
          .setFromObject(mesh)
          .getCenter(new THREE.Vector3());
        // Two-way path via the shallowest interface (image source below it).
        const src = effectUniforms.uSeismicSource.value;
        const yi = effectUniforms.uSeismicInterfaces.value.x;
        const distance = p.distanceTo(
          new THREE.Vector3(src.x, 2 * yi - src.y, src.z),
        );
        this.geophones.push({ material, distance });
      });
    }

    const gltf = loaded.gltf;
    if (gltf?.animations.length) {
      this.mixer = new THREE.AnimationMixer(root);
      for (const clip of gltf.animations) this.mixer.clipAction(clip).play();
    }

    this.positionCurve = this.targetCurve = undefined;
    if (def.tour && def.views.length > 1) {
      this.positionCurve = new THREE.CatmullRomCurve3(
        def.views.map((v) => new THREE.Vector3(...v.position)),
        false,
        "centripetal",
      );
      this.targetCurve = new THREE.CatmullRomCurve3(
        def.views.map((v) => new THREE.Vector3(...v.target)),
        false,
        "centripetal",
      );
    }
    this.touring = false;
    this.buildPins(def);
    this.mode = "guided";
    this.options.onModeChange?.("guided");
    this.computeGoal(true);
    this.basePos.copy(this.goalPos);
    this.camera.position.copy(this.goalPos);
    this.controls.target.copy(this.goalTarget);
    this.controls.update();
    this.shadowDirty = true;
    this.renderFrame(0);
    this.start();
  }

  /** Scroll-driven progress through the scene's views, 0 to 1. */
  setProgress(progress: number) {
    if (this.touring) return;
    this.progress = clamp01(progress);
    if (this.mode === "guided") this.computeGoal(false);
  }

  /** Fly to a view; the explorer stays in guided mode. */
  goToView(index: number) {
    if (!this.def) return;
    const count = this.def.views.length;
    this.progress = count > 1 ? index / (count - 1) : 0;
    this.setMode("guided");
    this.computeGoal(false);
    if (this.options.reducedMotion) this.snap();
  }

  reset() {
    this.setMode("guided");
    this.computeGoal(false);
    if (this.options.reducedMotion) this.snap();
  }

  /** Start or stop the automatic site tour along the scene's views. */
  setTour(on: boolean) {
    if (!this.def) return;
    this.touring = on;
    if (on) {
      if (this.progress > 0.98) this.progress = 0;
      this.setMode("guided");
      this.computeGoal(false);
    }
  }

  get isTouring() {
    return this.touring;
  }

  setPaused(paused: boolean) {
    this.paused = paused;
  }

  /** Enables direct manipulation. On touch screens it stays off until requested, so the page can scroll. */
  setExplore(on: boolean) {
    this.explore = on;
    this.controls.enabled = on;
    this.renderer.domElement.style.touchAction = on ? "none" : "pan-y";
  }

  zoom(factor: number) {
    this.setMode("free");
    const offset = tmp.copy(this.camera.position).sub(this.controls.target);
    const length = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.controls.minDistance,
      this.controls.maxDistance,
    );
    this.camera.position
      .copy(this.controls.target)
      .add(offset.setLength(length));
  }

  /** Rotate around the target by keyboard (radians). */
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
    offset.setFromSpherical(spherical);
    this.camera.position.copy(this.controls.target).add(offset);
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (visible) this.start();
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
    this.ao?.dispose();
    this.composer.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.labelLayer.remove();
  }

  // ----- internals -----

  private setMode(mode: "guided" | "free") {
    if (this.mode === mode) return;
    if (mode === "guided") this.basePos.copy(this.camera.position);
    this.mode = mode;
    this.options.onModeChange?.(mode);
  }

  private snap() {
    this.basePos.copy(this.goalPos);
    this.camera.position.copy(this.goalPos);
    this.controls.target.copy(this.goalTarget);
  }

  /** Interpolate the goal camera between the two views either side of the current progress. */
  private computeGoal(initial: boolean) {
    const views = this.def?.views;
    if (!views?.length) return;
    // Field scenes are wide and flat: on narrow screens widen the lens rather than climbing too high.
    const distanceScale = this.def?.field
      ? Math.min(this.distanceScale, 1.45)
      : this.distanceScale;
    const span = Math.max(1, views.length - 1);
    const scaled = this.progress * span;
    const index = Math.min(views.length - 1, Math.floor(scaled));
    const next = Math.min(views.length - 1, index + 1);
    // Hold each view for part of the scroll, then move: the middle 60 % of each segment is the transition.
    const local = smooth(clamp01((scaled - index - 0.2) / 0.6));
    const a = views[index]!,
      b = views[next]!;
    if (this.positionCurve && this.targetCurve) {
      // Site tours follow a smooth path through the views rather than straight cuts between them.
      const u = Math.min(1, (index + local) / span);
      this.positionCurve.getPoint(u, this.goalPos);
      this.targetCurve.getPoint(u, this.goalTarget);
    } else {
      this.goalPos
        .fromArray(a.position)
        .lerp(tmp2.fromArray(b.position), local);
      this.goalTarget.fromArray(a.target).lerp(tmp2.fromArray(b.target), local);
    }
    // Narrow screens need the camera further out to keep the subject in frame.
    this.goalPos
      .sub(this.goalTarget)
      .multiplyScalar(distanceScale)
      .add(this.goalTarget);
    const previous = this.activeView;
    this.activeView = Math.round(scaled);
    if (initial) this.activeView = index;
    if (this.activeView !== previous)
      this.options.onViewChange?.(this.activeView);
  }

  private buildPins(def: EngineeringSceneDef) {
    this.labelLayer.replaceChildren();
    this.pins = [];
    def.views.forEach((view, viewIndex) => {
      for (const label of view.labels) {
        const node = this.model?.getObjectByName(label.node);
        if (!node) {
          if (import.meta.env.DEV)
            console.warn(`[engineering] label anchor not found: ${label.node}`);
          continue;
        }
        const box = new THREE.Box3().setFromObject(node);
        const world = box.getCenter(new THREE.Vector3());
        // Surface equipment: pin to the top. Underground features on the cutaway face: pin to the front.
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
          occluded: false,
        });
      }
    });
  }

  private updatePins() {
    const width = this.container.clientWidth,
      height = this.container.clientHeight;
    const checkOcclusion = this.frame % 12 === 0;
    // Labels already placed this frame, in priority order; later labels that would overlap are hidden.
    const placed: [number, number, number, number][] = [];
    for (const pin of this.pins) {
      const shouldShow = pin.view === this.activeView;
      tmp.copy(pin.world).project(this.camera);
      const onScreen =
        tmp.z < 1 && Math.abs(tmp.x) < 0.96 && Math.abs(tmp.y) < 0.92;
      if (shouldShow && onScreen && checkOcclusion) {
        const origin = this.camera.position;
        const direction = tmp2.copy(pin.world).sub(origin);
        const distance = direction.length();
        this.raycaster.set(origin, direction.normalize());
        // Ignore hits close to the anchor: parts of the same assembly should not hide its own label.
        this.raycaster.far = Math.max(0, distance - 4);
        pin.occluded =
          this.raycaster.intersectObjects(this.meshes, false).length > 0;
      }
      let visible = shouldShow && onScreen && !pin.occluded;
      const x = (tmp.x * 0.5 + 0.5) * width;
      const y = (-tmp.y * 0.5 + 0.5) * height;
      let shift = 0;
      if (visible) {
        if (!pin.width) {
          pin.width = pin.label.offsetWidth;
          pin.height = pin.label.offsetHeight;
        }
        // Keep the label inside the frame, then skip it if it would cover a label already shown.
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
    if (this.raf || this.disposed) return;
    this.clock.reset();
    const loop = () => {
      this.raf = 0;
      if (this.disposed || !this.visible || document.hidden) return;
      this.clock.update();
      const delta = this.clock.getDelta();
      this.adapt(delta);
      // The light level draws at about 30 frames a second, which halves the graphics load.
      this.pending += delta;
      if (this.level > 0 || this.pending >= 1 / 32) {
        this.renderFrame(this.pending);
        this.pending = 0;
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private renderFrame(elapsed: number) {
    this.frame++;
    // Animation steps are capped so a stalled tab does not jump; camera damping uses real time.
    const delta = Math.min(elapsed, 0.05);
    if (this.mixer && !this.paused) this.mixer.update(delta);
    if (!this.paused) this.time += delta;
    if (!this.paused) this.fieldUpdate?.(this.time, delta);
    if (this.touring && this.def) {
      // About eleven seconds per stop of the tour, including the pause at each view.
      const span = Math.max(1, this.def.views.length - 1);
      this.progress = Math.min(
        1,
        this.progress + Math.min(elapsed, 0.1) / (span * 11),
      );
      this.computeGoal(false);
      if (this.progress >= 1) {
        this.touring = false;
        this.options.onTourEnd?.();
      }
    }
    this.updateEffects();
    if (this.mode === "guided") {
      // Exponential approach: smooth for scroll scrubbing and for view jumps.
      const k = this.options.reducedMotion
        ? 1
        : 1 - Math.exp(-Math.min(elapsed, 0.5) * 3.2);
      this.basePos.lerp(this.goalPos, k);
      this.controls.target.lerp(this.goalTarget, k);
      this.camera.position.copy(this.basePos);
      if (!this.options.reducedMotion) {
        // A slow, barely perceptible drift, as if filmed from a stabilised camera.
        const t = performance.now() / 1000;
        const amount = this.basePos.distanceTo(this.goalTarget) * 0.006;
        this.camera.position.x += Math.sin(t * 0.21) * amount;
        this.camera.position.y += Math.sin(t * 0.17 + 1.3) * amount * 0.5;
        this.camera.position.z += Math.cos(t * 0.13) * amount;
      }
    }
    this.controls.update(delta);
    if (this.shadowFollow) this.fitShadow();
    // Moving machinery needs fresh shadows, but not on every frame.
    if (this.shadowDirty || this.frame % 4 === 0) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    // The light level draws straight to the screen; post-processing passes start at the standard level.
    if (this.level === 0) this.renderer.render(this.scene, this.camera);
    else this.composer.render(delta);
    this.updatePins();
  }

  private updateEffects() {
    effectUniforms.uEngTime.value = this.time;
    const t = this.time % SEISMIC_PERIOD;
    effectUniforms.uSeismicT.value = t;
    const front = t * SEISMIC_SPEED;
    for (const geophone of this.geophones) {
      const x = (front - geophone.distance) / 1.6;
      geophone.material.emissiveIntensity = Math.exp(-x * x) * 1.6;
    }
    const pixelScale = this.renderer.domElement.height * 0.5;
    for (const plume of this.dust) plume.update(this.time, pixelScale);
    this.finish.uniforms["uTime"]!.value = this.time;
  }

  /** Large field scenes: keep the sun's shadow map centred on what the camera is looking at. */
  private fitShadow() {
    const target = this.controls.target;
    const distance = this.camera.position.distanceTo(target);
    const half = THREE.MathUtils.clamp(distance * 0.85, 30, this.shadowLimit);
    const cam = this.key.shadow.camera;
    // Snap to whole shadow texels so the shadows do not shimmer as the camera moves.
    const texel = (half * 2) / this.key.shadow.mapSize.x;
    const snap = (v: number) => Math.round(v / texel) * texel;
    const before =
      this.key.target.position.x + this.key.target.position.z * 1e3;
    this.key.target.position.set(snap(target.x), 0, snap(target.z));
    if (
      before !==
      this.key.target.position.x + this.key.target.position.z * 1e3
    )
      this.shadowDirty = true;
    this.key.position
      .copy(this.key.target.position)
      .add(tmp.copy(sunDirection()).multiplyScalar(half * 3));
    if (Math.abs(cam.right - half) > half * 0.05) {
      cam.left = cam.bottom = -half;
      cam.right = cam.top = half;
      cam.near = half * 0.5;
      cam.far = half * 6;
      cam.updateProjectionMatrix();
      this.shadowDirty = true;
    }
  }

  private pixelRatioFor(level: number) {
    const dpr = window.devicePixelRatio || 1;
    // Very large canvases (wide desktop windows) get a lower ratio so the pixel count stays reasonable.
    const area = Math.max(
      1,
      this.container.clientWidth * this.container.clientHeight,
    );
    const budget = Math.sqrt(2_400_000 / area);
    const cap = [1, 1.25, 1.75][level]!;
    return Math.max(0.75, Math.min(dpr, cap, Math.max(0.75, budget)));
  }

  private setLevel(level: number) {
    this.level = level;
    if (this.ao) this.ao.enabled = level >= 2;
    if (this.bloom) this.bloom.enabled = level >= 2;
    this.key.shadow.radius = level >= 2 ? 6 : 4;
    this.renderer.setPixelRatio(this.pixelRatioFor(level));
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.resize();
    this.shadowDirty = true;
  }

  /** Lower the rendering level when frames are slow, and raise it once when there is headroom. */
  private adapt(delta: number) {
    if (delta <= 0 || delta > 0.5) return;
    this.frameTimes.push(delta * 1000);
    if (this.frameTimes.length < 90) return;
    const sorted = [...this.frameTimes].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)]!;
    this.frameTimes.length = 0;
    if (median > 26 && this.level > 0) {
      this.setLevel(this.level - 1);
      // Do not try the level that was too slow again.
      this.maxLevel = this.level;
    } else if (median < 18 && this.level < this.maxLevel) {
      this.setLevel(this.level + 1);
    }
  }

  private resize() {
    const width = Math.max(1, this.container.clientWidth),
      height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;
    this.camera.aspect = aspect;
    // Portrait and narrow layouts: wider lens and a longer camera distance.
    this.camera.fov = aspect < 1 ? (this.def?.field ? 52 : 42) : 32;
    this.distanceScale =
      1.2 *
      (aspect < 1.35
        ? THREE.MathUtils.clamp(1.35 / aspect, 1, aspect < 0.7 ? 2.7 : 2.1) *
          (aspect < 1 ? 0.9 : 1)
        : 1);
    // Lift the subject above the caption panel by offsetting the projection.
    this.camera.setViewOffset(
      width,
      height,
      0,
      height * (aspect < 1 ? 0.1 : 0.06),
      width,
      height,
    );
    this.camera.updateProjectionMatrix();
    const ratio = this.pixelRatioFor(this.level);
    if (Math.abs(ratio - this.renderer.getPixelRatio()) > 0.01) {
      this.renderer.setPixelRatio(ratio);
      this.composer.setPixelRatio(ratio);
    }
    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);
    this.ao?.setSize(width, height);
    this.bloom?.setSize(width, height);
    if (this.mode === "guided") this.computeGoal(false);
    if (this.model) this.renderFrame(0);
  }

  private onWheel = (event: WheelEvent) => {
    // Plain wheel scrolls the page. Ctrl/Cmd + wheel (and trackpad pinch) zooms the model.
    if (!(event.ctrlKey || event.metaKey) || !this.explore) return;
    event.preventDefault();
    this.zoom(event.deltaY > 0 ? 1.08 : 1 / 1.08);
  };

  private onVisibility = () => {
    if (!document.hidden && this.visible) this.start();
  };

  private unloadModel() {
    this.mixer?.stopAllAction();
    this.mixer = undefined;
    if (this.model) {
      this.stage.remove(this.model);
      disposeObject(this.model);
    }
    for (const child of [...this.surroundings.children]) {
      this.surroundings.remove(child);
      // The environment photograph is shared between scenes; do not dispose it with the skybox.
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh && mesh.material instanceof THREE.MeshBasicMaterial)
        mesh.material.map = null;
      disposeObject(child);
    }
    for (const plume of this.dust) plume.dispose();
    this.dust = [];
    this.geophones = [];
    this.fieldUpdate = undefined;
    this.shadowFollow = false;
    this.model = undefined;
    this.meshes = [];
    this.pins = [];
    this.labelLayer.replaceChildren();
  }
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    for (const material of Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material]) {
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) value.dispose();
      material.dispose();
    }
  });
}

/** WebGL2 availability check, used to choose between the live model and the still fallback. */
export function supportsWebGL2() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    const ok = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}
