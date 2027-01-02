/**
 * @file The promenade in Horten: a low wall with chains towards the water, a walk, a lawn with trees, flower beds and
 * red benches, and the wide street with lanes where cars wait for the ferry.
 *
 * It follows two postcards in colour, from about 1958 and from 1965 (Normann). The aerial photo of 18 May 1964 shows
 * the row of young trees, and the opening in the wall and in the lawn where one goes out on the pier.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { SCENE } from '../core/helpers.js';
import { headlights } from '../outdoors/car-model.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { QUAY_SIDE, QUAY_TOP, TARRED_TIMBER, hangChain } from './quay-parts.js';

/** The edge towards the water, from south to north. The water is on the right. */
const PROMENADE_EDGE = [
  [1878, 3320.7],
  [1886, 3332],
  [1899, 3350],
  [1908, 3358.5],
  [1925, 3380],
  [1930, 3386.4],
];

/** The middle of the street, from south to north, and the lanes: how many, and how wide. */
export const LANE_STREET = {
  line: [
    [1865, 3330],
    [1896, 3368.8],
    [1927.5, 3408],
    [1946, 3431],
  ],
  lanes: 6,
  wide: 2.7,
};

/** Height of the walk along the water. */
const WALK_HEIGHT = 2.06;

/** Metres from the wall to the middle of the lawn, and half the width of the lawn. */
const LAWN = { middle: 4.6, half: 1.55 };

/** Where one goes out on the pier: metres east and north, and half the width of the opening. */
const PIER_ENTRANCE = { at: [1902.4, 3352.4], half: 4.3 };

/**
 * Is a point of the wall at the entrance to the pier?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} [room] - metres to keep free beside it
 */
const isPierEntrance = (x, y, room = 0) =>
  Math.hypot(x - PIER_ENTRANCE.at[0], y - PIER_ENTRANCE.at[1]) < PIER_ENTRANCE.half + room;

/**
 * A bench of red planks on an iron frame.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction along the bench; one sits looking to its right
 * @param {Map} parts - materials and geometries of the harbour
 */
function placeRedBench(x, y, angle, parts) {
  const build = createBuilder(x, y, WALK_HEIGHT, angle, parts);
  const red = paint('#b03a2c', { roughness: 0.6 });
  for (const Z of [0, 0.15, 0.3]) build.box(1.9, 0.04, 0.12, red, 0, 0.43, Z);
  for (const Y of [0.6, 0.78]) build.box(1.9, 0.12, 0.04, red, 0, Y, -0.12, -0.12);
  for (const X of [-0.75, 0.75]) {
    build.box(0.06, 0.92, 0.06, TARRED_TIMBER, X, 0, -0.1);
    build.box(0.06, 0.43, 0.06, TARRED_TIMBER, X, 0, 0.32);
  }
  obstacles.push([x, y, angle, 1, 0.4]);
}

/**
 * A lamp post of steel with an arm to each side.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} angle - direction of the street
 * @param {Map} parts - materials and geometries of the harbour
 */
function placeDoubleLamp(x, y, angle, parts) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, parts);
  const steel = paint('#9aa5a3', { roughness: 0.5, metalness: 0.3 });
  build.add(new THREE.CylinderGeometry(0.06, 0.11, 7.4, 10), steel, 0, 3.7, 0);
  for (const side of [-1, 1]) {
    build.box(0.07, 0.07, 1.5, steel, 0, 7.45, side * 0.7, side * -0.22);
    build.box(0.2, 0.12, 0.75, steel, 0, 7.62, side * 1.7, side * -0.12);
    build.box(0.16, 0.05, 0.6, headlights, 0, 7.57, side * 1.7, side * -0.12);
  }
  obstacles.push([x, y, 0, 0.25, 0.25]);
}

/**
 * The wall, the walk and the lawn.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function buildWalk(parts) {
  const gravel = paint('#aaa393', { kind: 4 });
  const lawn = paint('#56702f');
  const iron = paint('#2f3030', { metalness: 0.3, roughness: 0.6 });
  walkAlong(
    PROMENADE_EDGE,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, WALK_HEIGHT, angle, parts);
      // Z is to the right, where the water is
      const isOpen = isPierEntrance(x, y);
      build.box(long + 0.3, isOpen ? 4 : 4.4, 0.42, QUAY_SIDE, 0, -4.05, 0);
      build.box(long + 0.3, 0.3, 2.9, gravel, 0, -0.3, -1.6);
      if (isOpen) build.box(long + 0.3, 0.3, 3.5, gravel, 0, -0.3, -LAWN.middle - 0.1);
      else {
        build.box(long + 0.3, 0.1, 0.52, QUAY_TOP, 0, 0.35, 0);
        build.box(0.07, 0.5, 0.07, iron, -long / 2, 0.45, 0);
        build.add(new THREE.SphereGeometry(0.065, 8, 6), iron, -long / 2, 0.97, 0);
        hangChain(build, long, 0.88, 0, 0.26);
        build.box(long + 0.3, 0.34, 2 * LAWN.half, lawn, 0, -0.28, -LAWN.middle);
        for (const Z of [-LAWN.middle + LAWN.half, -LAWN.middle - LAWN.half - 0.08])
          build.box(long + 0.3, 0.36, 0.16, QUAY_TOP, 0, -0.29, Z);
      }
      const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
      addFloor({
        at: [x - sin * 3.1, y + cos * 3.1],
        angle,
        half: [long / 2 + 0.15, 3.1],
        heights: [WALK_HEIGHT, WALK_HEIGHT],
        along: 'x',
      });
      if (!isOpen) obstacles.push([x, y, angle, long / 2 + 0.1, 0.35]);
    },
    2.8,
  );
}

/**
 * Trees, flower beds, benches and lamps along the walk.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function furnishWalk(parts) {
  const soil = paint('#4b3a2c', { kind: 4 });
  const flowers = ['#b3352c', '#c94a34', '#8f2b2a'].map((colour) => paint(colour));
  const [leaves, shrub] = [paint('#4c6a2d'), paint('#3f5a2b', { kind: 4 })];
  let number = 0;
  walkAlong(
    PROMENADE_EDGE,
    (x, y, long, angle) => {
      number++;
      const inland = (out, along = 0) => [
        x - Math.sin(angle) * out + Math.cos(angle) * along,
        y + Math.cos(angle) * out + Math.sin(angle) * along,
      ];
      if (isPierEntrance(x, y, 1.5)) return;
      // young trees, kept round
      SCENE.westTrees.push(['streetTree', ...inland(LAWN.middle - 0.2), 3.6 + (number % 3) * 0.3]);
      const build = createBuilder(...inland(LAWN.middle, long / 2), WALK_HEIGHT, angle, parts);
      build.box(5.4, 0.1, 0.8, soil, 0, 0.03, 0.35);
      for (let i = 0; i < 112; i++) {
        const [X, Z] = [((i % 38) - 18.5) * 0.138, 0.35 + ((i % 3) - 1) * 0.23 + Math.sin(i * 5) * 0.06];
        const isLeaf = i % 5 > 2;
        const size = isLeaf ? 0.12 : 0.085;
        const cover = isLeaf ? leaves : flowers[(i * 7) % 3];
        build.add(new THREE.IcosahedronGeometry(size, 0), cover, X, isLeaf ? 0.13 : 0.24, Z, i, i * 2, 0);
      }
      // low shrubs at the foot of the tree
      for (let i = 0; i < 7; i++) {
        const [X, Z] = [-long / 2 + Math.cos(i * 2.4) * 0.62, 0.1 + Math.sin(i * 2.4) * 0.5];
        build.add(new THREE.IcosahedronGeometry(0.24 + (i % 3) * 0.06, 1), shrub, X, 0.24, Z, i, i, 0);
      }
      // the benches stand on the walk with their backs to the lawn
      if (number % 2) placeRedBench(...inland(2.75, 1.6), angle, parts);
      if (number % 2) placeRedBench(...inland(2.75, -1.4), angle, parts);
      if (number % 3 == 2) placeDoubleLamp(...inland(LAWN.middle + LAWN.half + 0.7, long / 2), angle, parts);
    },
    8,
  );
}

/**
 * Paints the lanes on the street.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function paintLanes(parts) {
  const { line, lanes, wide } = LANE_STREET;
  const yellow = paint('#c9a13b', { roughness: 0.8 });
  walkAlong(
    line,
    (x, y, long, angle) => {
      for (let i = 0; i <= lanes; i++) {
        const out = (i - lanes / 2) * wide;
        const [px, py] = [x + Math.sin(angle) * out, y - Math.cos(angle) * out];
        const at = (along) => groundHeight(px + Math.cos(angle) * along, py + Math.sin(angle) * along);
        const [low, high] = [at(-long / 2), at(long / 2)];
        const build = createBuilder(px, py, (low + high) / 2 + 0.012, angle, parts);
        build.box(long + 0.02, 0.012, 0.1, yellow, 0, 0, 0, 0, 0, Math.atan2(high - low, long));
      }
    },
    2.5,
  );
}

/**
 * Signs: where cars wait, where the bus to Larvik stops, and parking.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function placeQuaySigns(parts) {
  const [x, y] = [1877.2, 3327.6];
  const build = createBuilder(x, y, groundHeight(x, y), 0.9, parts);
  const blue = paint('#2c5f94', { roughness: 0.5 });
  // the post has bands of blue and white
  for (let i = 0; i < 8; i++) build.box(0.085, 0.37, 0.085, i % 2 ? whitePaint : blue, 0, i * 0.37, 0);
  build.box(0.55, 0.75, 0.05, blue, 0, 2.1, 0.06);
  build.box(0.09, 0.5, 0.02, whitePaint, -0.1, 2.22, 0.09);
  for (const Y of [2.42, 2.64]) build.box(0.24, 0.08, 0.02, whitePaint, 0, Y, 0.09);
  build.box(0.09, 0.28, 0.02, whitePaint, 0.12, 2.43, 0.09);
  // a litter bin of sheet metal on the post
  const bin = paint('#8d918f', { metalness: 0.3, roughness: 0.6 });
  build.add(new THREE.CylinderGeometry(0.19, 0.15, 0.5, 12, 1, true), bin, 0, 0.75, 0.25);
  build.add(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12), bin, 0, 0.52, 0.25);
  obstacles.push([x, y, 0, 0.2, 0.2]);
}

/**
 * Builds the promenade.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildPromenade(parts) {
  buildWalk(parts);
  furnishWalk(parts);
  paintLanes(parts);
  placeQuaySigns(parts);
}
