// Procedural modelling kit for the engineering explorer's field scenes.
// Static parts are collected per assembly and material, then merged into a few meshes per assembly.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { upgradeMaterial } from "./materials";

export type V3 = [number, number, number];
export type Axis = "x" | "y" | "z";

const BASE_COLOUR: Record<string, string> = {
  "Galvanised steel": "#a3aaae",
  "Dark steel": "#4a5a5c",
  "Production pipeline": "#4c5650",
  "Industrial ochre": "#c08a2c",
  "Safety red": "#8e2a1d",
  "Black rubber and casing": "#1c1d1c",
  "Industrial pale cladding": "#c9c6bb",
  "Vessel white": "#d8d6cc",
  "Equipment green": "#4b6450",
  "Oxide red": "#8a5a43",
  Concrete: "#b9b4a6",
  "Compacted gravel": "#b4a991",
  "Compacted haul road": "#a4967c",
  "Cab glass": "#1d2a2e",
  Water: "#2d4247",
  Blockwork: "#b4a58c",
  "Building render": "#c4c0af",
  "Roof sheeting": "#b9c2bd",
  Foliage: "#5a6440",
  Bark: "#5e5545",
  "Lane paint": "#d9d1a9",
  "Drilling mud": "#4a3c2e",
};

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _e = new THREE.Euler();
const UP = new THREE.Vector3(0, 1, 0);

const AXIS_ROTATION: Record<Axis, V3> = {
  x: [0, 0, Math.PI / 2],
  y: [0, 0, 0],
  z: [Math.PI / 2, 0, 0],
};

export class Kit {
  private materials = new Map<string, THREE.Material>();
  private buckets = new Map<
    THREE.Object3D,
    Map<THREE.Material, THREE.BufferGeometry[]>
  >();
  private shared = new Map<string, THREE.BufferGeometry>();

  /** A named, physically based material, upgraded once by the shared material rules. */
  mat(name: string): THREE.Material {
    let material = this.materials.get(name);
    if (!material) {
      const standard = new THREE.MeshStandardMaterial({
        name,
        color: BASE_COLOUR[name] ?? "#9a9a96",
        roughness: 0.7,
      });
      material = upgradeMaterial(standard);
      material.userData["upgraded"] = true;
      this.materials.set(name, material);
    }
    return material;
  }

  geometry(key: string, make: () => THREE.BufferGeometry) {
    let geometry = this.shared.get(key);
    if (!geometry) {
      geometry = make();
      this.shared.set(key, geometry);
    }
    return geometry;
  }

  /** Add a transformed copy of a geometry to an assembly. */
  put(
    parent: THREE.Object3D,
    material: string,
    geometry: THREE.BufferGeometry,
    position: THREE.Vector3,
    quaternion: THREE.Quaternion,
    scale: THREE.Vector3,
  ) {
    _m.compose(position, quaternion, scale);
    const copy = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    copy.applyMatrix4(_m);
    if (!copy.attributes["uv"]) {
      const count = copy.attributes["position"]!.count;
      copy.setAttribute(
        "uv",
        new THREE.BufferAttribute(new Float32Array(count * 2), 2),
      );
    }
    const mat = this.mat(material);
    let byMaterial = this.buckets.get(parent);
    if (!byMaterial) {
      byMaterial = new Map();
      this.buckets.set(parent, byMaterial);
    }
    const list = byMaterial.get(mat) ?? [];
    list.push(copy);
    byMaterial.set(mat, list);
  }

  /** Box centred at (x, y, z). */
  box(
    p: THREE.Object3D,
    mat: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rotY = 0,
  ) {
    const g = this.geometry("box", () => new THREE.BoxGeometry(1, 1, 1));
    _q.setFromEuler(_e.set(0, rotY, 0));
    this.put(p, mat, g, _p.set(x, y, z), _q, _s.set(w, h, d));
  }

  /** Box standing on y0 (base), like a plinth or a building. */
  block(
    p: THREE.Object3D,
    mat: string,
    x: number,
    y0: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rotY = 0,
  ) {
    this.box(p, mat, x, y0 + h / 2, z, w, h, d, rotY);
  }

  /** Cylinder centred at (x, y, z) along an axis. top sets a different top radius (cones). */
  cyl(
    p: THREE.Object3D,
    mat: string,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    axis: Axis = "y",
    segments = 24,
    top?: number,
  ) {
    const ratio = top === undefined ? 1 : top / r;
    const g = this.geometry(
      `cyl${segments}-${ratio.toFixed(3)}`,
      () => new THREE.CylinderGeometry(ratio, 1, 1, segments, 1),
    );
    const rot = AXIS_ROTATION[axis];
    _q.setFromEuler(_e.set(rot[0], rot[1], rot[2]));
    this.put(p, mat, g, _p.set(x, y, z), _q, _s.set(r, h, r));
  }

  ball(
    p: THREE.Object3D,
    mat: string,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry = rx,
    rz = rx,
  ) {
    const g = this.geometry("ball", () => new THREE.SphereGeometry(1, 20, 12));
    _q.identity();
    this.put(p, mat, g, _p.set(x, y, z), _q, _s.set(rx, ry, rz));
  }

  /** Round member between two points. */
  rod(p: THREE.Object3D, mat: string, a: V3, b: V3, r: number, segments = 8) {
    _a.fromArray(a);
    _b.fromArray(b);
    const length = _a.distanceTo(_b);
    if (length < 1e-4) return;
    const g = this.geometry(
      `cyl${segments}-1.000`,
      () => new THREE.CylinderGeometry(1, 1, 1, segments, 1),
    );
    _q.setFromUnitVectors(UP, _b.clone().sub(_a).normalize());
    this.put(
      p,
      mat,
      g,
      _p.copy(_a).add(_b).multiplyScalar(0.5),
      _q,
      _s.set(r, length, r),
    );
  }

  /** Square-section member between two points (structural steel). */
  beam(p: THREE.Object3D, mat: string, a: V3, b: V3, size: number) {
    _a.fromArray(a);
    _b.fromArray(b);
    const length = _a.distanceTo(_b);
    if (length < 1e-4) return;
    const g = this.geometry("box", () => new THREE.BoxGeometry(1, 1, 1));
    _q.setFromUnitVectors(UP, _b.clone().sub(_a).normalize());
    this.put(
      p,
      mat,
      g,
      _p.copy(_a).add(_b).multiplyScalar(0.5),
      _q,
      _s.set(size, length, size),
    );
  }

  /** Pipe run through points, with rounded elbows. */
  pipe(p: THREE.Object3D, mat: string, points: V3[], r: number, segments = 10) {
    for (let i = 1; i < points.length; i++)
      this.rod(p, mat, points[i - 1]!, points[i]!, r, segments);
    for (let i = 1; i < points.length - 1; i++) {
      const q = points[i]!;
      this.ball(p, mat, q[0], q[1], q[2], r * 1.02);
    }
  }

  ring(
    p: THREE.Object3D,
    mat: string,
    x: number,
    y: number,
    z: number,
    radius: number,
    tube: number,
    axis: Axis = "y",
    segments = 48,
  ) {
    const g = new THREE.TorusGeometry(radius, tube, 6, segments);
    const rot: V3 =
      axis === "y"
        ? [Math.PI / 2, 0, 0]
        : axis === "x"
          ? [0, Math.PI / 2, 0]
          : [0, 0, 0];
    _q.setFromEuler(_e.set(rot[0], rot[1], rot[2]));
    this.put(p, mat, g, _p.set(x, y, z), _q, _s.set(1, 1, 1));
    g.dispose();
  }

  /** Flat slab from a plan polygon [x, z], from y0 up by height. */
  slab(
    p: THREE.Object3D,
    mat: string,
    points: [number, number][],
    height: number,
    y0 = 0,
  ) {
    const shape = new THREE.Shape(
      points.map(([x, z]) => new THREE.Vector2(x, -z)),
    );
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
    });
    g.rotateX(-Math.PI / 2);
    _q.identity();
    this.put(p, mat, g, _p.set(0, y0, 0), _q, _s.set(1, 1, 1));
    g.dispose();
  }

  /** Ribbon along a smoothed centre line (roads and tracks). */
  ribbon(
    p: THREE.Object3D,
    mat: string,
    points: [number, number][],
    width: number,
    y: number,
    smooth = true,
  ) {
    const centre = smooth
      ? new THREE.CatmullRomCurve3(
          points.map(([x, z]) => new THREE.Vector3(x, y, z)),
          false,
          "centripetal",
        ).getSpacedPoints(Math.max(8, Math.round(lengthOf(points) / 2)))
      : points.map(([x, z]) => new THREE.Vector3(x, y, z));
    const positions: number[] = [];
    const uvs: number[] = [];
    const index: number[] = [];
    let travelled = 0;
    for (let i = 0; i < centre.length; i++) {
      const a = centre[Math.max(0, i - 1)]!,
        b = centre[Math.min(centre.length - 1, i + 1)]!;
      if (i > 0) travelled += centre[i]!.distanceTo(centre[i - 1]!);
      const dir = _a.subVectors(b, a).setY(0).normalize();
      const nx = -dir.z * (width / 2),
        nz = dir.x * (width / 2);
      const c = centre[i]!;
      positions.push(c.x + nx, y, c.z + nz, c.x - nx, y, c.z - nz);
      uvs.push(0, travelled / width, 1, travelled / width);
      if (i < centre.length - 1) {
        const j = i * 2;
        index.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    _q.identity();
    this.put(p, mat, g, _p.set(0, 0, 0), _q, _s.set(1, 1, 1));
    g.dispose();
  }

  /** Merge everything collected so far into meshes under each assembly. */
  finish() {
    for (const [parent, byMaterial] of this.buckets) {
      for (const [material, list] of byMaterial) {
        const merged = mergeGeometries(list, false);
        for (const g of list) g.dispose();
        if (!merged) continue;
        merged.computeBoundingSphere();
        const mesh = new THREE.Mesh(merged, material);
        mesh.castShadow = !material.transparent;
        mesh.receiveShadow = true;
        mesh.name = `${parent.name || "part"} ${material.name}`;
        parent.add(mesh);
      }
    }
    this.buckets.clear();
    for (const g of this.shared.values()) g.dispose();
    this.shared.clear();
  }

  /** A single mesh that is moved every frame (not merged). Uses a unit cylinder along y, or a unit box. */
  solo(
    parent: THREE.Object3D,
    mat: string,
    shape: "cylinder" | "box" = "cylinder",
    segments = 8,
  ) {
    const geometry =
      shape === "box"
        ? new THREE.BoxGeometry(1, 1, 1)
        : new THREE.CylinderGeometry(1, 1, 1, segments, 1);
    const mesh = new THREE.Mesh(geometry, this.mat(mat));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
}

/** Place a unit-cylinder mesh between two points with a radius. */
export function span(
  mesh: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  r: number,
) {
  const length = a.distanceTo(b);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, _a.subVectors(b, a).normalize());
  mesh.scale.set(r, Math.max(1e-3, length), r);
}

export function lengthOf(points: [number, number][]) {
  let total = 0;
  for (let i = 1; i < points.length; i++)
    total += Math.hypot(
      points[i]![0] - points[i - 1]![0],
      points[i]![1] - points[i - 1]![1],
    );
  return total;
}

export function group(
  name: string,
  parent: THREE.Object3D,
  x = 0,
  z = 0,
  rotY = 0,
) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  parent.add(g);
  return g;
}

/** Seeded pseudo-random numbers, so every visit shows the same site. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
