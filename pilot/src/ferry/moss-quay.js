/**
 * @file The ferry quay in Moss, beside the canal: quay fronts, the ramp, the long pier with a crane, the breakwater,
 * and parked cars.
 *
 * Places and sizes from the aerial photo of 1960, and the light on the breakwater from a postcard of the harbour. The
 * crane is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { lampGlobe } from '../core/indoor-light.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { BERTHS, QUAY_HEIGHT } from './berths.js';
import { VEHICLE_SIZE } from './lorry-model.js';
import { FERRY_FRONT, buildFerryFront, buildMossStairs, buildMossTowers } from './moss-berth.js';
import { buildMossHouses } from './moss-houses.js';
import {
  GREY_TIMBER,
  QUAY_SIDE,
  QUAY_TOP,
  buildQuayEdge,
  buildTimberPier,
  placeBollard,
} from './quay-parts.js';
import { BERTH_LAMPS, buildBerth } from './ramp.js';

/** The fronts of the quays, with the water on the left of each line. */
const MOSS_FRONTS = [
  // along the canal
  [
    [11420.8, 4719.5],
    [11420.6, 4829],
  ],
  // from the end of the pier to the ferry
  [
    [11479.5, 4587],
    [11448, 4602.5],
    [11433.2, 4610.6],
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

/** The concrete arm west of the ramp, corner by corner. */
const GUIDE_ARM = [
  [11420.2, 4709],
  [11419.2, 4706.8],
  [11418.9, 4702.4],
  [11420.4, 4702.3],
  [11422.2, 4705.4],
  [11422.2, 4709],
];

/** The concrete between the ramp and the pavilion. */
const PAVED_CORNER = [
  [11428.9, 4716.5],
  [11428.9, 4708.3],
  [11431.4, 4706.2],
  [11433.1, 4702.9],
  [11434.8, 4702.9],
  [11434.8, 4716.5],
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
  [11486.6, 4687.2, 1.5, 'van', '#7d8a7a'],
].map(([x, y, angle, type, colour]) => ({
  type,
  colour,
  pose: { x, y, z: QUAY_HEIGHT - 0.06, angle, tilt: 0 },
}));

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
  const white = paint('#e6e2d6', { kind: 1 });
  // a small white tower with a pointed roof, and a round one
  const tower = createBuilder(11374.4, 4553.5, QUAY_HEIGHT, 1.559, parts);
  tower.box(2.1, 3.3, 2.1, white, 0, 0, 0);
  tower.box(2.5, 0.12, 2.5, white, 0, 3.3, 0);
  tower.add(new THREE.ConeGeometry(1.75, 1.15, 4), paint('#b9b7ae', { kind: 3 }), 0, 3.98, 0, 0, Math.PI / 4);
  tower.box(0.07, 1.3, 0.07, white, 0, 4.4, 0);
  tower.box(0.05, 0.75, 0.75, paint('#2f363b', { roughness: 0.2 }), -1.06, 2.1, 0);
  tower.add(new THREE.SphereGeometry(0.2, 12, 10), lampGlobe(BERTH_LAMPS), -1.15, 2.48, 0);
  tower.obstruct(0, 0, 1.35, 1.35);
  const light = createBuilder(11453.6, 4319.6, QUAY_HEIGHT, 0, parts);
  light.add(new THREE.CylinderGeometry(0.5, 0.75, 3.6, 16), white, 0, 1.8, 0);
  light.add(new THREE.CylinderGeometry(0.68, 0.68, 0.12, 16), white, 0, 3.66, 0);
  light.add(new THREE.CylinderGeometry(0.36, 0.36, 0.7, 14), lampGlobe(BERTH_LAMPS), 0, 4.05, 0);
  light.add(new THREE.ConeGeometry(0.5, 0.4, 16), paint('#9a2f28'), 0, 4.6, 0);
  light.obstruct(0, 0, 0.8, 0.8);
}

/**
 * The concrete arm west of the ramp that leads the ship in, the paved corner east of it, and the two piles in the water
 * west of the ship.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildGuideArm(parts) {
  const [x, y] = [11421, 4705];
  const build = createBuilder(x, y, 0, 0, parts);
  const cast = (outline, depth, top) => {
    const shape = new THREE.Shape(outline.map((point) => new THREE.Vector2(point[0] - x, point[1] - y)));
    const solid = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    build.add(solid, QUAY_TOP, 0, top - depth, 0, -Math.PI / 2);
  };
  cast(GUIDE_ARM, QUAY_HEIGHT + 2.6, QUAY_HEIGHT);
  cast(PAVED_CORNER, 0.3, QUAY_HEIGHT + 0.015);
  const middle = [11431.9, 4710];
  addFloor({ at: middle, angle: 0, half: [2.9, 6.5], heights: [QUAY_HEIGHT, QUAY_HEIGHT], along: 'x' });
  for (const [dx, high] of [
    [0, 3.9],
    [1.2, 4.5],
  ]) {
    const pile = createBuilder(11412.2 + dx, 4671.6, 0, 0, parts);
    pile.add(new THREE.CylinderGeometry(0.2, 0.24, high + 2.6, 10), GREY_TIMBER, 0, (high - 2.6) / 2, 0);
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
  buildQuayEdge(FERRY_FRONT, parts, { hasBeam: false, hasPosts: false });
  buildFerryFront(parts);
  buildGuideArm(parts);
  buildBerth(BERTHS[1], parts, { raiseTowers: buildMossTowers, raiseStairs: buildMossStairs });
  buildMossHouses(parts);
  buildHarbourCrane(parts);
  buildBreakwaters(parts);
  for (const { pose, type } of PARKED_IN_MOSS) {
    const { half, side } = VEHICLE_SIZE[type];
    obstacles.push([pose.x, pose.y, pose.angle, half, side]);
  }
}
