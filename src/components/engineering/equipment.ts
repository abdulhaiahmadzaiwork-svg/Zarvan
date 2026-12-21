// Oil field equipment for the procedural field scenes: tanks, vessels, wellheads, beam pumps,
// a land drilling rig, road tankers and a flare. Dimensions are typical, not taken from any datasheet.
import * as THREE from "three";
import { group, Kit, span, type V3 } from "./kit";

export type Updater = (time: number, delta: number) => void;

// ----- storage and process equipment -----

/** Vertical fixed-roof tank on a ring foundation, with access ladder, roof handrail and nozzles. */
export function tank(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  r: number,
  h: number,
  options: {
    band?: string;
    shell?: string;
    base?: number;
    ladderAngle?: number;
  } = {},
) {
  const shell = options.shell ?? "Industrial pale cladding";
  const y0 = options.base ?? 0.5;
  kit.cyl(p, "Concrete", x, y0 / 2, z, r + 0.55, y0, "y", 48);
  kit.cyl(p, shell, x, y0 + h / 2, z, r, h, "y", 64);
  // Plate courses: shallow rings every 2.4 m read as welded strakes.
  for (let y = y0 + 2.4; y < y0 + h - 0.3; y += 2.4)
    kit.ring(p, shell, x, y, z, r + 0.01, 0.035, "y", 96);
  if (options.band) {
    kit.cyl(p, options.band, x, y0 + 0.5, z, r + 0.02, 0.18, "y", 64);
    kit.cyl(p, options.band, x, y0 + h - 1.2, z, r + 0.02, 0.9, "y", 64);
  }
  kit.ring(p, "Galvanised steel", x, y0 + h - 0.05, z, r + 0.05, 0.07, "y", 96);
  // Shallow cone roof, vent, gauge hatch.
  const rise = Math.max(0.6, r * 0.1);
  kit.cyl(p, shell, x, y0 + h + rise / 2, z, r + 0.05, rise, "y", 64, 0.5);
  kit.cyl(p, "Dark steel", x, y0 + h + rise + 0.25, z, 0.5, 0.5);
  kit.cyl(
    p,
    "Dark steel",
    x + r * 0.45,
    y0 + h + rise * 0.55 + 0.3,
    z,
    0.25,
    0.6,
  );
  // Roof edge handrail.
  const posts = Math.max(16, Math.round(r * 3));
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * Math.PI * 2;
    const px = x + Math.cos(a) * (r - 0.15),
      pz = z + Math.sin(a) * (r - 0.15);
    kit.rod(
      p,
      "Industrial ochre",
      [px, y0 + h, pz],
      [px, y0 + h + 1.05, pz],
      0.03,
      5,
    );
  }
  kit.ring(p, "Industrial ochre", x, y0 + h + 1.05, z, r - 0.15, 0.03, "y", 96);
  kit.ring(
    p,
    "Industrial ochre",
    x,
    y0 + h + 0.55,
    z,
    r - 0.15,
    0.025,
    "y",
    96,
  );
  // Caged ladder.
  const la = options.ladderAngle ?? Math.PI;
  const lx = x + Math.cos(la) * (r + 0.35),
    lz = z + Math.sin(la) * (r + 0.35);
  const tx = -Math.sin(la),
    tz = Math.cos(la);
  for (const s of [-0.3, 0.3])
    kit.rod(
      p,
      "Galvanised steel",
      [lx + tx * s, 0.2, lz + tz * s],
      [lx + tx * s, y0 + h + 1.1, lz + tz * s],
      0.035,
      5,
    );
  for (let y = 0.5; y < y0 + h + 0.9; y += 0.4)
    kit.rod(
      p,
      "Galvanised steel",
      [lx - tx * 0.3, y, lz - tz * 0.3],
      [lx + tx * 0.3, y, lz + tz * 0.3],
      0.02,
      4,
    );
  for (let y = 2.8; y < y0 + h + 0.9; y += 1.2)
    kit.ring(
      p,
      "Galvanised steel",
      lx + Math.cos(la) * 0.35,
      y,
      lz + Math.sin(la) * 0.35,
      0.42,
      0.02,
      "y",
      16,
    );
  // Shell nozzles and manway near the base.
  const na = la + 0.9;
  kit.cyl(
    p,
    "Dark steel",
    x + Math.cos(na) * (r + 0.3),
    y0 + 0.9,
    z + Math.sin(na) * (r + 0.3),
    0.18,
    0.6,
    Math.abs(Math.cos(na)) > 0.7 ? "x" : "z",
  );
  const ma = la - 0.8;
  kit.cyl(
    p,
    "Dark steel",
    x + Math.cos(ma) * (r + 0.1),
    y0 + 1.1,
    z + Math.sin(ma) * (r + 0.1),
    0.45,
    0.25,
    Math.abs(Math.cos(ma)) > 0.7 ? "x" : "z",
  );
}

/** Horizontal pressure vessel along x or z, on saddles, with top nozzles and a relief valve. */
export function vessel(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  length: number,
  r: number,
  options: {
    axis?: "x" | "z";
    shell?: string;
    centreY?: number;
    saddles?: boolean;
  } = {},
) {
  const axis = options.axis ?? "x";
  const shell = options.shell ?? "Vessel white";
  const y = options.centreY ?? r + 1;
  const along = (d: number): [number, number] =>
    axis === "x" ? [x + d, z] : [x, z + d];
  kit.cyl(p, shell, x, y, z, r, length, axis, 36);
  for (const end of [-1, 1]) {
    const [hx, hz] = along((end * length) / 2);
    if (axis === "x") kit.ball(p, shell, hx, y, hz, r * 0.5, r, r);
    else kit.ball(p, shell, hx, y, hz, r, r, r * 0.5);
    if (options.saddles !== false) {
      const [sx, sz] = along(end * length * 0.3);
      kit.block(
        p,
        "Concrete",
        sx,
        0,
        sz,
        axis === "x" ? 0.6 : r * 1.7,
        y - r * 0.55,
        axis === "x" ? r * 1.7 : 0.6,
      );
      kit.ring(
        p,
        "Dark steel",
        sx,
        y,
        sz,
        r + 0.03,
        0.06,
        axis === "x" ? "x" : "z",
        36,
      );
    }
  }
  // Top nozzles: inlet, gas outlet, relief valve.
  for (const d of [-0.32, 0.05, 0.34]) {
    const [nx, nz] = along(d * length);
    kit.cyl(p, "Dark steel", nx, y + r + 0.2, nz, 0.16, 0.5);
    kit.cyl(p, "Dark steel", nx, y + r + 0.47, nz, 0.26, 0.06);
  }
  const [vx, vz] = along(0.2 * length);
  kit.cyl(p, "Safety red", vx, y + r + 0.65, vz, 0.12, 0.5);
  // Level gauge on the side.
  const off = r + 0.12;
  const [gx, gz] = along(-0.1 * length);
  const gxo = axis === "x" ? gx : gx + off,
    gzo = axis === "x" ? gz + off : gz;
  kit.rod(
    p,
    "Galvanised steel",
    [gxo, y - r * 0.6, gzo],
    [gxo, y + r * 0.6, gzo],
    0.05,
    5,
  );
}

/** Vertical vessel on a skirt, with a top head and a nozzle. */
export function column(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  r: number,
  h: number,
  shell = "Vessel white",
) {
  kit.cyl(p, "Concrete", x, 0.2, z, r + 0.35, 0.4, "y", 32);
  kit.cyl(p, "Dark steel", x, 0.9, z, r * 0.95, 1.0, "y", 32);
  kit.cyl(p, shell, x, 1.4 + h / 2, z, r, h, "y", 36);
  kit.ball(p, shell, x, 1.4 + h, z, r, r * 0.5, r);
  kit.cyl(p, "Dark steel", x, 1.4 + h + r * 0.5 + 0.25, z, 0.15, 0.5);
}

/** Packaged centrifugal pump and motor on a baseplate. */
export function pumpSkid(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  rotY = 0,
  colour = "Equipment green",
) {
  const g = group("Pump skid", p, x, z, rotY);
  kit.block(g, "Concrete", 0, 0, 0, 3.2, 0.3, 1.2);
  kit.block(g, "Dark steel", 0, 0.3, 0, 3, 0.15, 1);
  kit.cyl(g, colour, -0.7, 0.85, 0, 0.38, 1.2, "x", 20);
  kit.cyl(g, colour, -0.7, 0.85, 0, 0.42, 0.1, "x", 20);
  kit.cyl(g, "Dark steel", 0.35, 0.8, 0, 0.42, 0.55, "x", 20);
  kit.cyl(g, "Dark steel", 0.35, 1.35, 0, 0.14, 0.5);
  kit.cyl(g, "Dark steel", 0.85, 0.8, 0, 0.14, 0.6, "x");
  return g;
}

// ----- wells -----

/** Production wellhead and Christmas tree with wing valve and flowline take-off (flowline leaves along +x). */
export function wellhead(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  rotY = 0,
) {
  const g = group("Wellhead", p, x, z, rotY);
  kit.block(g, "Concrete", 0, 0, 0, 2.4, 0.12, 2.4);
  kit.block(g, "Dark steel", 0, 0.05, 0, 1.6, 0.08, 1.6);
  kit.cyl(g, "Dark steel", 0, 0.35, 0, 0.32, 0.6, "y", 20);
  kit.cyl(g, "Dark steel", 0, 0.7, 0, 0.42, 0.12, "y", 20);
  kit.cyl(g, "Safety red", 0, 0.95, 0, 0.24, 0.4, "y", 16);
  kit.cyl(g, "Safety red", 0, 1.3, 0, 0.26, 0.28, "y", 16);
  kit.cyl(g, "Safety red", 0, 1.62, 0, 0.24, 0.36, "y", 16);
  kit.block(g, "Safety red", 0, 1.84, 0, 0.5, 0.36, 0.5);
  kit.cyl(g, "Safety red", 0, 2.35, 0, 0.2, 0.32, "y", 16);
  kit.cyl(g, "Dark steel", 0, 2.6, 0, 0.26, 0.12, "y", 16);
  // Handwheels on the master and swab valves.
  for (const y of [0.95, 1.62, 2.35])
    kit.ring(g, "Galvanised steel", 0, y, 0.36, 0.17, 0.018, "z", 16);
  // Wing valve, choke and flowline.
  kit.cyl(g, "Safety red", 0.55, 2.02, 0, 0.13, 0.6, "x", 12);
  kit.block(g, "Safety red", 0.92, 1.88, 0, 0.26, 0.3, 0.26);
  kit.ring(g, "Galvanised steel", 0.62, 2.02, 0.22, 0.13, 0.015, "z", 14);
  kit.pipe(
    g,
    "Production pipeline",
    [
      [1.05, 2.02, 0],
      [1.5, 2.02, 0],
      [1.5, 0.45, 0],
      [3.4, 0.45, 0],
    ],
    0.08,
  );
  kit.cyl(g, "Galvanised steel", 0.18, 2.95, 0, 0.06, 0.3);
  kit.ball(g, "Galvanised steel", 0.18, 3.15, 0, 0.09, 0.09, 0.04);
  return g;
}

/** Conventional beam pumping unit over a wellhead. Returns the frame update. */
export function beamPump(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  rotY: number,
  phase: number,
): Updater {
  const g = group("Beam pumping unit", p, x, z, rotY);
  // Local frame: wellhead at the origin, unit extends along -x.
  const pivot = new THREE.Vector3(-6.8, 5.6, 0);
  const crank = new THREE.Vector3(-10.1, 2.3, 0);
  const R = 5.8;
  kit.block(g, "Concrete", -6, 0, 0, 11, 0.35, 3.2);
  kit.block(g, "Dark steel", -6.4, 0.35, 0, 9.4, 0.35, 1.4);
  // Samson post.
  for (const s of [-1, 1]) {
    kit.beam(
      g,
      "Industrial ochre",
      [-6.0, 0.7, s * 1.0],
      [pivot.x, pivot.y - 0.3, s * 0.2],
      0.22,
    );
    kit.beam(
      g,
      "Industrial ochre",
      [-8.2, 0.7, s * 1.0],
      [pivot.x, pivot.y - 0.3, s * 0.2],
      0.2,
    );
  }
  kit.block(g, "Dark steel", pivot.x, pivot.y - 0.45, 0, 0.6, 0.3, 0.8);
  // Gear reducer, motor and belt guard.
  kit.block(g, "Industrial ochre", crank.x, 0.7, 0, 1.6, crank.y - 0.4, 1.3);
  kit.cyl(g, "Dark steel", crank.x, crank.y, 0, 0.18, 2.4, "z", 12);
  kit.block(g, "Dark steel", crank.x - 2.0, 0.7, -0.2, 1.1, 0.9, 0.8);
  kit.block(g, "Industrial ochre", crank.x - 1.1, 0.7, -0.75, 2.2, 1.3, 0.2);
  // Walking beam with horsehead (rotates about the saddle bearing).
  const beam = group("Walking beam", g);
  beam.position.copy(pivot);
  kit.block(beam, "Industrial ochre", -1.0, -0.25, 0, 7.6, 0.55, 0.42);
  for (let i = 0; i <= 8; i++) {
    const a = -0.42 + (i / 8) * 0.84;
    kit.box(
      beam,
      "Industrial ochre",
      Math.cos(a) * (R - 0.25),
      Math.sin(a) * (R - 0.25),
      0,
      0.5,
      0.62,
      0.62,
      0,
    );
  }
  kit.block(beam, "Industrial ochre", R - 1.0, -0.7, 0, 1.4, 1.6, 0.5);
  kit.block(beam, "Industrial ochre", -4.7, -0.3, 0, 0.5, 0.5, 2.0);
  // Cranks with counterweights (rotate about the reducer shaft).
  const cranks = group("Cranks", g);
  cranks.position.copy(crank);
  for (const s of [-1, 1]) {
    kit.box(cranks, "Dark steel", 0.4, 0, s * 1.05, 2.2, 0.45, 0.2);
    kit.box(cranks, "Industrial ochre", -1.0, 0, s * 1.05, 1.5, 1.6, 0.3);
  }
  // Pitman arms, bridle and polished rod move every frame.
  const pitmen = [-1, 1].map(() =>
    kit.solo(g, "Industrial ochre", "cylinder", 8),
  );
  const bridle = [-1, 1].map(() => kit.solo(g, "Dark steel", "cylinder", 5));
  const rod = kit.solo(g, "Galvanised steel", "cylinder", 8);
  const carrier = kit.solo(g, "Dark steel", "box");
  const pin = new THREE.Vector3(),
    rear = new THREE.Vector3(),
    a = new THREE.Vector3(),
    b = new THREE.Vector3();
  const omega = (Math.PI * 2) / 8.5;
  const update: Updater = (time) => {
    const phi = time * omega + phase;
    const angle = Math.asin(-0.26 * Math.sin(phi));
    beam.rotation.z = angle;
    cranks.rotation.z = phi;
    pin.set(crank.x + Math.cos(phi) * 1.4, crank.y + Math.sin(phi) * 1.4, 0);
    rear.set(
      pivot.x - 4.7 * Math.cos(angle),
      pivot.y - 4.7 * Math.sin(angle),
      0,
    );
    pitmen.forEach((mesh, i) => {
      const s = i ? 1 : -1;
      span(mesh, a.copy(pin).setZ(s * 1.05), b.copy(rear).setZ(s * 0.9), 0.08);
    });
    const carrierY = 3.4 + R * angle;
    bridle.forEach((mesh, i) => {
      const s = i ? 0.12 : -0.12;
      span(
        mesh,
        a.set(pivot.x + R, pivot.y, s),
        b.set(pivot.x + R, carrierY, s),
        0.02,
      );
    });
    carrier.position.set(pivot.x + R, carrierY, 0);
    carrier.scale.set(0.25, 0.12, 0.5);
    span(
      rod,
      a.set(pivot.x + R, carrierY + 0.4, 0),
      b.set(pivot.x + R, 1.2, 0),
      0.045,
    );
  };
  // The wellhead sits under the horsehead.
  kit.block(g, "Concrete", pivot.x + R, 0, 0, 2.2, 0.12, 2.2);
  kit.cyl(g, "Dark steel", pivot.x + R, 0.4, 0, 0.3, 0.6, "y", 18);
  kit.cyl(g, "Safety red", pivot.x + R, 0.85, 0, 0.22, 0.35, "y", 16);
  kit.cyl(g, "Dark steel", pivot.x + R, 1.12, 0, 0.16, 0.2, "y", 12);
  kit.pipe(
    g,
    "Production pipeline",
    [
      [pivot.x + R, 0.85, 0],
      [pivot.x + R + 1.2, 0.85, 0],
      [pivot.x + R + 1.2, 0.45, 0],
      [pivot.x + R + 3.2, 0.45, 0],
    ],
    0.07,
  );
  update(0, 0);
  return update;
}

// ----- drilling rig -----

/**
 * Land drilling rig on its pad: substructure, mast, top drive on guide rails, drawworks, BOP stack,
 * mud system, pumps, generators, pipe racks and camp. The V-door faces +x.
 */
export function drillingRig(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  rotY = 0,
) {
  const rig = group("Drilling rig", p, x, z, rotY);
  const F = 7.6; // rig floor height
  const H = 36; // mast height above the floor
  const ochre = "Industrial ochre";

  // Pad and cellar.
  kit.block(rig, "Compacted gravel", 4, 0, -2, 92, 0.2, 66);
  kit.block(rig, "Concrete", 0, 0.18, 0, 3.2, 0.06, 3.2);

  // Substructure.
  for (const sz of [-4.5, 4.5]) {
    kit.block(rig, ochre, 0, 0.2, sz, 14, 1, 1.2);
    kit.block(rig, ochre, 0, F - 1.3, sz, 13, 0.9, 1);
    for (const sx of [-6, -2, 2, 6])
      kit.block(rig, ochre, sx, 1.2, sz, 0.5, F - 2.5, 0.5);
    for (const [ax, bx, up] of [
      [-6, -2, 1],
      [-2, 2, 0],
      [2, 6, 1],
    ] as const)
      kit.beam(
        rig,
        ochre,
        [ax, up ? 1.3 : F - 1.4, sz],
        [bx, up ? F - 1.4 : 1.3, sz],
        0.2,
      );
  }
  for (const sx of [-6, 6]) {
    kit.block(rig, ochre, sx, 1.2, 0, 0.4, 0.4, 9);
    kit.block(rig, ochre, sx, F - 1.6, 0, 0.4, 0.4, 9);
  }
  kit.block(rig, "Galvanised steel", 0, F - 0.4, 0, 13.4, 0.4, 10);
  kit.block(rig, "Galvanised steel", -2.5, F - 0.4, 7, 6, 0.4, 4);
  kit.block(rig, ochre, -2.5, 1.2, 8.7, 0.4, F - 1.6, 0.4);
  // Floor handrails (opening at the V-door).
  const rail = (a: V3, b: V3) => {
    kit.rod(
      rig,
      ochre,
      [a[0], F + 1.05, a[2]],
      [b[0], F + 1.05, b[2]],
      0.035,
      5,
    );
    kit.rod(
      rig,
      ochre,
      [a[0], F + 0.55, a[2]],
      [b[0], F + 0.55, b[2]],
      0.03,
      5,
    );
    const n = Math.max(
      1,
      Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.6),
    );
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = a[0] + (b[0] - a[0]) * t,
        pz = a[2] + (b[2] - a[2]) * t;
      kit.rod(rig, ochre, [px, F, pz], [px, F + 1.05, pz], 0.03, 5);
    }
  };
  rail([-6.7, 0, -5], [6.7, 0, -5]);
  rail([6.7, 0, -5], [6.7, 0, -1.2]);
  rail([6.7, 0, 1.2], [6.7, 0, 5]);
  rail([-6.7, 0, -5], [-6.7, 0, 5]);

  // BOP stack and wellhead under the floor.
  kit.cyl(rig, "Dark steel", 0, 0.7, 0, 0.45, 1.0, "y", 20);
  kit.cyl(rig, "Dark steel", 0, 1.5, 0, 0.35, 0.6, "y", 16);
  for (const y of [2.3, 3.3]) {
    kit.block(rig, "Safety red", 0, y - 0.45, 0, 1.2, 0.9, 1.1);
    for (const s of [-1, 1])
      kit.cyl(rig, "Safety red", s * 1.15, y, 0, 0.42, 1.1, "x", 16);
  }
  kit.cyl(rig, "Safety red", 0, 4.6, 0, 0.95, 1.5, "y", 28);
  kit.ball(rig, "Safety red", 0, 5.35, 0, 0.95, 0.45, 0.95);
  kit.cyl(rig, "Dark steel", 0, 6.4, 0, 0.32, 1.6, "y", 16);
  // Choke line to the choke manifold.
  kit.pipe(
    rig,
    "Dark steel",
    [
      [0, 2.3, 0.6],
      [0, 2.3, 3],
      [6, 1.2, 9],
      [9, 1.2, 9],
    ],
    0.08,
  );
  kit.block(rig, "Safety red", 10.5, 0, 9, 3, 1.4, 2);
  for (const sx of [9.4, 10.5, 11.6])
    kit.cyl(rig, "Dark steel", sx, 1.6, 9, 0.12, 0.6);

  // Mast: four tapering legs with girts and lacing; the V-door face (+x) is left open.
  const leg = (sx: number, sz: number, t: number): V3 => {
    const half = 2.4 - 1.6 * t;
    return [sx * half, F + H * t, sz * half];
  };
  for (const [sx, sz] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ] as const)
    kit.beam(rig, ochre, leg(sx, sz, 0), leg(sx, sz, 1), 0.32);
  const levels = 12;
  for (let i = 0; i <= levels; i++) {
    const t = i / levels,
      t2 = (i + 1) / levels;
    kit.beam(rig, ochre, leg(-1, -1, t), leg(-1, 1, t), 0.16);
    kit.beam(rig, ochre, leg(-1, -1, t), leg(1, -1, t), 0.16);
    kit.beam(rig, ochre, leg(-1, 1, t), leg(1, 1, t), 0.16);
    if (i % 4 === 0 || i === levels)
      kit.beam(rig, ochre, leg(1, -1, t), leg(1, 1, t), 0.16);
    if (i < levels) {
      const flip = i % 2 === 0;
      kit.beam(
        rig,
        ochre,
        leg(-1, flip ? -1 : 1, t),
        leg(-1, flip ? 1 : -1, t2),
        0.1,
      );
      kit.beam(
        rig,
        ochre,
        leg(flip ? -1 : 1, -1, t),
        leg(flip ? 1 : -1, -1, t2),
        0.1,
      );
      kit.beam(
        rig,
        ochre,
        leg(flip ? -1 : 1, 1, t),
        leg(flip ? 1 : -1, 1, t2),
        0.1,
      );
    }
  }
  // Racking board (monkey board) with fingers, on the V-door side.
  const mb = 25;
  const mbHalf = 2.4 - 1.6 * (mb / H);
  kit.block(
    rig,
    "Galvanised steel",
    mbHalf + 1.2,
    F + mb - 0.1,
    0,
    2.6,
    0.15,
    3.2,
  );
  for (let i = -5; i <= 5; i++)
    if (Math.abs(i) > 1)
      kit.box(
        rig,
        "Galvanised steel",
        mbHalf + 1.2,
        F + mb + 0.1,
        i * 0.28,
        2.4,
        0.08,
        0.06,
      );
  rail([mbHalf + 2.5, F + mb - F, -1.6], [mbHalf + 2.5, F + mb - F, 1.6]);
  // Crown block, sheaves, gin pole and obstruction light.
  const top = F + H;
  kit.block(rig, ochre, 0, top, 0, 2.6, 0.5, 2.6);
  for (let i = -2; i <= 2; i++)
    kit.cyl(rig, "Dark steel", i * 0.32, top + 0.9, 0, 0.75, 0.16, "x", 24);
  kit.block(rig, "Dark steel", 0, top + 0.5, 0, 2.0, 0.3, 0.6);
  for (const sz of [-1, 1])
    kit.beam(rig, ochre, [-1.1, top + 0.5, sz * 1.1], [0, top + 3.0, 0], 0.12);
  kit.beam(rig, ochre, [-1.2, top + 3, 0], [1.2, top + 3, 0], 0.14);
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 8),
    new THREE.MeshStandardMaterial({
      name: "Obstruction light",
      color: "#5a0d08",
      emissive: "#ff2a14",
      emissiveIntensity: 0,
    }),
  );
  beacon.material.userData["upgraded"] = true;
  beacon.position.set(0, top + 3.3, 0);
  rig.add(beacon);
  // Guide rails for the top drive on the back legs.
  for (const sz of [-0.55, 0.55])
    kit.block(rig, "Dark steel", -0.75, F, sz, 0.18, H - 4, 0.18);
  // Guy lines from the crown and racking board.
  for (const sz of [-1, 1]) {
    kit.rod(
      rig,
      "Galvanised steel",
      [-0.8, top - 0.2, sz * 0.8],
      [-30, 0.3, sz * 24],
      0.03,
      4,
    );
    kit.rod(
      rig,
      "Galvanised steel",
      [mbHalf, F + mb, sz * mbHalf],
      [30, 0.3, sz * 26],
      0.03,
      4,
    );
    kit.block(rig, "Concrete", -30, 0, sz * 24, 1.2, 0.5, 1.2);
    kit.block(rig, "Concrete", 30, 0, sz * 26, 1.2, 0.5, 1.2);
  }

  // Floor equipment: rotary table, drawworks, driller's cabin, standpipe.
  kit.cyl(rig, "Dark steel", 0, F + 0.2, 0, 1.1, 0.4, "y", 28);
  kit.cyl(rig, "Galvanised steel", 0, F + 0.42, 0, 0.6, 0.06, "y", 20);
  kit.block(rig, "Safety red", -4.6, F, 0, 2.8, 0.6, 4.6);
  for (const sz of [-2.1, 2.1])
    kit.block(rig, "Safety red", -4.6, F + 0.6, sz, 2.8, 2.4, 0.4);
  kit.block(rig, "Safety red", -5.6, F + 0.6, 0, 0.8, 2.0, 3.8);
  kit.block(rig, "Dark steel", -7.2, F, 0, 2.4, 1.6, 2.6);
  const drum = new THREE.Group();
  drum.name = "Drawworks drum";
  drum.position.set(-4.4, F + 1.9, 0);
  rig.add(drum);
  kit.cyl(drum, "Dark steel", 0, 0, 0, 0.75, 3.6, "z", 28);
  for (const sz of [-1.85, 1.85])
    kit.cyl(drum, "Galvanised steel", 0, 0, sz, 1.05, 0.12, "z", 28);
  for (let i = 0; i < 6; i++)
    kit.box(
      drum,
      "Galvanised steel",
      Math.cos(i) * 0.76,
      Math.sin(i) * 0.76,
      0,
      0.06,
      0.06,
      3.5,
      0,
    );
  const cabin = group("Driller's cabin", rig, -2.6, 7);
  kit.block(cabin, "Industrial pale cladding", 0, F, 0, 4.6, 2.8, 3);
  kit.block(cabin, "Roof sheeting", 0, F + 2.8, 0, 4.9, 0.15, 3.3);
  kit.block(cabin, "Cab glass", 0.6, F + 1.2, -1.52, 2.8, 1.1, 0.05);
  kit.block(cabin, "Cab glass", 2.32, F + 1.2, 0, 0.05, 1.1, 2.2);
  kit.pipe(
    rig,
    "Dark steel",
    [
      [-24, 1.0, -9],
      [-6, 1.0, -9],
      [-6, 1.0, 3.0],
      [-2.9, 1.0, 3.0],
      [-2.9, F + 15, 3.0],
      [-2.3, F + 15.8, 2.6],
    ],
    0.11,
  );
  // Stairs from the ground to the floor.
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    kit.block(
      rig,
      "Galvanised steel",
      -15 + t * 7.8,
      t * (F - 0.4),
      6.3,
      0.45,
      0.06,
      1.1,
    );
  }
  for (const sz of [5.7, 6.9])
    kit.beam(rig, ochre, [-15.2, 0, sz], [-7, F, sz], 0.12);
  for (const sz of [5.7, 6.9])
    kit.rod(rig, ochre, [-15.2, 1.0, sz], [-7, F + 1.0, sz], 0.03, 5);

  // V-door ramp, catwalk and pipe racks with drill pipe.
  const rampLength = Math.hypot(14, F - 1.4);
  const ramp = new THREE.Group();
  ramp.position.set(13.6, (F + 1.4) / 2 - 0.1, 0);
  ramp.rotation.z = -Math.atan2(F - 1.4, 14);
  rig.add(ramp);
  kit.box(ramp, "Galvanised steel", 0, 0, 0, rampLength, 0.3, 1.6, 0);
  for (const sz of [-0.85, 0.85])
    kit.box(ramp, ochre, 0, 0.25, sz, rampLength, 0.25, 0.12, 0);
  kit.block(rig, "Galvanised steel", 27.5, 0, 0, 13, 1.3, 2.2);
  kit.block(rig, ochre, 27.5, 1.3, 1.1, 13, 0.12, 0.1);
  kit.block(rig, ochre, 27.5, 1.3, -1.1, 13, 0.12, 0.1);
  for (const sz of [-1, 1]) {
    for (const px of [23, 27.5, 32])
      kit.block(rig, "Dark steel", px, 0, sz * 4.2, 0.35, 1.0, 4);
    for (let layer = 0; layer < 3; layer++)
      for (let i = 0; i < 12; i++)
        kit.cyl(
          rig,
          i % 5 === 0 && layer === 2 ? "Safety red" : "Dark steel",
          27.5 + (layer % 2) * 0.3,
          1.1 + layer * 0.15,
          sz * (2.6 + i * 0.27),
          0.066,
          9.6,
          "x",
          8,
        );
  }

  // Mud system: shale shakers, tanks with agitators, desander, degasser.
  for (const [i, tx] of [-6, 7, 20].entries()) {
    const tankG = group(i === 0 ? "Shale shakers" : "Mud tank", rig, tx, -14);
    kit.block(tankG, "Equipment green", 0, 0.2, 0, 12.4, 2.6, 2.9);
    kit.block(tankG, "Dark steel", 0, 0, 0, 12.6, 0.2, 3.1);
    kit.block(tankG, "Galvanised steel", 0, 2.8, 0, 12.4, 0.06, 2.9);
    for (const sz of [-1.45, 1.45]) {
      kit.rod(tankG, ochre, [-6.2, 3.9, sz], [6.2, 3.9, sz], 0.035, 5);
      for (let k = -6; k <= 6; k += 2)
        kit.rod(tankG, ochre, [k, 2.85, sz], [k, 3.9, sz], 0.03, 5);
    }
    for (let k = -4.5; k <= 4.5; k += 3) {
      kit.cyl(tankG, "Dark steel", k, 3.25, 0.4, 0.28, 0.7);
      kit.block(tankG, "Equipment green", k, 2.85, 0.4, 0.8, 0.2, 0.8);
    }
    if (i === 1) {
      for (let k = 0; k < 4; k++)
        kit.cyl(
          tankG,
          "Dark steel",
          -3 + k * 0.45,
          3.6,
          -0.8,
          0.18,
          1.1,
          "y",
          10,
          0.06,
        );
      kit.cyl(tankG, "Vessel white", 3, 3.9, -0.7, 0.5, 2.0);
    }
  }
  const shakers = new THREE.Group();
  shakers.name = "Shaker baskets";
  shakers.position.set(-9.5, 2.85, -14);
  rig.add(shakers);
  for (const sz of [-0.75, 0.75]) {
    kit.block(shakers, "Equipment green", 0, 0.2, sz, 2.8, 0.9, 1.3);
    kit.block(shakers, "Galvanised steel", 0.2, 1.1, sz, 2.6, 0.08, 1.2);
    kit.block(shakers, "Dark steel", -1.3, 1.1, sz, 0.4, 0.7, 1.3);
  }
  kit.pipe(
    rig,
    "Dark steel",
    [
      [0, F - 1.0, -0.4],
      [0, F - 1.0, -6],
      [-8, 5.0, -12.6],
      [-10.6, 4.6, -12.6],
    ],
    0.2,
  );
  // Cuttings pit with lined berm.
  kit.block(rig, "Drilling mud", 8, 0.05, -26, 18, 0.2, 8);
  for (const [bx, bz, w, d] of [
    [8, -21.6, 19.6, 0.9],
    [8, -30.4, 19.6, 0.9],
    [-1.4, -26, 0.9, 9.6],
    [17.4, -26, 0.9, 9.6],
  ] as const)
    kit.block(rig, "Compacted gravel", bx, 0, bz, w, 0.8, d);

  // Mud pumps with flywheels.
  const flywheels: THREE.Group[] = [];
  for (const [k, pz] of [-6, -10].entries()) {
    const pump = group(k === 0 ? "Mud pumps" : "Mud pump", rig, -21, pz);
    kit.block(pump, "Dark steel", 0, 0, 0, 8, 0.35, 2.8);
    kit.block(pump, "Safety red", 1.6, 0.35, 0, 2.0, 1.5, 2.2);
    kit.block(pump, "Safety red", -0.6, 0.35, 0, 2.6, 2.0, 2.4);
    kit.block(pump, "Dark steel", -3.0, 0.35, 0, 1.8, 1.6, 1.6);
    kit.ball(pump, "Dark steel", 2.0, 2.2, 0, 0.42);
    kit.pipe(
      pump,
      "Dark steel",
      [
        [2.6, 1.0, 0],
        [3.4, 1.0, 0],
        [3.4, 1.0, 3.0],
      ],
      0.1,
    );
    const fly = new THREE.Group();
    fly.position.set(-1.6, 1.6, 1.4);
    pump.add(fly);
    kit.cyl(fly, "Dark steel", 0, 0, 0, 1.0, 0.25, "z", 28);
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      kit.rod(
        fly,
        "Galvanised steel",
        [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.15],
        [-Math.cos(a) * 0.95, -Math.sin(a) * 0.95, 0.15],
        0.06,
        6,
      );
    }
    flywheels.push(fly);
  }
  // Generator sets with exhaust stacks, fuel and water tanks.
  for (const [k, gz] of [4, 8, 12].entries()) {
    const gen = group(
      k === 0 ? "Generator sets" : "Generator set",
      rig,
      -32,
      gz,
    );
    kit.block(gen, "Industrial pale cladding", 0, 0.2, 0, 12, 2.9, 2.5);
    kit.block(gen, "Dark steel", 5.7, 0.4, 0, 0.6, 2.4, 2.3);
    kit.block(gen, "Roof sheeting", 0, 3.1, 0, 12.2, 0.1, 2.6);
    kit.cyl(gen, "Dark steel", 3.4, 3.8, 0, 0.22, 1.5);
    kit.cyl(gen, "Dark steel", 3.4, 3.4, 0, 0.42, 0.9, "x");
    for (let d = -4; d <= 2; d += 2)
      kit.block(gen, "Dark steel", d, 1.0, 1.26, 1.2, 1.4, 0.05);
  }
  for (const [name, fx, shell] of [
    ["Diesel tank", -32, "Industrial pale cladding"],
    ["Water tank", -18, "Equipment green"],
  ] as const) {
    const t = group(name, rig, fx, 20);
    kit.block(t, "Dark steel", 0, 0, 0, 10.6, 0.4, 2.6);
    kit.cyl(t, shell, 0, 1.75, 0, 1.4, 9.4, "x", 28);
    for (const s of [-1, 1])
      kit.ball(t, shell, s * 4.7, 1.75, 0, 0.5, 1.4, 1.4);
  }
  // Accumulator unit.
  kit.block(rig, "Safety red", -12, 0, 9, 4, 1.8, 1.8);
  for (let i = 0; i < 6; i++)
    kit.cyl(rig, "Dark steel", -13.6 + i * 0.64, 2.3, 9, 0.24, 1.0);
  // Crew cabins.
  for (let i = 0; i < 4; i++) {
    const c = group(
      "Crew cabin",
      rig,
      30 + (i % 2) * 12,
      16 + Math.floor(i / 2) * 6,
    );
    kit.block(c, "Industrial pale cladding", 0, 0.3, 0, 10, 2.8, 3);
    kit.block(c, "Roof sheeting", 0, 3.1, 0, 10.2, 0.12, 3.2);
    kit.block(c, "Dark steel", -3, 0.3, 1.52, 0.9, 2.1, 0.05);
    for (const wx of [0, 3])
      kit.block(c, "Cab glass", wx, 1.4, 1.52, 1.2, 0.9, 0.04);
    kit.block(c, "Galvanised steel", 1.5, 3.2, 0, 1, 0.6, 0.8);
    kit.block(c, "Dark steel", 0, 0, 0, 10, 0.3, 2.6);
  }

  // Moving parts: travelling block and top drive, drill pipe, drill lines and the rotary hose.
  const td = new THREE.Group();
  td.name = "Top drive";
  rig.add(td);
  kit.block(td, "Safety red", 0, 0.4, 0, 1.3, 2.2, 1.2);
  kit.block(td, "Safety red", 0, 2.6, 0, 1.0, 1.0, 1.0);
  kit.block(td, "Dark steel", -0.45, 0.4, 0, 0.6, 2.4, 1.5);
  kit.cyl(td, "Dark steel", 0, 0.15, 0, 0.18, 0.5);
  kit.cyl(td, "Dark steel", 0.3, 3.3, 0.3, 0.14, 0.6);
  for (const sz of [-0.45, 0.45])
    kit.rod(
      td,
      "Galvanised steel",
      [0.15, 0.6, sz],
      [0.15, -1.6, sz * 0.7],
      0.05,
      5,
    );
  kit.block(td, "Dark steel", 0.15, -1.85, 0, 0.6, 0.3, 0.7);
  kit.block(td, ochre, 0, 3.7, 0, 1.4, 0.6, 1.1);
  kit.block(td, ochre, 0, 4.3, 0, 1.2, 2.0, 0.9);
  for (let i = -1; i <= 1; i++)
    kit.cyl(td, "Dark steel", i * 0.32, 5.4, 0, 0.6, 0.14, "x", 20);
  const pipe = new THREE.Group();
  pipe.name = "Drill string";
  rig.add(pipe);
  kit.cyl(pipe, "Dark steel", 0, 0.5, 0, 0.09, 1, "y", 12);
  kit.box(pipe, "Galvanised steel", 0.085, 0.5, 0, 0.03, 1, 0.05, 0);
  const lines = [-0.48, -0.16, 0.16, 0.48].map(() =>
    kit.solo(rig, "Dark steel", "cylinder", 4),
  );
  const hose = Array.from({ length: 9 }, () =>
    kit.solo(rig, "Black rubber and casing", "cylinder", 8),
  );
  const gooseneck = new THREE.Vector3(-2.3, F + 15.8, 2.6);
  const fastLine = kit.solo(rig, "Dark steel", "cylinder", 4);

  const low = F + 3.2,
    high = F + H - 9;
  const period = 34;
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    prev = new THREE.Vector3(),
    point = new THREE.Vector3();
  let lastY = high,
    spin = 0;
  const update: Updater = (time, delta) => {
    // Drill down one stand, make a connection, hoist back up, pick up the next stand.
    const t = time % period;
    let y: number,
      rotating = false;
    if (t < 22) {
      y = high + (low - high) * (t / 22);
      rotating = true;
    } else if (t < 24) y = low;
    else if (t < 30) {
      const k = (t - 24) / 6;
      y = low + (high - low) * (k * k * (3 - 2 * k));
    } else y = high;
    td.position.set(0, y, 0);
    if (rotating) spin += delta * 7.5;
    pipe.position.set(0, F + 0.4, 0);
    pipe.scale.set(1, Math.max(0.1, y - 1.9 - (F + 0.4)), 1);
    pipe.rotation.y = spin;
    const blockTop = y + 5.4;
    lines.forEach((mesh, i) => {
      const lx = [-0.48, -0.16, 0.16, 0.48][i]!;
      span(
        mesh,
        a.set(lx, top + 0.2, 0.1 * (i % 2 ? 1 : -1)),
        b.set(lx, blockTop, 0),
        0.025,
      );
    });
    span(fastLine, a.set(-0.64, top + 0.5, 0), b.set(-4.4, F + 2.6, 0.9), 0.03);
    drum.rotation.z += ((y - lastY) / 0.75) * 2;
    lastY = y;
    // Rotary hose hangs in a catenary between the standpipe gooseneck and the top drive.
    const end = b.set(0.3, y + 3.6, 0.3);
    const sag = 2.5 + gooseneck.distanceTo(end) * 0.12;
    prev.copy(gooseneck);
    hose.forEach((mesh, i) => {
      const s = (i + 1) / hose.length;
      point.lerpVectors(gooseneck, end, s);
      point.y -= sag * 4 * s * (1 - s);
      span(mesh, prev, point, 0.08);
      prev.copy(point);
    });
    shakers.position.y = 2.85 + Math.sin(time * 70) * 0.015;
    for (const fly of flywheels) fly.rotation.z -= delta * 6;
    const blink = time % 1.6 < 0.5;
    (beacon.material as THREE.MeshStandardMaterial).emissiveIntensity = blink
      ? 6
      : 0.1;
  };
  update(0, 0);
  return update;
}

// ----- vehicles -----

/** Road tanker (tractor and semi-trailer), facing +x, with turning wheels. */
export function roadTanker(kit: Kit, p: THREE.Object3D, name = "Road tanker") {
  const g = new THREE.Group();
  g.name = name;
  p.add(g);
  kit.block(g, "Dark steel", -1.2, 0.75, 0, 15.6, 0.3, 1.0);
  // Tractor unit.
  kit.block(g, "Industrial pale cladding", 6.0, 1.1, 0, 2.2, 2.2, 2.45);
  kit.block(g, "Industrial pale cladding", 6.3, 3.3, 0, 1.6, 0.5, 2.35);
  kit.block(g, "Cab glass", 7.12, 2.2, 0, 0.05, 1.0, 2.2);
  for (const s of [-1, 1])
    kit.block(g, "Cab glass", 6.3, 2.3, s * 1.235, 1.3, 0.8, 0.04);
  kit.block(g, "Dark steel", 7.15, 0.9, 0, 0.12, 0.6, 2.3);
  kit.cyl(g, "Galvanised steel", 4.7, 2.6, 1.0, 0.09, 2.4);
  kit.block(g, "Dark steel", 4.3, 1.0, 0, 1.4, 0.3, 2.3);
  // Tank barrel with walkway and hatches.
  kit.cyl(g, "Galvanised steel", -2.4, 2.45, 0, 1.2, 9.6, "x", 32);
  for (const s of [-1, 1])
    kit.ball(g, "Galvanised steel", -2.4 + s * 4.8, 2.45, 0, 0.35, 1.2, 1.2);
  for (const d of [-5.5, -2.4, 0.7])
    kit.cyl(g, "Dark steel", d, 3.7, 0, 0.32, 0.18);
  kit.block(g, "Dark steel", -2.4, 3.62, 0, 9, 0.06, 0.6);
  for (const d of [-6, -2.4, 1.2])
    kit.ring(g, "Dark steel", d, 2.45, 0, 1.22, 0.05, "x", 32);
  kit.block(g, "Dark steel", -6.2, 0.9, 0, 0.5, 0.8, 2.4);
  const axles: THREE.Group[] = [];
  for (const ax of [5.9, 2.1, 0.8, -5.0, -6.3, -7.6]) {
    const axle = new THREE.Group();
    axle.position.set(ax, 0.52, 0);
    g.add(axle);
    for (const s of [-1, 1]) {
      kit.cyl(
        axle,
        "Black rubber and casing",
        0,
        0,
        s * 0.95,
        0.52,
        0.5,
        "z",
        18,
      );
      kit.cyl(axle, "Galvanised steel", 0, 0, s * 1.21, 0.28, 0.04, "z", 10);
      kit.box(axle, "Dark steel", 0, 0.18, s * 1.23, 0.1, 0.12, 0.02, 0);
    }
    axles.push(axle);
  }
  return { group: g, axles };
}

/** Moves a vehicle round a closed delivery route with a stop, then starts again from the route's beginning. */
export function routeDriver(
  vehicle: { group: THREE.Group; axles: THREE.Group[] },
  points: [number, number][],
  stop: [number, number],
  options: { speed?: number; dwell?: number; offset?: number } = {},
): Updater {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    "centripetal",
  );
  const total = curve.getLength();
  const samples = Math.ceil(total);
  let stopAt = 0,
    best = Infinity;
  const tmp = new THREE.Vector3();
  for (let i = 0; i <= samples; i++) {
    curve.getPointAt(i / samples, tmp);
    const d = Math.hypot(tmp.x - stop[0], tmp.z - stop[1]);
    if (d < best) {
      best = d;
      stopAt = (i / samples) * total;
    }
  }
  const speed = options.speed ?? 6;
  const dwell = options.dwell ?? 12;
  const cycle = total / speed + dwell + 8;
  const tangent = new THREE.Vector3();
  let travelled = 0;
  const update: Updater = (time) => {
    const t = (time + (options.offset ?? 0)) % cycle;
    // Constant cruise with gentle approach and departure around the stop.
    const tStop = stopAt / speed + 2;
    let s: number;
    if (t < tStop - 4) s = speed * t;
    else if (t < tStop) {
      const k = (t - (tStop - 4)) / 4;
      s = speed * (tStop - 4) + speed * 4 * (k - (k * k) / 2) * 0.99;
      s = Math.min(s, stopAt);
    } else if (t < tStop + dwell) s = stopAt;
    else {
      const k = Math.min(1, (t - tStop - dwell) / 4);
      s =
        stopAt +
        (speed * 4 * (k * k)) / 2 +
        Math.max(0, t - tStop - dwell - 4) * speed;
    }
    s = Math.min(total, s);
    const u = s / total;
    curve.getPointAt(u, vehicle.group.position);
    curve.getTangentAt(u, tangent);
    vehicle.group.rotation.y = Math.atan2(-tangent.z, tangent.x);
    vehicle.group.visible = s < total - 0.5;
    const ds = s - travelled;
    travelled = s;
    for (const axle of vehicle.axles) axle.rotation.z -= ds / 0.52;
  };
  update(0, 0);
  return update;
}

// ----- flare -----

/** Flare flame: a wind-bent, flickering envelope that the bloom pass turns into a soft glow. */
export function flareFlame(x: number, y: number, z: number, size = 1) {
  const material = new THREE.ShaderMaterial({
    name: "Flare flame",
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms: { uTime: { value: 0 }, uK: { value: 1 } },
    vertexShader: /* glsl */ `
      uniform float uTime; varying float vH; varying float vF;
      void main(){
        vec3 p=position; float h=clamp(p.y*.5+.5,0.,1.);
        p.xz*=mix(1.,.12,h*h);
        p.y=(p.y+1.)*.5;
        float sway=h*h;
        p.x+=sin(uTime*6.+h*6.)*.12*sway+.35*sway;
        p.z+=cos(uTime*4.7+h*5.)*.1*sway;
        p*=1.+.06*sin(uTime*11.+h*3.);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        vec3 n=normalize(normalMatrix*normal);
        vF=abs(dot(n,normalize(-mv.xyz))); vH=h;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uK; varying float vH; varying float vF;
      void main(){
        float flick=.82+.18*sin(uTime*23.+vH*9.);
        vec3 core=vec3(1.,.8,.45), edge=vec3(.95,.32,.04);
        vec3 c=mix(edge,core,pow(vF,1.6)*(1.-vH*.8));
        float a=clamp(pow(vF,.9)*1.3,0.,1.)*(1.-smoothstep(.45,1.,vH))*flick;
        gl_FragColor=vec4(c*2.6,a*uK);
      }`,
  });
  const geometry = new THREE.SphereGeometry(1, 24, 16);
  const flame = new THREE.Group();
  flame.name = "Flare flame";
  for (const [s, k] of [
    [1, 1],
    [1.35, 0.5],
  ] as const) {
    const m = k === 1 ? material : material.clone();
    m.uniforms["uK"] = { value: k };
    const mesh = new THREE.Mesh(geometry, m);
    mesh.scale.set(0.9 * s * size, 5.5 * s * size, 0.9 * s * size);
    mesh.castShadow = false;
    mesh.renderOrder = 3;
    flame.add(mesh);
  }
  flame.position.set(x, y, z);
  const update: Updater = (time) => {
    for (const child of flame.children) {
      const m = (child as THREE.Mesh).material as THREE.ShaderMaterial;
      m.uniforms["uTime"]!.value = time;
    }
  };
  return { flame, update };
}

// ----- buildings, fences, trees -----

export function building(
  kit: Kit,
  p: THREE.Object3D,
  name: string,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  options: { roof?: string; rotY?: number; door?: "front" | "roller" } = {},
) {
  const g = group(name, p, x, z, options.rotY ?? 0);
  kit.block(g, "Concrete", 0, 0, 0, w + 0.6, 0.25, d + 0.6);
  kit.block(g, "Building render", 0, 0.25, 0, w, h, d);
  kit.block(
    g,
    options.roof ?? "Roof sheeting",
    0,
    h + 0.25,
    0,
    w + 0.5,
    0.25,
    d + 0.5,
  );
  kit.block(g, "Building render", 0, h + 0.5, 0, w, 0.4, d);
  const windows = Math.max(1, Math.floor(w / 4));
  for (let i = 0; i < windows; i++) {
    const wx = -w / 2 + (i + 0.5) * (w / windows);
    if (Math.abs(wx + w * 0.32) < 1.2) continue;
    kit.block(g, "Cab glass", wx, 1.2, d / 2 + 0.02, 1.4, 1.2, 0.05);
    kit.block(g, "Dark steel", wx, 1.1, d / 2 + 0.06, 1.6, 0.1, 0.12);
  }
  if (options.door === "roller")
    kit.block(
      g,
      "Galvanised steel",
      0,
      0.25,
      d / 2 + 0.03,
      Math.min(4, w * 0.4),
      Math.min(4, h - 0.6),
      0.06,
    );
  else kit.block(g, "Dark steel", -w * 0.32, 0.25, d / 2 + 0.03, 1, 2.2, 0.06);
  if (w > 6)
    kit.block(g, "Galvanised steel", w * 0.25, h + 0.75, 0, 1.2, 0.7, 1);
  return g;
}

/** Chain-link style fence: posts and wire lines. */
export function fence(
  kit: Kit,
  p: THREE.Object3D,
  points: [number, number][],
  height = 2.2,
) {
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1]!,
      [bx, bz] = points[i]!;
    const length = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.ceil(length / 3.5));
    for (let k = 0; k <= n; k++) {
      const x = ax + ((bx - ax) * k) / n,
        z = az + ((bz - az) * k) / n;
      kit.rod(p, "Galvanised steel", [x, 0, z], [x, height, z], 0.04, 5);
    }
    for (const y of [0.15, height * 0.5, height - 0.05])
      kit.rod(p, "Galvanised steel", [ax, y, az], [bx, y, bz], 0.018, 4);
  }
}

/** Boundary wall in blockwork with a coping. */
export function wall(
  kit: Kit,
  p: THREE.Object3D,
  points: [number, number][],
  height = 1.25,
  width = 0.38,
) {
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1]!,
      [bx, bz] = points[i]!;
    const length = Math.hypot(bx - ax, bz - az);
    const rot = -Math.atan2(bz - az, bx - ax);
    kit.block(
      p,
      "Blockwork",
      (ax + bx) / 2,
      0,
      (az + bz) / 2,
      length + width,
      height,
      width,
      rot,
    );
    kit.block(
      p,
      "Concrete",
      (ax + bx) / 2,
      height,
      (az + bz) / 2,
      length + width,
      0.08,
      width + 0.08,
      rot,
    );
  }
}

export function tree(
  kit: Kit,
  p: THREE.Object3D,
  x: number,
  z: number,
  scale: number,
  random: () => number,
) {
  const h = 2.6 * scale;
  kit.cyl(p, "Bark", x, h / 2, z, 0.14 * scale, h, "y", 6);
  for (let i = 0; i < 4; i++)
    kit.ball(
      p,
      "Foliage",
      x + (random() - 0.5) * scale,
      h - 0.2 + i * 0.5 * scale + (random() - 0.5) * 0.4 * scale,
      z + (random() - 0.5) * scale,
      (0.7 + random() * 0.4) * scale * (1 - i * 0.12),
      (1 + random() * 0.4) * scale,
      (0.7 + random() * 0.3) * scale * (1 - i * 0.12),
    );
}
