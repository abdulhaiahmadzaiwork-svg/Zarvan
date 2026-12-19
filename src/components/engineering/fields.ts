// Field scenes for the engineering explorer, built procedurally in metres.
// The two plant layouts follow real facility arrangements, with names, survey coordinates and
// identifying references removed. Well spacing is compressed; flowline and track routes,
// equipment detail and vehicle movements are illustrative.
import * as THREE from "three";
import { group, Kit, seeded } from "./kit";
import {
  beamPump,
  building,
  column,
  drillingRig,
  fence,
  flareFlame,
  pumpSkid,
  roadTanker,
  routeDriver,
  tank,
  tree,
  vessel,
  wall,
  wellhead,
  type Updater,
} from "./equipment";

export interface FieldScene {
  root: THREE.Group;
  /** Invisible or faded ground used for scattering stones and shrubs. */
  ground: THREE.Mesh;
  update: Updater;
}

export type FieldId = "oilfield" | "processing";

export function buildField(id: FieldId): FieldScene {
  return id === "oilfield" ? buildOilfield() : buildProcessing();
}

/** Desert ground that fades into the photographed landscape at its edge. */
function earth(radius: number, cx = 0, cz = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 40, 128, 128, 128);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.55, "#fff");
  gradient.addColorStop(1, "#000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const alpha = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshStandardMaterial({
    name: "Site earth",
    color: "#ffffff",
    roughness: 0.97,
    alphaMap: alpha,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 96), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(cx, 0.005, cz);
  mesh.receiveShadow = true;
  mesh.renderOrder = -0.5;
  mesh.name = "Site earth";
  return mesh;
}

// ---------------------------------------------------------------------------------------------
// Scene 1: oil field with wells, a drilling rig and the central processing facility.
// ---------------------------------------------------------------------------------------------

/** Site plan units to metres (plan origin moved to the middle of the facility). */
const P = (px: number, py: number): [number, number] => [
  (px - 350) * 0.3,
  (py - 990) * 0.3,
];
const PL = (points: [number, number][]) => points.map(([x, y]) => P(x, y));

/** Well locations in scene metres around the facility (pattern kept, spacing compressed, no survey values). */
const WELLS: [number, number][] = [
  [75, -308],
  [139, -352],
  [3, -251],
  [-214, -153],
  [-44, -135],
  [-122, -237],
  [-97, -177],
  [16, -343],
  [142, -289],
  [59, -319],
  [51, -339],
  [84, -324],
  [54, -298],
  [94, -366],
  [72, -368],
  [90, -389],
  [112, -382],
  [26, -296],
];
const RIG_LOCATION: [number, number] = [-62, -220];

function buildOilfield(): FieldScene {
  const kit = new Kit();
  const root = new THREE.Group();
  root.name = "Oil field";
  const updates: Updater[] = [];
  const random = seeded(192);
  const site = group("Central processing facility", root);

  // Roads and hardstanding.
  const roads: [[number, number][], number][] = [
    [
      [
        [700, 635],
        [642, 687],
        [594, 762],
        [589, 811],
        [614, 904],
        [622, 1000],
        [607, 1091],
        [626, 1155],
        [694, 1201],
        [760, 1240],
      ],
      12,
    ],
    [
      [
        [571, 777],
        [556, 887],
        [535, 1003],
        [514, 1113],
        [500, 1170],
        [524, 1224],
        [526, 1295],
        [573, 1390],
        [620, 1520],
      ],
      9,
    ],
    [
      [
        [529, 1176],
        [465, 1168],
        [361, 1169],
        [334, 1103],
        [345, 1030],
        [350, 919],
        [357, 819],
        [359, 742],
      ],
      8,
    ],
    [
      [
        [331, 1103],
        [251, 1066],
        [187, 1016],
        [145, 961],
        [136, 920],
        [144, 809],
        [159, 685],
      ],
      5.5,
    ],
  ];
  for (const [points, width] of roads)
    kit.ribbon(site, "Compacted haul road", PL(points), width, 0.06);
  kit.slab(
    site,
    "Compacted gravel",
    PL([
      [318, 1177],
      [501, 1177],
      [517, 1297],
      [328, 1307],
    ]),
    0.14,
  );
  kit.slab(
    site,
    "Compacted gravel",
    PL([
      [154, 681],
      [350, 738],
      [558, 779],
      [548, 927],
      [523, 1060],
      [490, 1138],
      [351, 1160],
      [324, 1107],
      [182, 1017],
      [124, 914],
      [137, 795],
    ]),
    0.08,
  );

  // Boundary walls, with the north gate left open.
  wall(
    kit,
    site,
    PL([
      [154, 681],
      [239, 709],
      [350, 738],
    ]),
  );
  wall(
    kit,
    site,
    PL([
      [368, 741],
      [460, 756],
      [558, 779],
      [548, 927],
      [523, 1060],
      [490, 1138],
      [351, 1160],
    ]),
  );
  wall(
    kit,
    site,
    PL([
      [324, 1107],
      [249, 1069],
      [182, 1017],
      [133, 961],
      [124, 914],
      [137, 795],
      [154, 681],
    ]),
  );

  // Area 1: bunded storage tanks.
  const storage = group("Storage tanks", site);
  kit.slab(
    storage,
    "Concrete",
    PL([
      [185, 718],
      [329, 750],
      [326, 911],
      [153, 888],
    ]),
    0.25,
  );
  wall(
    kit,
    storage,
    PL([
      [185, 718],
      [329, 750],
      [326, 911],
      [153, 888],
      [185, 718],
    ]),
    1.35,
    0.5,
  );
  for (const [px, py, rpx, h] of [
    [224, 781, 24, 10],
    [289, 805, 23, 9],
    [216, 851, 22, 6.6],
    [284, 870, 23, 7.3],
  ] as const) {
    const [x, z] = P(px, py);
    tank(kit, storage, x, z, rpx * 0.3, h, { base: 0.8, ladderAngle: Math.PI });
  }
  // Area 2: horizontal vessels on a concrete pad.
  const separators = group("Separators", site);
  {
    const [x, z] = P(411, 832);
    kit.block(separators, "Concrete", x, 0.02, z, 69 * 0.3, 0.28, 115 * 0.3);
    for (let i = 0; i < 5; i++) {
      const [vx, vz] = P(411, 790 + i * 20);
      vessel(kit, separators, vx, vz, 42 * 0.3, 5.6 * 0.3, {
        centreY: 5.6 * 0.3 + 1.5,
      });
      kit.pipe(
        separators,
        "Production pipeline",
        [
          [vx + 7.2, 1.0, vz],
          [vx + 8.4, 1.0, vz],
          [vx + 8.4, 1.0, vz + 2.6],
        ],
        0.12,
      );
    }
    kit.pipe(
      separators,
      "Production pipeline",
      [
        [x - 8.6, 4.2, P(0, 790)[1]],
        [x - 8.6, 4.2, P(0, 870)[1]],
      ],
      0.16,
    );
    for (let i = 0; i < 5; i++) {
      const vz = P(0, 790 + i * 20)[1];
      kit.pipe(
        separators,
        "Production pipeline",
        [
          [x - 8.6, 4.2, vz],
          [x - 7.0, 4.2, vz],
          [x - 7.0, 3.6, vz],
        ],
        0.1,
      );
    }
  }
  // Area 3: equipment bank (heaters).
  const heaters = group("Heaters", site);
  {
    const [x, z] = P(516, 841);
    kit.block(heaters, "Concrete", x, 0.02, z, 58 * 0.3, 0.3, 87 * 0.3);
    for (let i = 0; i < 4; i++) {
      const py = 810 + i * 21;
      const [bx, bz] = P(515, py);
      kit.block(heaters, "Oxide red", bx, 0.35, bz, 37 * 0.3, 2.4, 11 * 0.3);
      for (let k = -4; k <= 4; k += 2)
        kit.ring(heaters, "Dark steel", bx + k, 1.55, bz, 1.66, 0.05, "x", 4);
      const [tx, tz] = P(507, py);
      kit.block(heaters, "Production pipeline", tx, 2.75, tz, 3, 0.5, 2.7);
      const [sx, sz] = P(532, py);
      kit.cyl(heaters, "Dark steel", sx, 2.2, sz, 0.32, 2.4);
      kit.cyl(heaters, "Dark steel", sx, 3.6, sz, 0.26, 0.4, "y", 12, 0.2);
      kit.block(heaters, "Dark steel", bx - 5.2, 0.35, bz + 1.0, 0.9, 1.5, 0.8);
    }
  }
  // Area 4: small tank.
  const small = group("Small tank", site);
  tank(kit, small, ...P(158, 920), 16 * 0.3, 3, { base: 0.5, ladderAngle: 0 });
  // Area 5: tanker loading points.
  const loading = group("Loading points", site);
  {
    const [x, z] = P(308, 975);
    kit.block(loading, "Concrete", x, 0.05, z, 166 * 0.3, 0.25, 108 * 0.3);
    const lx = P(247, 0)[0];
    for (let i = 0; i < 4; i++) {
      const lz = P(0, 946 + i * 20)[1];
      kit.block(loading, "Dark steel", lx, 0.3, lz, 1.3, 1, 2.4);
      kit.pipe(
        loading,
        "Galvanised steel",
        [
          [lx, 1.2, lz],
          [lx, 5.5, lz],
          [lx + 4, 5.5, lz],
          [lx + 4, 3.8, lz],
        ],
        0.18,
      );
      kit.ball(loading, "Dark steel", lx, 5.5, lz, 0.3);
      kit.cyl(loading, "Galvanised steel", lx, 1.8, lz + 0.7, 0.45, 0.65);
      kit.block(loading, "Dark steel", lx - 1, 0.3, lz, 1.4, 1.6, 1.2);
      kit.block(
        loading,
        "Galvanised steel",
        lx + 0.8,
        0.3,
        lz - 1.0,
        0.6,
        3.6,
        0.3,
      );
      for (const offset of [-2, 2])
        kit.block(
          loading,
          "Lane paint",
          P(309, 0)[0],
          0.3,
          lz + offset,
          17,
          0.02,
          0.12,
        );
    }
    for (const px of [237, 272]) {
      const [bx, bz] = P(px, 982);
      kit.cyl(loading, "Industrial ochre", bx, 0.85, bz, 0.3, 1);
    }
    const [hx, hz] = P(370, 943);
    building(kit, loading, "Loading office", hx, hz, 24 * 0.3, 20 * 0.3, 3.1);
  }
  // Buildings.
  for (const [i, [px, py, w, d, h]] of (
    [
      [475, 932, 20, 41, 3.6],
      [463, 1018, 21, 78, 4.2],
      [490, 959, 14, 30, 2.7],
      [399, 1123, 84, 22, 3.4],
      [431, 1091, 57, 13, 2.5],
      [417, 1343, 75, 54, 4.4],
      [177, 964, 24, 12, 1.6],
    ] as const
  ).entries()) {
    const [x, z] = P(px, py);
    building(
      kit,
      site,
      i === 1 ? "Control building" : "Building",
      x,
      z,
      w * 0.3,
      d * 0.3,
      h,
      { door: i === 5 ? "roller" : "front" },
    );
  }
  // Area 6: tanker park.
  const park = group("Tanker park", site);
  for (let i = 0; i < 3; i++) {
    const [x, z] = P(355 + i * 13, 1241 - i * 7);
    kit.block(park, "Lane paint", x, 0.15, z, 7 * 0.3, 0.02, 64 * 0.3, -0.45);
  }
  {
    const [x, z] = P(450, 1264);
    kit.block(park, "Dark steel", x, 0.15, z, 56 * 0.3, 1.1, 10 * 0.3);
  }
  // Trees along the north and east walls.
  for (let i = 0; i < 25; i++)
    tree(
      kit,
      site,
      ...P(175 + i * 14.5, 695 + i * 3.1 - 12),
      0.9 + random() * 0.5,
      random,
    );
  for (let i = 0; i < 15; i++)
    tree(
      kit,
      site,
      ...P(544 - i * 2.7 + 14, 806 + i * 18),
      1.1 + random() * 0.5,
      random,
    );
  for (const [px, py, s] of [
    [299, 1066, 3.4],
    [325, 1100, 2.4],
    [403, 1134, 1.8],
    [464, 1088, 2.0],
  ] as const)
    tree(kit, site, ...P(px, py), s, random);

  // Inlet manifold north of the facility.
  const [mx, mz] = [15, -86];
  const manifold = group("Inlet manifold", root);
  kit.block(manifold, "Compacted gravel", mx, 0, mz, 22, 0.15, 10);
  kit.pipe(
    manifold,
    "Production pipeline",
    [
      [mx - 9, 0.9, mz],
      [mx + 9, 0.9, mz],
    ],
    0.22,
  );
  for (let i = 0; i < 9; i++) {
    const vx = mx - 8 + i * 2;
    kit.block(manifold, "Safety red", vx, 0.6, mz - 0.8, 0.35, 0.5, 0.5);
    kit.ring(
      manifold,
      "Galvanised steel",
      vx,
      1.25,
      mz - 0.8,
      0.18,
      0.018,
      "y",
      12,
    );
    kit.pipe(
      manifold,
      "Production pipeline",
      [
        [vx, 0.9, mz - 0.4],
        [vx, 0.9, mz - 3.5],
        [vx, 0.45, mz - 4.5],
      ],
      0.09,
    );
    kit.block(manifold, "Concrete", vx, 0, mz + 1.2, 0.4, 0.75, 0.6);
  }
  kit.pipe(
    manifold,
    "Production pipeline",
    [
      [mx, 0.9, mz],
      [mx, 0.9, mz + 8],
      [11.5, 0.9, -66],
      [11.5, 0.9, -60],
      [11.5, 3.2, -60],
    ],
    0.2,
  );

  // Wells, flowlines and field tracks.
  const field = group("Well field", root);
  const gate: [number, number] = [P(359, 730)[0], -80];
  const nodes: [number, number][] = [gate];
  let pumpIndex = 0;
  WELLS.forEach((rel, i) => {
    const [wx, wz] = rel;
    nodes.push([wx, wz]);
    const pad = group(`Well pad ${i + 1}`, field, wx, wz);
    kit.block(pad, "Compacted gravel", 0, 0, 0, 22, 0.15, 16);
    const toManifold = Math.atan2(-(mz - 6 - wz), mx - wx);
    if (i % 3 === 1) {
      const before = field.children.length;
      updates.push(
        beamPump(
          kit,
          field,
          wx + Math.cos(toManifold),
          wz - Math.sin(toManifold),
          toManifold,
          pumpIndex * 1.9,
        ),
      );
      field.children[before]!.name =
        pumpIndex === 0
          ? "Beam pumping unit"
          : `Beam pumping unit ${pumpIndex + 1}`;
      pumpIndex++;
    } else {
      const w = wellhead(kit, field, wx, wz, toManifold);
      if (i === 0) w.name = "Flowing wellhead";
    }
    // Flowline to the manifold on concrete sleepers.
    const sx = wx + Math.cos(toManifold) * 3.4,
      sz = wz - Math.sin(toManifold) * 3.4;
    const slot = mx - 8 + (i % 9) * 2;
    const ex = slot,
      ez = mz - 4.5 - (i >= 9 ? 1.2 : 0);
    kit.rod(
      field,
      "Production pipeline",
      [sx, 0.45, sz],
      [ex, 0.45, ez],
      0.08,
      8,
    );
    const length = Math.hypot(ex - sx, ez - sz);
    for (let d = 8; d < length - 4; d += 12) {
      const t = d / length;
      kit.block(
        field,
        "Concrete",
        sx + (ex - sx) * t,
        0,
        sz + (ez - sz) * t,
        0.5,
        0.36,
        0.5,
      );
    }
  });
  // Drilling rig on a new location in the field.
  const rigAt = RIG_LOCATION;
  nodes.push(rigAt);
  updates.push(drillingRig(kit, root, rigAt[0], rigAt[1], 0.35));
  // Tracks: a minimum spanning network joining the gate, the wells and the rig.
  const inTree = new Set([0]);
  while (inTree.size < nodes.length) {
    let best: [number, number, number] = [0, 0, Infinity];
    for (const a of inTree)
      nodes.forEach((n, b) => {
        if (inTree.has(b)) return;
        const d = Math.hypot(n[0] - nodes[a]![0], n[1] - nodes[a]![1]);
        if (d < best[2]) best = [a, b, d];
      });
    inTree.add(best[1]);
    const [a, b] = [nodes[best[0]]!, nodes[best[1]]!];
    kit.ribbon(field, "Compacted haul road", [a, b], 4.5, 0.04, false);
  }

  // Road tankers: two arrive, load at area 5 and leave; three wait at the loading points and the park.
  const inbound = PL([
    [640, 1560],
    [620, 1520],
    [573, 1390],
    [526, 1295],
    [524, 1224],
    [500, 1170],
    [465, 1168],
    [361, 1169],
    [334, 1103],
    [345, 1030],
    [348, 990],
  ]);
  const outbound = PL([
    [205, 976],
    [190, 1010],
    [187, 1016],
    [251, 1066],
    [331, 1103],
    [361, 1172],
    [465, 1171],
    [500, 1173],
    [522, 1224],
    [523, 1295],
    [570, 1392],
    [617, 1522],
    [637, 1562],
  ]);
  for (const [k, lane] of [966, 986].entries()) {
    const truck = roadTanker(
      kit,
      root,
      k === 0 ? "Road tanker" : "Road tanker 2",
    );
    const route = [
      ...inbound,
      P(330, lane),
      P(252, lane),
      P(222, lane),
      ...outbound,
    ];
    updates.push(
      routeDriver(truck, route, P(252, lane), {
        speed: 6,
        dwell: 14,
        offset: k * 70,
      }),
    );
  }
  for (const [px, py, rot] of [
    [252, 946, Math.PI],
    [252, 1006, Math.PI],
    [361.5, 1237.5, -0.45 + Math.PI / 2],
    [374.5, 1230.5, -0.45 + Math.PI / 2],
  ] as const) {
    const t = roadTanker(kit, root, "Parked tanker");
    const [tx, tz] = P(px, py);
    t.group.position.set(tx, 0, tz);
    t.group.rotation.y = rot;
  }

  kit.finish();
  const ground = earth(900, 0, -150);
  root.add(ground);
  return {
    root,
    ground,
    update: (time, delta) => {
      for (const u of updates) u(time, delta);
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Scene 2: field processing facility (plant design layout), with flare and tanker loading.
// ---------------------------------------------------------------------------------------------

function buildProcessing(): FieldScene {
  const kit = new Kit();
  const root = new THREE.Group();
  root.name = "Processing facility";
  const updates: Updater[] = [];
  const plant = group("Plant", root);

  // Graded platform, flare area and internal roads.
  kit.block(plant, "Compacted gravel", 61, 0, 91.5, 122, 0.1, 183);
  kit.cyl(plant, "Compacted gravel", -75, 0.05, 64, 30, 0.1, "y", 64);
  for (const [x, z, X, Z] of [
    [5, 5, 117, 5],
    [5, 5, 5, 164],
    [117, 5, 117, 179],
    [5, 164, 117, 164],
    [5, 63, 93, 63],
    [93, 63, 93, 143],
    [5, 135, 63, 135],
    [63, 63, 63, 135],
    [5, 64, -75, 64],
  ] as const)
    kit.ribbon(
      plant,
      "Compacted haul road",
      [
        [x, z],
        [X, Z],
      ],
      5.8,
      0.13,
      false,
    );
  kit.ribbon(
    plant,
    "Compacted haul road",
    [
      [117.5, 179],
      [117.5, 420],
    ],
    7,
    0.13,
    false,
  );

  // Perimeter fence with the south gate, and the flare enclosure.
  fence(kit, plant, [
    [0, 0],
    [122, 0],
    [122, 183],
    [120, 183],
  ]);
  fence(kit, plant, [
    [112, 183],
    [0, 183],
    [0, 0],
  ]);
  const ringPoints: [number, number][] = [];
  for (let i = 0; i <= 40; i++)
    ringPoints.push([
      -75 + 30 * Math.cos((i * Math.PI) / 20),
      64 + 30 * Math.sin((i * Math.PI) / 20),
    ]);
  fence(kit, plant, ringPoints.slice(1, 40));

  // Flare: stack, platform, ladder, knock-out pot and the flare line.
  const flare = group("Flare", root);
  kit.cyl(flare, "Concrete", -75, 0.2, 64, 2, 0.4, "y", 24);
  kit.cyl(flare, "Galvanised steel", -75, 7.9, 64, 0.28, 15, "y", 16);
  kit.cyl(flare, "Safety red", -75, 14.5, 64, 0.36, 1, "y", 16);
  kit.cyl(flare, "Vessel white", -75, 13.7, 64, 0.35, 0.6, "y", 16);
  kit.cyl(flare, "Dark steel", -75, 15.2, 64, 0.45, 0.4, "y", 16);
  kit.ring(flare, "Industrial ochre", -75, 13.2, 64, 1.2, 0.04, "y", 24);
  kit.block(flare, "Galvanised steel", -75, 12.15, 64, 2.6, 0.1, 2.6);
  for (const s of [-0.25, 0.25])
    kit.rod(
      flare,
      "Galvanised steel",
      [-74.4, 0.4, 64 + s],
      [-74.4, 12.2, 64 + s],
      0.03,
      4,
    );
  for (const a of [0, 2.1, 4.2])
    kit.rod(
      flare,
      "Galvanised steel",
      [-75, 11.5, 64],
      [-75 + Math.cos(a) * 14, 0.2, 64 + Math.sin(a) * 14],
      0.025,
      4,
    );
  kit.pipe(
    flare,
    "Dark steel",
    [
      [0, 0.6, 64],
      [-70, 0.6, 64],
      [-74.6, 0.6, 64],
      [-74.6, 1.4, 64],
    ],
    0.22,
  );
  vessel(kit, flare, -62, 60, 5, 1, { shell: "Dark steel" });
  const { flame, update: flameUpdate } = flareFlame(-75, 15.3, 64, 1.35);
  root.add(flame);
  updates.push(flameUpdate);

  // Pad 2: crude storage in a bund.
  const crude = group("Crude storage tanks", plant);
  kit.block(crude, "Concrete", 63.5, 0, 36, 95, 0.15, 40);
  for (const z of [16, 56])
    kit.block(crude, "Blockwork", 63.5, 0, z, 95, 1.4, 0.5);
  for (const x of [16, 111])
    kit.block(crude, "Blockwork", x, 0, 36, 0.5, 1.4, 40);
  for (const x of [58, 96])
    tank(kit, crude, x, 36, 11.4, 12, {
      band: "Safety red",
      ladderAngle: Math.PI / 2,
    });
  // Pad 1: two smaller tanks.
  const smallTanks = group("Small storage tanks", plant);
  for (const z of [26.7, 45.2])
    tank(kit, smallTanks, 26, z, 5.215, 12, {
      band: "Equipment green",
      ladderAngle: Math.PI,
    });
  // Pad 3: separator train.
  const train = group("Separator train", plant);
  kit.block(train, "Concrete", 103, 0, 111.5, 16.5, 0.18, 50);
  for (const z of [89, 94, 100, 106, 112, 128, 134])
    vessel(kit, train, 102, z, 11, 1.44, {
      shell: z > 125 ? "Equipment green" : "Vessel white",
    });
  for (const z of [117, 121])
    vessel(kit, train, 102, z, 4, 0.6, { shell: "Dark steel" });
  column(kit, train, 109, 119, 0.7, 2.6);
  for (const x of [96, 110])
    kit.pipe(
      train,
      "Dark steel",
      [
        [x, 0.6, 88],
        [x, 0.6, 135],
      ],
      0.16,
    );
  // Pad 5: heaters with stacks.
  const heaters = group("Heaters", plant);
  kit.block(heaters, "Concrete", 73.5, 0, 124, 12, 0.18, 22);
  for (const z of [117, 124, 131]) {
    vessel(kit, heaters, 73, z, 7, 1.5, { shell: "Safety red" });
    kit.cyl(heaters, "Dark steel", 78, 4, z, 0.45, 8);
    kit.cyl(heaters, "Vessel white", 78, 7.3, z, 0.48, 0.6);
    kit.block(heaters, "Dark steel", 76.8, 0, z, 1.4, 1.6, 1.6);
  }
  // Pad 6: elevated chemical skid.
  const chemical = group("Chemical skid", plant);
  for (const x of [71, 79])
    for (const z of [87, 97])
      kit.block(chemical, "Dark steel", x, 0, z, 0.23, 4, 0.23);
  kit.block(chemical, "Equipment green", 75, 4, 92, 9, 0.25, 12);
  for (const z of [88, 91, 94, 96])
    vessel(kit, chemical, 75, z, 3, 0.6, { shell: "Equipment green" });
  for (const x of [70.6, 79.4])
    kit.rod(chemical, "Industrial ochre", [x, 5.3, 86], [x, 5.3, 98], 0.03, 5);
  // Pad 9: loading gantries.
  const gantry = group("Loading gantries", plant);
  kit.block(gantry, "Concrete", 63.5, 0, 166, 30, 0.15, 15);
  for (const x of [56, 71]) {
    kit.block(gantry, "Dark steel", x, 0, 166, 2, 5, 6);
    kit.block(gantry, "Industrial ochre", x, 5, 166, 3, 0.3, 11);
    for (const s of [-1, 1]) {
      kit.pipe(
        gantry,
        "Galvanised steel",
        [
          [x, 5.4, 166 + s * 1.2],
          [x, 5.4, 166 + s * 3.2],
          [x, 4.3, 166 + s * 4.4],
        ],
        0.12,
      );
      kit.rod(
        gantry,
        "Industrial ochre",
        [x - 1.5, 6.3, 166 + s * 5.5],
        [x + 1.5, 6.3, 166 + s * 5.5],
        0.03,
        5,
      );
    }
  }
  // Other pads: buildings, water tanks, pumps and filters.
  const pads: [number, number, number, number, number][] = [
    [4, 105.5, 77, 10.4, 12.2],
    [7, 106, 144, 10, 5],
    [8, 96, 142, 4, 2],
    [11, 29, 96, 20, 22],
    [12, 50, 99, 9, 10],
    [13, 24, 143, 6, 6],
    [14, 42, 141, 12, 6],
    [15, 43, 123, 5, 8],
    [15, 35, 123, 5, 8],
    [16, 27, 123, 5, 8],
    [17, 19, 126, 5, 4],
    [18, 113, 182, 5, 5],
    [19, 94, 178, 6, 5],
    [20, 24, 149, 3, 3],
    [22, 50, 80, 10, 15],
    [23, 31, 143, 6, 6],
    [24, 25, 180, 5, 4],
    [25, 17, 150, 6, 6],
    [26, 17, 143, 6, 6],
    [27, 105, 71, 9, 3],
    [28, 19, 119, 4, 7],
  ];
  for (const [id, x, z, w, d] of pads) {
    kit.block(plant, "Concrete", x, 0, z, w, 0.18, d);
    if (id === 11) {
      const ponds = group("Water tanks", plant);
      for (const t of [z - 4.8, z + 4.8]) {
        kit.block(ponds, "Vessel white", x, 0, t, 18, 1, 9);
        kit.block(ponds, "Water", x, 0.9, t, 17, 0.12, 8);
      }
      continue;
    }
    if ([4, 24, 27, 28].includes(id)) {
      for (const t of id === 4 ? [75, 79] : [z]) pumpSkid(kit, plant, x, t, 0);
      continue;
    }
    if ([7, 8, 20].includes(id)) {
      for (const u of [-0.23, 0.23])
        column(
          kit,
          plant,
          x + w * u,
          z,
          Math.min(0.2 * w, 1),
          1.6,
          "Equipment green",
        );
      continue;
    }
    building(
      kit,
      plant,
      id === 22 ? "Control building" : "Building",
      x,
      z,
      w - 0.5,
      d - 0.5,
      3.8,
      { roof: [12, 15, 17, 22].includes(id) ? "Safety red" : "Roof sheeting" },
    );
  }
  // Process pipework.
  for (const [x, z, X, Z] of [
    [96, 87, 96, 60],
    [96, 60, 26, 60],
    [26, 60, 26, 51],
    [58, 60, 58, 47],
    [96, 60, 96, 47],
    [75, 98, 75, 113],
    [79, 119, 96, 119],
    [79, 92, 96, 92],
    [106, 142, 106, 136],
  ] as const)
    kit.pipe(
      plant,
      "Equipment green",
      [
        [x, 0.75, z],
        [X, 0.75, Z],
      ],
      0.19,
    );
  for (let z = 52; z < 60; z += 6)
    kit.block(plant, "Concrete", 96, 0, z, 0.6, 0.55, 0.5);

  // Tankers: three at the gantries, one driving in, loading and leaving round the perimeter road.
  for (const [x, z] of [
    [56, 161],
    [71, 161],
    [56, 171],
  ] as const) {
    const t = roadTanker(kit, root, "Tanker at gantry");
    t.group.position.set(x + 2.4, 0, z);
    t.group.rotation.y = Math.PI;
  }
  const route: [number, number][] = [
    [117.5, 420],
    [117.5, 200],
    [116, 184],
    [110, 175],
    [95, 171],
    [68.6, 171],
    [40, 171],
    [14, 171],
    [6, 160],
    [5, 120],
    [5, 70],
    [5, 14],
    [12, 5],
    [60, 5],
    [110, 5],
    [117, 14],
    [117, 100],
    [117.5, 175],
    [117.5, 200],
    [117.5, 420],
  ];
  const mover = roadTanker(kit, root, "Road tanker");
  updates.push(routeDriver(mover, route, [68.6, 171], { speed: 6, dwell: 14 }));

  kit.finish();
  const ground = earth(700, 20, 90);
  root.add(ground);
  return {
    root,
    ground,
    update: (time, delta) => {
      for (const u of updates) u(time, delta);
    },
  };
}
