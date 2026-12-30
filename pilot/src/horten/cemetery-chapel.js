/**
 * @file The chapel at Horten churchyard, HORTEN-341, built in 1939–1940 after drawings by Carl Berner: ochre plaster
 * under a low copper roof, a tall window over the doors of bronze, and creepers up the walls.
 *
 * The front is drawn from photos of 2011 and 2015 at Lokalhistoriewiki and Wikimedia Commons. The outline and the
 * heights are from the laser scan, and the roof and the chimney from colour photos of 1970. The back is assumed.
 */
import { gables, wallBox } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { STONE } from '../shading/masonry.js';
import { startHouse } from './drawn-house.js';

/** The materials of the chapel. */
const CHAPEL_LOOK = {
  plaster: paint('#c4964a', { kind: 5, side: 2 }),
  cornice: paint('#cb9f55', { kind: 5 }),
  copper: paint('#86a897', { kind: 5, side: 2, roughness: 0.7 }),
  verdigris: paint('#6fb09a', { metalness: 0.2, roughness: 0.6 }),
  portal: paint('#c9c6bb', { kind: 5 }),
  slab: paint('#aaa79c', { kind: STONE.concrete }),
  frame: paint('#d5d6d0'),
  pane: paint('#39444a', { roughness: 0.15 }),
  bronze: paint('#8a6a2c', { metalness: 0.45, roughness: 0.45 }),
  dark: paint('#2a2621', { metalness: 0.3, roughness: 0.5 }),
  iron: paint('#26282a', { metalness: 0.3, roughness: 0.5 }),
  base: paint('#8b8880', { kind: STONE.hewn }),
};

/** Leaves of the creeper in the middle of May. */
const CREEPER = ['#5d7a33', '#6f8c3d', '#4c6829'].map((colour) => paint(colour, { side: 2 }));

/** Height of the floor over the ground, and of the sill of the big window. */
const [CHAPEL_FLOOR, BIG_SILL] = [0.95, 4.15];

/**
 * The front: the portal with its doors, the big window over it, the steps and the triangle under the roof.
 *
 * @param {Object} house - from startHouse
 */
function addChapelFront({ build, length, halfWidth, eaves, ridge }) {
  const front = -length / 2;
  const { portal, slab, bronze, dark, frame, iron, cornice } = CHAPEL_LOOK;
  build.box(0.16, BIG_SILL - 0.2, 4.9, portal, front - 0.02, 0, 0);
  build.box(0.5, 0.16, 5.3, slab, front - 0.12, BIG_SILL - 0.28, 0);
  build.window('g', 0, BIG_SILL, eaves - 1, 4.3, front, {
    columns: 12,
    crossBars: 6,
    trim: frame,
    sill: false,
  });
  for (const Z of [-0.72, 0.72])
    build.box(0.14, eaves - 1 - BIG_SILL, 0.16, frame, front - 0.06, BIG_SILL, Z);
  build.box(0.12, 0.14, 4.3, frame, front - 0.05, BIG_SILL + 1.9, 0);
  build.box(0.12, 2.7, 2.2, dark, front - 0.07, CHAPEL_FLOOR, 0);
  for (const side of [-1, 1]) {
    build.box(0.12, 2.55, 0.97, bronze, front - 0.11, CHAPEL_FLOOR, side * 0.5);
    build.box(0.04, 0.72, 0.06, dark, front - 0.18, CHAPEL_FLOOR + 1.5, side * 0.52);
    build.box(0.04, 0.06, 0.36, dark, front - 0.18, CHAPEL_FLOOR + 1.98, side * 0.52);
    const ring = new THREE.TorusGeometry(0.1, 0.018, 8, 20).rotateY(Math.PI / 2);
    build.add(ring, dark, front - 0.2, CHAPEL_FLOOR + 1.22, side * 0.52);
    // the railing of the steps
    for (const X of [-0.15, -1.5]) build.box(0.05, 1.05, 0.05, iron, front + X, CHAPEL_FLOOR, side * 2.6);
    for (const up of [0.35, 0.7, 1.05])
      build.box(1.4, 0.04, 0.04, iron, front - 0.83, CHAPEL_FLOOR + up, side * 2.6);
    build.box(0.05, 1.05, 0.05, iron, front - 3.1, 0, side * 1.7);
    build.box(1.95, 0.04, 0.04, iron, front - 2.32, CHAPEL_FLOOR + 0.55, side * 1.7, 0, 0, 0.52);
  }
  build.box(1.6, CHAPEL_FLOOR + 0.5, 5.5, slab, front - 0.8, -0.5, 0);
  for (let step = 0; step < 5; step++)
    build.box(0.34, CHAPEL_FLOOR + 0.4 - step * 0.19, 3.6, slab, front - 1.76 - step * 0.33, -0.59, 0);
  // the triangle stands a little back between the mouldings
  const slope = Math.atan2(ridge - eaves, halfWidth);
  const reach = Math.hypot(ridge - eaves, halfWidth + 0.55);
  build.box(0.65, 0.42, halfWidth * 2 + 1.1, cornice, front - 0.2, eaves - 0.32, 0);
  for (const side of [-1, 1]) {
    build.box(
      ...[
        0.65,
        0.34,
        reach,
        cornice,
        front - 0.2,
        (eaves + ridge) / 2 - 0.12,
        (side * (halfWidth + 0.55)) / 2,
      ],
      side * slope,
    );
    build.box(0.6, 0.42, 0.5, cornice, front - 0.18, eaves - 0.32, side * (halfWidth + 0.3));
  }
  build.add(
    new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24).rotateZ(Math.PI / 2),
    dark,
    front - 0.03,
    eaves + 1.25,
    0,
  );
}

/**
 * The roof with its cornice, the chimney, and the cross over the front.
 *
 * @param {Object} house - from startHouse
 */
function addChapelRoof({ build, length, halfWidth, eaves, ridge }) {
  const { copper, cornice, verdigris, plaster } = CHAPEL_LOOK;
  const end = length / 2;
  build.gableRoof(copper, -end, end, 0, halfWidth, eaves, ridge, 0.65, 0.6);
  for (const side of [-1, 1])
    build.box(length + 0.6, 0.34, 0.6, cornice, 0, eaves - 0.36, side * (halfWidth + 0.25));
  // the standing seams of the copper
  const slope = (ridge - eaves) / halfWidth;
  const long = Math.hypot(halfWidth + 0.65, (halfWidth + 0.65) * slope);
  for (let X = -end - 0.5; X <= end + 0.55; X += 0.62)
    for (const side of [-1, 1])
      build.box(
        ...[0.03, 0.045, long, copper, X, (ridge + eaves - 0.65 * slope) / 2 + 0.1],
        ...[(side * (halfWidth + 0.65)) / 2, side * Math.atan(slope)],
      );
  const front = -end - 0.1;
  build.add(new THREE.CylinderGeometry(0.1, 0.2, 0.4, 12), verdigris, front, ridge + 0.25, 0);
  build.add(new THREE.SphereGeometry(0.27, 18, 14), verdigris, front, ridge + 0.6, 0);
  build.box(0.12, 1.75, 0.16, verdigris, front, ridge + 0.8, 0);
  build.box(0.12, 0.16, 1.05, verdigris, front, ridge + 1.75, 0);
  build.box(1.25, 3.4, 1.05, plaster, end - 2.2, ridge - 1.4, 1.6);
  build.box(1.4, 0.14, 1.2, CHAPEL_LOOK.slab, end - 2.2, ridge + 2, 1.6);
}

/**
 * The porch in the west with its arched door, and the low wing in the east.
 *
 * @param {Object} house - from startHouse
 */
function addChapelWings({ build, halfWidth }) {
  const { plaster, copper, slab, dark, base, frame, pane } = CHAPEL_LOOK;
  const west = -halfWidth - 1.3;
  build.box(4.6, 4.4, 2.8, plaster, 6.2, 0, west);
  build.box(4.6, 0.5, 2.84, base, 6.2, -0.3, west);
  build.box(5, 0.12, 3.2, copper, 6.2, 4.45, west - 0.05, 0.12);
  build.box(0.1, 2, 1.05, dark, 3.88, CHAPEL_FLOOR, west);
  build.add(
    new THREE.CylinderGeometry(0.525, 0.525, 0.1, 24).rotateZ(Math.PI / 2),
    dark,
    3.88,
    CHAPEL_FLOOR + 2,
    west,
  );
  for (let step = 0; step < 5; step++)
    build.box(0.32, CHAPEL_FLOOR - step * 0.19 + 0.3, 1.9, slab, 3.7 - step * 0.31, -0.3, west);
  const [from, to] = [halfWidth - 0.2, halfWidth + 10.6];
  build.box(5.2, 3.7, to - from, plaster, 5, 0, (from + to) / 2);
  build.box(5.24, 0.6, to - from + 0.04, base, 5, -0.4, (from + to) / 2);
  build.box(5.9, 0.12, to - from + 0.5, copper, 5, 3.85, (from + to) / 2 + 0.1);
  for (const Z of [from + 2.4, from + 5.2, from + 8]) {
    build.box(0.08, 1.45, 1.45, frame, 2.38, 1.55, Z);
    for (const side of [-1, 1]) build.box(0.08, 1.2, 0.58, pane, 2.35, 1.68, Z + side * 0.32);
  }
}

/**
 * Creepers over the front and the west wall. They leave the portal, the window and the cornice free.
 *
 * @param {Object} house - from startHouse
 */
function growCreeper({ build, length, halfWidth, eaves }) {
  const random = createRandom(1940);
  const leaf = (X, Y, Z, turn) =>
    build.box(
      ...[0.15 + random() * 0.11, 0.16 + random() * 0.11, 0.012],
      ...[CREEPER[Math.floor(random() * 3)], X, Y, Z, random() * 0.7 - 0.35, turn, random() * 6],
    );
  for (let i = 0; i < 6500; i++) {
    // thinner towards the top, and with a ragged edge
    const Y = 0.3 + (eaves - 1) * random() ** 1.15;
    const out = 0.04 + random() * 0.16;
    if (i % 5 < 3) {
      const side = i % 2 ? 1 : -1;
      const Z = side * (2.75 + random() * (halfWidth - 2.75));
      leaf(-length / 2 - out, Y, Z, Math.PI / 2 + random() - 0.5);
    } else leaf(-length / 2 + random() ** 1.3 * (length * 0.62), Y, -halfWidth - out, random() - 0.5);
  }
}

/**
 * Builds the chapel.
 */
export function buildCemeteryChapel() {
  const house = startHouse('HORTEN-341');
  const { build, length, halfWidth, eaves, ridge } = house;
  const end = length / 2;
  wallBox(build, CHAPEL_LOOK.plaster, -end, end, -halfWidth, halfWidth, eaves);
  gables(build, CHAPEL_LOOK.plaster, -end, end, halfWidth, eaves, ridge);
  build.box(length + 0.1, 1.2, halfWidth * 2 + 0.1, CHAPEL_LOOK.base, 0, -0.6, 0);
  addChapelFront(house);
  addChapelRoof(house);
  addChapelWings(house);
  growCreeper(house);
  build.obstruct(0, 0, end + 0.2, halfWidth + 0.2);
  build.obstruct(-end - 1, 0, 1, 2.8);
  build.obstruct(5, halfWidth + 5.3, 2.8, 5.4);
  build.obstruct(6.2, -halfWidth - 1.3, 2.5, 1.5);
  build.finish();
}
