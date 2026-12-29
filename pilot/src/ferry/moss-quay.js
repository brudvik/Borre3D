/**
 * @file The ferry quay in Moss, beside the canal: quay fronts, the ramp, the ticket house, a pavilion with a canopy,
 * the long pier with a crane, the breakwater, and parked cars.
 *
 * Places and sizes from the aerial photo of 1960. The canopy, the crane and all colours are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, signTexture, wallBox, whitePaint } from '../core/building-parts.js';
import { lampGlobe } from '../core/indoor-light.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { BERTHS, QUAY_HEIGHT } from './berths.js';
import { VEHICLE_SIZE } from './lorry-model.js';
import { QUAY_SIDE, QUAY_TOP, buildQuayEdge, buildTimberPier, placeBollard } from './quay-parts.js';
import { BERTH_LAMPS, buildBerth } from './ramp.js';

/** The fronts of the quays, with the water on the left of each line. */
const MOSS_FRONTS = [
  // along the canal
  [
    [11420.8, 4719.5],
    [11420.6, 4829],
  ],
  // from the end of the pier, north along the west side, and past the ferry to the ramp
  [
    [11479.5, 4587],
    [11448, 4602.5],
    [11433.2, 4610.6],
    [11433, 4703],
  ],
  [
    [11496.5, 4384],
    [11459.5, 4388],
    [11463, 4440],
    [11469.4, 4507.6],
    [11474.5, 4560],
    [11479.5, 4587],
  ],
  // the east side of the pier, and the quay by the filled ground
  [
    [11609, 4587],
    [11563.5, 4563.5],
    [11518, 4568],
    [11512, 4525],
    [11504, 4440],
    [11496.5, 4384],
  ],
];

/** Where ships are made fast. */
const MOSS_BOLLARDS = [
  [11435, 4640],
  [11435, 4622],
  [11466, 4460],
  [11471, 4510],
  [11508, 4500],
  [11502, 4440],
];

/** Cars that stand on the open quay, in the places where cars stood when the aerial photo was taken. */
export const PARKED_IN_MOSS = [
  [11479.6, 4623, 1.5, 'car', '#2f3b45'],
  [11482.2, 4622.6, 1.5, 'car', '#a9b0ad'],
  [11482.4, 4676.5, 0.1, 'car', '#6d2a26'],
  [11483.6, 4670.5, 0.1, 'boot', '#d9d6c8'],
  [11467.4, 4687.6, 1.55, 'car', '#1f2326'],
  [11426.6, 4756, 1.57, 'boot', '#53636a'],
  [11426.4, 4764, 1.57, 'car', '#c9c3ae'],
  [11486.6, 4688.4, 1.5, 'van', '#7d8a7a'],
].map(([x, y, angle, type, colour]) => ({
  type,
  colour,
  pose: { x, y, z: QUAY_HEIGHT - 0.06, angle, tilt: 0 },
}));

/**
 * A house of boards with a gable roof.
 *
 * @param {Object} build - from createBuilder, with X along the house
 * @param {number[]} half - half length and width
 * @param {number[]} heights - eaves and ridge
 * @param {THREE.Material} wall - paint
 */
function raiseHouse(build, [a, b], [eaves, ridge], wall) {
  build.box(2 * a + 0.16, 0.5, 2 * b + 0.16, foundationStone, 0, -0.3, 0);
  wallBox(build, wall, -a, a, -b, b, eaves);
  gables(build, wall, -a, a, b, eaves, ridge);
  build.gableRoof(paint('#5f5c58', { kind: 3, side: 2 }), -a, a, 0, b, eaves, ridge, 0.4, 0.4);
  for (const X of [-a - 0.37, a + 0.37]) build.bargeboards(whitePaint, X, 0, b, eaves, ridge, 0.4);
  build.obstruct(0, 0, a + 0.3, b + 0.3);
}

/**
 * The house where tickets were sold, beside the stairs to the ship, with a low wing.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildTicketHouse(parts) {
  const build = createBuilder(11438.4, 4679, QUAY_HEIGHT, 1.555, parts);
  const [a, b] = [5.9, 3.4];
  const wall = paint('#d8d2bd', { kind: 2, side: 2 });
  raiseHouse(build, [a, b], [2.9, 4.5], wall);
  for (const at of [-4, -1.6, 3.6]) build.window('l', at, 1, 2.2, 1.2, b, { columns: 2 });
  for (const at of [-4, 0.2, 3.6]) build.window('l', at, 1, 2.2, 1.2, -b, { columns: 2 });
  build.window('g', 0, 1, 2.2, 1.2, -a, { columns: 2 });
  build.box(1, 2.05, 0.08, paint('#5b3a28', { kind: 1 }), 1.2, 0.2, b + 0.02);
  const sign = standardMaterial({
    map: signTexture(
      'FERGEN MOSS – HORTEN',
      '#1f3d63',
      '#f2eee0',
      1024,
      128,
      '600 76px Arial,sans-serif',
      '#f2eee0',
    ),
  });
  sign.userData.isGlass = 1;
  build.box(4.6, 0.6, 0.06, whitePaint, -1.4, 2.32, b + 0.03);
  build.add(new THREE.PlaneGeometry(4.5, 0.5), sign, -1.4, 2.62, b + 0.075);
  const wing = createBuilder(11445, 4678.6, QUAY_HEIGHT, 1.555, parts);
  wallBox(wing, wall, -2.4, 2.4, -3.1, 3.1, 2.5);
  wing.box(5.2, 0.16, 6.6, paint('#4d4a47', { kind: 5 }), 0, 2.5, 0, 0.04);
  wing.window('g', 0, 1, 2, 1.2, 2.4, { columns: 2 });
  wing.window('g', 0, 1, 2, 1.2, -2.4, { columns: 2 });
  wing.obstruct(0, 0, 2.6, 3.3);
}

/**
 * The pavilion beside the ramp: a flat roof with round ends on posts, over a small kiosk.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildPavilion(parts) {
  const build = createBuilder(11438.2, 4710.5, QUAY_HEIGHT, 1.555, parts);
  const [half, round] = [4.6, 3.3];
  const outline = (grow) => {
    const shape = new THREE.Shape();
    shape.absarc(half, 0, round + grow, -Math.PI / 2, Math.PI / 2, false);
    shape.absarc(-half, 0, round + grow, Math.PI / 2, (3 * Math.PI) / 2, false);
    return shape;
  };
  const slab = (grow, thick, material, Y) =>
    build.add(
      new THREE.ExtrudeGeometry(outline(grow), { depth: thick, bevelEnabled: false, curveSegments: 14 }),
      material,
      0,
      Y,
      0,
      -Math.PI / 2,
    );
  slab(0.2, 0.18, QUAY_TOP, -0.03);
  slab(0, 0.1, paint('#6d6a65', { kind: 5 }), 3.24);
  slab(0.12, 0.26, whitePaint, 3);
  for (const X of [-half, 0, half])
    for (const Z of [-2.3, 2.3])
      build.add(
        new THREE.CylinderGeometry(0.09, 0.09, 2.9, 12),
        paint('#8a9490', { roughness: 0.5 }),
        X,
        1.57,
        Z,
      );
  build.box(4.4, 2.8, 2.6, paint('#c8ad78', { kind: 5 }), 0, 0.14, 0);
  for (const Z of [-1.31, 1.31]) build.box(3.4, 1.2, 0.05, paint('#3a4a52', { roughness: 0.2 }), 0, 1.2, Z);
  for (const X of [-3.4, 3.4])
    build.add(new THREE.SphereGeometry(0.13, 12, 9), lampGlobe(BERTH_LAMPS), X, 2.86, 0);
  build.obstruct(0, 0, 2.4, 1.5);
}

/**
 * A harbour crane that turns on a portal of steel.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildHarbourCrane(parts) {
  const build = createBuilder(11473, 4487, QUAY_HEIGHT, 1.45, parts);
  const steel = paint('#5d6a66', { roughness: 0.6, metalness: 0.2 });
  for (const X of [-2.2, 2.2])
    for (const Z of [-2.2, 2.2]) {
      build.box(0.3, 5.2, 0.3, steel, X, 0, Z);
      build.obstruct(X, Z, 0.3, 0.3);
    }
  for (const Z of [-2.2, 2.2]) build.box(4.8, 0.35, 0.3, steel, 0, 5, Z);
  for (const X of [-2.2, 2.2]) build.box(0.3, 0.35, 4.8, steel, X, 5, 0);
  build.box(5, 0.16, 5, steel, 0, 5.3, 0);
  build.add(new THREE.CylinderGeometry(1.1, 1.2, 0.7, 18), steel, 0, 5.8, 0);
  build.box(4.2, 2.6, 2.6, paint('#8d5a3a', { kind: 2 }), -0.6, 6.1, 0);
  build.box(4.4, 0.14, 2.9, paint('#4d4a47'), -0.6, 8.7, 0);
  for (const Z of [-1.32, 1.32]) build.box(1.2, 0.8, 0.04, paint('#2f363b', { roughness: 0.2 }), 0.7, 7.4, Z);
  // the jib of two beams with struts, and the hook
  const [reach, tilt] = [15, 0.86];
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  for (const Z of [-0.55, 0.55])
    build.box(reach, 0.2, 0.16, steel, 1.4 + (cos * reach) / 2, 6.5 + (sin * reach) / 2, Z, 0, 0, tilt);
  for (let i = 1; i < 10; i++)
    build.box(0.1, 0.1, 1.1, steel, 1.4 + cos * i * 1.5, 6.55 + sin * i * 1.5, 0, 0, (i % 2 ? 1 : -1) * 0.5);
  const tip = [1.4 + cos * reach, 6.6 + sin * reach];
  const wire = paint('#23221f');
  build.box(0.035, 11, 0.035, wire, tip[0], tip[1] - 11, 0);
  build.box(0.22, 0.5, 0.16, wire, tip[0], tip[1] - 11.4, 0);
  const back = Math.hypot(tip[0] + 1.6, tip[1] - 9);
  build.box(
    back,
    0.04,
    0.04,
    wire,
    (tip[0] - 1.6) / 2,
    (tip[1] + 9) / 2,
    0,
    0,
    0,
    Math.atan2(tip[1] - 9, tip[0] + 1.6),
  );
}

/**
 * The breakwater west of the canal, and the narrow jetty south of the pier, each with a light at the end.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildBreakwaters(parts) {
  // it goes on north of the beach as the west wall of the canal
  const wall = createBuilder(11376.2, 4705.5, 0, 1.559, parts);
  wall.box(309, QUAY_HEIGHT + 2.4, 10.5, QUAY_SIDE, 0, -2.6, 0);
  wall.box(309, 0.3, 10.7, QUAY_TOP, 0, QUAY_HEIGHT - 0.25, 0);
  wall.box(135, 0.9, 1, QUAY_TOP, -87, QUAY_HEIGHT, -4.6);
  wall.box(3.6, 2.3, 2.6, paint('#7a3a30', { kind: 1 }), -81, QUAY_HEIGHT, -2.6);
  wall.box(4, 0.16, 3.1, paint('#4d4a47'), -81, QUAY_HEIGHT + 2.3, -2.6, 0.08);
  buildTimberPier({ at: [11455.6, 4353], angle: 1.476, half: [35, 2.3] }, parts);
  buildTimberPier({ at: [11457.6, 4319.6], angle: 0.02, half: [7.6, 2.6] }, parts);
  const white = paint('#e6e2d6', { roughness: 0.6 });
  for (const [x, y, colour] of [
    [11374.4, 4553.5, '#2f6b45'],
    [11453.6, 4319.6, '#9a2f28'],
  ]) {
    const light = createBuilder(x, y, QUAY_HEIGHT, 0, parts);
    light.add(new THREE.CylinderGeometry(0.5, 0.75, 3.6, 16), white, 0, 1.8, 0);
    light.add(new THREE.CylinderGeometry(0.68, 0.68, 0.12, 16), white, 0, 3.66, 0);
    light.add(new THREE.CylinderGeometry(0.36, 0.36, 0.7, 14), lampGlobe(BERTH_LAMPS), 0, 4.05, 0);
    light.add(new THREE.ConeGeometry(0.5, 0.4, 16), paint(colour), 0, 4.6, 0);
    obstacles.push([x, y, 0, 0.8, 0.8]);
  }
}

/**
 * Builds the ferry quay in Moss.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildMossQuay(parts) {
  for (const line of MOSS_FRONTS)
    buildQuayEdge(line, parts, { hasBeam: line != MOSS_FRONTS[0], hasPosts: line == MOSS_FRONTS[1] });
  for (const at of MOSS_BOLLARDS) placeBollard(at, parts);
  buildBerth(BERTHS[1], parts, 'MOSS – HORTEN');
  buildTicketHouse(parts);
  buildPavilion(parts);
  buildHarbourCrane(parts);
  buildBreakwaters(parts);
  for (const { pose, type } of PARKED_IN_MOSS) {
    const { half, side } = VEHICLE_SIZE[type];
    obstacles.push([pose.x, pose.y, pose.angle, half, side]);
  }
}
