// Light viewer for the mineral processing line (Zarvan_Mineral_Processing_Final.glb).
// Drawn the way the supplied reference viewer draws it: one directional light and a sky fill,
// simple shading, no shadows and no post-processing. Parts that never move are merged by
// material, so the plant draws in a few dozen calls instead of several hundred.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

export interface ProcessStage {
  name: string;
  title: string;
  caption: string;
  /** Orbit angles and distance around the target, as in the reference viewer. */
  theta: number;
  phi: number;
  distance: number;
  target: [number, number, number];
}

export interface ProcessSceneOptions {
  reducedMotion: boolean;
  coarsePointer: boolean;
  onFree?: () => void;
}

const SUN = new THREE.Vector3(-0.5, 1, 0.55).normalize();
const tmp = new THREE.Vector3();

export class ProcessScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
  private controls: OrbitControls;
  private mixer: THREE.AnimationMixer | undefined;
  private clock = new THREE.Timer();
  private raf = 0;
  private visible = false;
  private paused = false;
  private disposed = false;
  private guided = true;
  private goalPos = new THREE.Vector3();
  private goalTarget = new THREE.Vector3();
  private resizeObserver: ResizeObserver;
  private touring = false;
  private tourTime = 0;
  private stages: ProcessStage[] = [];
  private onStage: ((index: number) => void) | undefined;
  private current = 0;
  private pending = 0;
  // Moving parts that share a shape and material are drawn together, one call per group.
  private batches: { mesh: THREE.InstancedMesh; parts: THREE.Mesh[] }[] = [];
  // Resolution adapts to the device: lowered while frames arrive late, raised again when they are on time.
  private quality = 1;
  private frameGap = 1 / 30;
  private calm = 0;
  private ceiling = 1;
  private interacting = false;

  constructor(
    private container: HTMLElement,
    private options: ProcessSceneOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    const canvas = this.renderer.domElement;
    canvas.className = "eng-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    this.scene.add(new THREE.HemisphereLight("#e6ecec", "#6b5a45", 1.35));
    const sun = new THREE.DirectionalLight("#fff3e2", 2.4);
    sun.position.copy(SUN).multiplyScalar(100);
    this.scene.add(sun);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    // Pinch zoom on touch screens; on desktop Ctrl + wheel zooms (see onWheel).
    this.controls.enableZoom = options.coarsePointer;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 120;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.addEventListener("end", () => {
      this.interacting = false;
    });
    this.controls.addEventListener("start", () => {
      this.interacting = true;
      this.guided = false;
      this.touring = false;
      this.options.onFree?.();
    });
    this.setExplore(!options.coarsePointer);

    canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  async load(
    url: string,
    stages: ProcessStage[],
    onStage: (index: number) => void,
    onProgress?: (fraction: number) => void,
  ) {
    this.stages = stages;
    this.onStage = onStage;
    const gltf = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(url, (event) => {
        if (event.total) onProgress?.(event.loaded / event.total);
      });
    if (this.disposed) return;
    const root = gltf.scene;
    root.updateMatrixWorld(true);

    // Nodes driven by the animation clips (and everything beneath them) stay separate.
    const animated = new Set<THREE.Object3D>();
    for (const clip of gltf.animations)
      for (const track of clip.tracks) {
        const name = THREE.PropertyBinding.parseTrackName(track.name).nodeName;
        const node = name ? root.getObjectByName(name) : undefined;
        node?.traverse((child) => animated.add(child));
      }

    // One simple material per source material, matching the reference viewer's shading.
    const shaded = new Map<THREE.Material, THREE.MeshPhongMaterial>();
    const simple = (source: THREE.Material) => {
      let material = shaded.get(source);
      if (material) return material;
      const s = source as THREE.MeshStandardMaterial;
      const base = s.color ?? new THREE.Color("#888888");
      const metal = s.metalness ?? 0;
      const rough = s.roughness ?? 1;
      material = new THREE.MeshPhongMaterial({
        color: base,
        specular: new THREE.Color(0.12, 0.12, 0.12)
          .lerp(base, metal)
          .multiplyScalar(0.7),
        shininess: THREE.MathUtils.lerp(70, 8, rough),
        transparent: s.transparent,
        opacity: s.opacity,
        side: s.side,
      });
      shaded.set(source, material);
      return material;
    };

    const groups = new Map<THREE.MeshPhongMaterial, THREE.BufferGeometry[]>();
    const statics: THREE.Mesh[] = [];
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const material = simple(
        Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material,
      );
      mesh.material = material;
      mesh.frustumCulled = true;
      if (animated.has(mesh)) return;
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
      const list = groups.get(material) ?? [];
      list.push(geometry);
      groups.set(material, list);
      statics.push(mesh);
    });
    for (const mesh of statics) mesh.removeFromParent();
    for (const [material, list] of groups) {
      const merged = mergeGeometries(list, false);
      for (const geometry of list) geometry.dispose();
      if (merged) this.scene.add(new THREE.Mesh(merged, material));
    }
    this.scene.add(root);

    const sets = new Map<string, THREE.Mesh[]>();
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const key = `${mesh.geometry.uuid}:${(mesh.material as THREE.Material).uuid}`;
      sets.set(key, [...(sets.get(key) ?? []), mesh]);
    });
    for (const parts of sets.values()) {
      if (parts.length < 2) continue;
      const first = parts[0]!;
      const mesh = new THREE.InstancedMesh(
        first.geometry,
        first.material,
        parts.length,
      );
      mesh.frustumCulled = false;
      for (const part of parts) part.visible = false;
      this.scene.add(mesh);
      this.batches.push({ mesh, parts });
    }

    if (gltf.animations.length) {
      this.mixer = new THREE.AnimationMixer(root);
      for (const clip of gltf.animations) this.mixer.clipAction(clip).play();
      // Show the process mid-cycle on the first frame, not an empty plant.
      this.mixer.setTime(3);
    }

    this.goToStage(0, true);
    this.renderFrame(0);
    this.start();
  }

  goToStage(index: number, snap = false) {
    const stage = this.stages[index];
    if (!stage) return;
    this.current = index;
    this.guided = true;
    this.goalTarget.fromArray(stage.target);
    // Portrait screens already get a wider lens (see resize), so the camera moves in a little.
    const narrow = this.camera.aspect < 1 ? 0.8 : 1;
    this.goalPos
      .set(
        Math.cos(stage.phi) * Math.sin(stage.theta),
        Math.sin(stage.phi),
        Math.cos(stage.phi) * Math.cos(stage.theta),
      )
      .multiplyScalar(stage.distance * narrow)
      .add(this.goalTarget);
    if (snap || this.options.reducedMotion) {
      this.camera.position.copy(this.goalPos);
      this.controls.target.copy(this.goalTarget);
    }
    this.onStage?.(index);
  }

  setTour(on: boolean) {
    this.touring = on;
    this.tourTime = 0;
    if (on) this.goToStage(0);
  }

  get isTouring() {
    return this.touring;
  }

  setPaused(paused: boolean) {
    this.paused = paused;
  }

  setExplore(on: boolean) {
    this.controls.enabled = on;
    this.renderer.domElement.style.touchAction = on ? "none" : "pan-y";
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (visible) this.start();
  }

  reset() {
    this.goToStage(this.current);
  }

  zoom(factor: number) {
    this.guided = false;
    this.touring = false;
    const offset = tmp.copy(this.camera.position).sub(this.controls.target);
    offset.setLength(
      THREE.MathUtils.clamp(
        offset.length() * factor,
        this.controls.minDistance,
        this.controls.maxDistance,
      ),
    );
    this.camera.position.copy(this.controls.target).add(offset);
    this.options.onFree?.();
  }

  orbit(azimuth: number, polar: number) {
    this.guided = false;
    this.touring = false;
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
    this.options.onFree?.();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.renderer.domElement.removeEventListener("wheel", this.onWheel);
    this.mixer?.stopAllAction();
    for (const { mesh } of this.batches) mesh.dispose();
    this.controls.dispose();
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private start() {
    if (this.raf || this.disposed) return;
    this.clock.reset();
    const loop = () => {
      this.raf = 0;
      if (this.disposed || !this.visible || document.hidden) return;
      this.clock.update();
      this.pending += this.clock.getDelta();
      // Machinery alone draws about 30 times a second; dragging the view draws every frame.
      if (this.interacting || this.pending >= 1 / 31) {
        this.adapt(this.pending);
        this.renderFrame(this.pending);
        this.pending = 0;
      }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private renderFrame(elapsed: number) {
    const delta = Math.min(elapsed, 0.1);
    if (this.mixer && !this.paused) this.mixer.update(delta);
    if (this.touring && this.stages.length) {
      // About six seconds per stage, then back to the overview.
      this.tourTime += delta;
      const index = Math.floor(this.tourTime / 6) % this.stages.length;
      if (index !== this.current) this.goToStage(index);
    }
    if (this.guided) {
      const k = this.options.reducedMotion
        ? 1
        : 1 - Math.exp(-Math.min(elapsed, 0.5) * 3.2);
      this.camera.position.lerp(this.goalPos, k);
      this.controls.target.lerp(this.goalTarget, k);
    }
    this.controls.update(delta);
    if (this.batches.length) {
      this.scene.updateMatrixWorld();
      for (const { mesh, parts } of this.batches) {
        parts.forEach((part, i) => mesh.setMatrixAt(i, part.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
    this.renderer.render(this.scene, this.camera);
  }

  private resize() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;
    // Lens from the reference viewer: wider on portrait screens so the line stays in frame.
    this.camera.fov = THREE.MathUtils.radToDeg(
      2 * Math.atan(Math.max(0.55, 0.9 / aspect) / 2),
    );
    this.camera.aspect = aspect;
    this.camera.setViewOffset(width, height, 0, height * 0.06, width, height);
    this.camera.updateProjectionMatrix();
    this.applySize(width, height);
    if (this.stages.length) {
      this.goToStage(this.current, !this.visible);
      this.renderFrame(0);
    }
  }

  private applySize(
    width = Math.max(1, this.container.clientWidth),
    height = Math.max(1, this.container.clientHeight),
  ) {
    // Sharp at normal sizes; very large windows get fewer pixels so the frame rate holds.
    const budget = Math.sqrt(3_000_000 / (width * height));
    this.renderer.setPixelRatio(
      Math.max(
        0.45,
        Math.min(window.devicePixelRatio || 1, 1.5, budget) * this.quality,
      ),
    );
    this.renderer.setSize(width, height, false);
  }

  /** Lower the resolution while the machinery cannot hold about 30 frames a second, and raise it again when it can. */
  private adapt(gap: number) {
    if (this.interacting || gap > 0.5) return;
    this.frameGap += (gap - this.frameGap) * 0.15;
    this.calm = this.frameGap < 0.038 ? this.calm + 1 : 0;
    let next = this.quality;
    if (this.frameGap > 0.045 && this.quality > 0.5) {
      // A level that could not keep up is not tried again, so the picture does not keep changing.
      this.ceiling = Math.min(this.ceiling, this.quality * 0.99);
      next = this.quality * 0.85;
    } else if (this.calm > 90 && this.quality < this.ceiling)
      next = Math.min(this.ceiling, this.quality * 1.1);
    if (next === this.quality) return;
    this.quality = next;
    this.calm = 0;
    this.frameGap = 1 / 30;
    this.applySize();
  }

  private onWheel = (event: WheelEvent) => {
    // Plain wheel scrolls the page; Ctrl/Cmd + wheel zooms the model.
    if (!(event.ctrlKey || event.metaKey) || !this.controls.enabled) return;
    event.preventDefault();
    this.zoom(event.deltaY > 0 ? 1.08 : 1 / 1.08);
  };

  private onVisibility = () => {
    if (!document.hidden && this.visible) this.start();
  };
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
