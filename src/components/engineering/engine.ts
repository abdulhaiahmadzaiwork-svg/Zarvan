// Imperative three.js engine for the engineering explorer.
// One renderer is shared by every scene in an explorer; models are swapped in and out.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { EngineeringSceneDef } from "./scenes";
import { isSeeThrough, upgradeMaterial } from "./materials";

export interface EngineOptions {
  quality: "high" | "low";
  reducedMotion: boolean;
  coarsePointer: boolean;
  onModeChange?: (mode: "guided" | "free") => void;
}

interface Pin {
  el: HTMLDivElement;
  world: THREE.Vector3;
  view: number;
  visible: boolean;
  occluded: boolean;
}

const BG = new THREE.Color("#171a18");
const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export class EngineeringEngine {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.5, 3000);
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
  private shadowGround: THREE.Mesh | undefined;

  constructor(
    private container: HTMLElement,
    private options: EngineOptions,
  ) {
    const high = options.quality === "high";
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.25),
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const canvas = this.renderer.domElement;
    canvas.className = "eng-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    this.labelLayer = document.createElement("div");
    this.labelLayer.className = "eng-labels";
    this.labelLayer.setAttribute("aria-hidden", "true");
    container.appendChild(this.labelLayer);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    this.scene.background = BG;
    this.scene.environmentIntensity = 0.35;

    // Lighting: warm low key light for relief, cool sky fill, rim from behind and a soft fill on the cutaway faces.
    const hemi = new THREE.HemisphereLight("#e8e2d4", "#2b2a26", 0.45);
    this.key = new THREE.DirectionalLight("#fff1dc", 2.1);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(high ? 2048 : 1024, high ? 2048 : 1024);
    this.key.shadow.bias = -0.0012;
    this.key.shadow.normalBias = 0.12;
    this.key.shadow.radius = 3;
    const rim = new THREE.DirectionalLight("#a9bccf", 0.9);
    rim.position.set(60, 60, -140);
    const face = new THREE.DirectionalLight("#f3e6cf", 0.5);
    face.position.set(30, 10, 160);
    this.scene.add(hemi, this.key, this.key.target, rim, face, this.stage);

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
      samples: high ? 4 : 2,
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
      this.composer.addPass(this.ao);
    }
    this.composer.addPass(new OutputPass());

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
    const gltf = await new GLTFLoader().loadAsync(def.model, (event) => {
      if (event.total) onProgress?.(event.loaded / event.total);
    });
    if (this.disposed || token !== this.loadToken) {
      disposeObject(gltf.scene);
      return;
    }
    this.unloadModel();
    this.def = def;
    const root = gltf.scene;
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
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

    // Fit the shadow camera to the model so shadows stay crisp.
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const radius = size.length() / 2;
    this.key.position
      .copy(centre)
      .add(
        new THREE.Vector3(-0.55, 0.85, 0.45)
          .normalize()
          .multiplyScalar(radius * 2.4),
      );
    this.key.target.position.copy(centre);
    const cam = this.key.shadow.camera;
    cam.left = cam.bottom = -radius * 1.05;
    cam.right = cam.top = radius * 1.05;
    cam.near = radius * 0.5;
    cam.far = radius * 4.5;
    cam.updateProjectionMatrix();
    this.scene.fog = new THREE.Fog(BG, radius * 4.2, radius * 9);
    this.controls.minDistance = radius * 0.25;
    this.controls.maxDistance = radius * 4;

    // Soft contact shadow under the block, so it sits in space rather than floating.
    this.shadowGround = new THREE.Mesh(
      new THREE.PlaneGeometry(size.x * 1.9, size.z * 2.2),
      new THREE.MeshBasicMaterial({
        map: contactShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      }),
    );
    this.shadowGround.rotation.x = -Math.PI / 2;
    this.shadowGround.position.set(
      centre.x + size.x * 0.06,
      box.min.y - 0.05,
      centre.z - size.z * 0.05,
    );
    this.stage.add(this.shadowGround);

    if (gltf.animations.length) {
      this.mixer = new THREE.AnimationMixer(root);
      for (const clip of gltf.animations) this.mixer.clipAction(clip).play();
    }

    this.buildPins(def);
    this.mode = "guided";
    this.options.onModeChange?.("guided");
    this.computeGoal(true);
    this.camera.position.copy(this.goalPos);
    this.controls.target.copy(this.goalTarget);
    this.controls.update();
    this.renderFrame(0);
    this.start();
  }

  /** Scroll-driven progress through the scene's views, 0 to 1. */
  setProgress(progress: number) {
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
    this.mode = mode;
    this.options.onModeChange?.(mode);
  }

  private snap() {
    this.camera.position.copy(this.goalPos);
    this.controls.target.copy(this.goalTarget);
  }

  /** Interpolate the goal camera between the two views either side of the current progress. */
  private computeGoal(initial: boolean) {
    const views = this.def?.views;
    if (!views?.length) return;
    const span = Math.max(1, views.length - 1);
    const scaled = this.progress * span;
    const index = Math.min(views.length - 1, Math.floor(scaled));
    const next = Math.min(views.length - 1, index + 1);
    // Hold each view for part of the scroll, then move: the middle 60 % of each segment is the transition.
    const local = smooth(clamp01((scaled - index - 0.2) / 0.6));
    const a = views[index]!,
      b = views[next]!;
    this.goalPos.fromArray(a.position).lerp(tmp2.fromArray(b.position), local);
    this.goalTarget.fromArray(a.target).lerp(tmp2.fromArray(b.target), local);
    // Narrow screens need the camera further out to keep the subject in frame.
    this.goalPos
      .sub(this.goalTarget)
      .multiplyScalar(this.distanceScale)
      .add(this.goalTarget);
    this.activeView = Math.round(scaled);
    if (initial) this.activeView = index;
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
      const visible = shouldShow && onScreen && !pin.occluded;
      if (visible !== pin.visible) {
        pin.visible = visible;
        pin.el.classList.toggle("is-visible", visible);
      }
      if (visible) {
        const x = (tmp.x * 0.5 + 0.5) * width;
        const y = (-tmp.y * 0.5 + 0.5) * height;
        pin.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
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
      this.renderFrame(this.clock.getDelta());
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private renderFrame(elapsed: number) {
    this.frame++;
    // Animation steps are capped so a stalled tab does not jump; camera damping uses real time.
    const delta = Math.min(elapsed, 0.05);
    if (this.mixer && !this.paused) this.mixer.update(delta);
    if (this.mode === "guided") {
      // Exponential approach: smooth for scroll scrubbing and for view jumps.
      const k = this.options.reducedMotion
        ? 1
        : 1 - Math.exp(-Math.min(elapsed, 0.5) * 3.2);
      this.camera.position.lerp(this.goalPos, k);
      this.controls.target.lerp(this.goalTarget, k);
    }
    this.controls.update(delta);
    this.composer.render(delta);
    this.updatePins();
  }

  private resize() {
    const width = Math.max(1, this.container.clientWidth),
      height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;
    this.camera.aspect = aspect;
    // Portrait and narrow layouts: wider lens and a longer camera distance.
    this.camera.fov = aspect < 1 ? 42 : 32;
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
    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);
    this.ao?.setSize(width, height);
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
    if (this.shadowGround) {
      this.stage.remove(this.shadowGround);
      disposeObject(this.shadowGround);
      this.shadowGround = undefined;
    }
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

function contactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  gradient.addColorStop(0, "rgba(0,0,0,0.75)");
  gradient.addColorStop(0.45, "rgba(0,0,0,0.45)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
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
