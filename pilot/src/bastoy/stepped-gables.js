/**
 * @file The six stepped gables of brick along the church on Bastøy, each with a tall window and a small roof behind it.
 */
import { paint } from '../core/materials.js';
import { archOutline, reveal } from '../church/rooms/church-shapes.js';
import { archedGlass } from './arched-window.js';
import { BRICKWORK, createFront } from './brickwork.js';
import { ARCHED_WINDOWS, LONG_HOUSE, STEPPED_GABLES } from './school-church-plan.js';
import { SCHOOL_SKIN } from './school-church-walls.js';

/** How far the gables stand out from the wall. */
const STANDS_OUT = 0.16;

/** Half the width and the upper edge of each step, from below. */
const GABLE_STEPS = [
  [2, 8.95],
  [1.66, 9.55],
  [1.33, 10.15],
  [1, 10.75],
  [0.67, 11.3],
  [0.34, 11.95],
];

/** The lower edge, and the ridge and half the width of the roof behind. */
export const GABLE_EDGES = { low: 5.15, ridge: 10.7, half: 1.85, eaves: 8.75 };

/**
 * One gable.
 *
 * @param {Object} front - from createFront, for the long wall
 * @param {number} u - its middle
 * @param {THREE.Material} glass - glass of the church
 */
function raiseSteppedGable(front, u, glass) {
  const { build, at, out } = front;
  const { brick, white } = SCHOOL_SKIN;
  const { low } = GABLE_EDGES;
  const window = ARCHED_WINDOWS.side;
  const hole = archOutline(u, window.half, window.low, window.spring, window.top);
  const sides = (e) =>
    GABLE_STEPS.flatMap(([half, top], i) => [
      [u + e * half, i ? GABLE_STEPS[i - 1][1] : low],
      [u + e * half, top],
    ]);
  const outline = [...sides(1), ...sides(-1).reverse()];
  front.plate(brick, outline, [hole], STANDS_OUT);
  front.plate(brick, [...sides(1).slice(1), ...sides(-1).reverse().slice(0, -1)], [hole], -0.2);
  build.add(reveal('l', at + out * STANDS_OUT, outline, at - out * 0.2, outline), brick, 0, 0, 0);
  build.add(reveal('l', at + out * STANDS_OUT, hole, at - out * 0.1, hole), brick, 0, 0, 0);
  archedGlass(front, { u, ...window }, { glass, bars: 0.4, at: -0.1 });
  // slabs on the steps, consoles under the gable, and iron anchors
  const slab = paint('#6a4a3f', { side: 2 });
  for (const [i, [half, top]] of GABLE_STEPS.entries()) {
    const inner = GABLE_STEPS[i + 1]?.[0] ?? 0;
    for (const e of [-1, 1])
      front.box(slab, u + (e * (half + inner)) / 2, top, half - inner + 0.06, 0.07, 0.52, -0.31);
  }
  front.box(BRICKWORK.brick, u, window.low - 0.14, 2 * window.half + 0.3, 0.14, 0.12, STANDS_OUT);
  for (const v of [-1.75, -1.25, 1.25, 1.75]) front.box(brick, u + v, low - 0.22, 0.24, 0.24, STANDS_OUT);
  const iron = paint('#2a2523');
  for (const e of [-1, 1]) {
    front.box(iron, u + e * 1.35, 7.7, 0.06, 0.8, 0.05, STANDS_OUT);
    front.box(iron, u + e * 1.35, 8.05, 0.34, 0.06, 0.05, STANDS_OUT);
  }
  // the round opening high up
  const disc = new THREE.CylinderGeometry(0.33, 0.33, 0.06, 24);
  build.add(disc, white, u, 10.02, at + out * (STANDS_OUT + 0.02), Math.PI / 2);
  front.box(iron, u, 9.86, 0.1, 0.32, 0.03, STANDS_OUT + 0.045);
}

/**
 * The roof behind a gable, and its two small side walls.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} u - the middle of the gable
 * @param {number} out - 1 in the east, and -1 in the west
 * @param {THREE.Material} slate - material of the roof
 */
function coverSteppedGable(build, u, out, slate) {
  const { half: wall, eaves: low, ridge: top } = LONG_HOUSE;
  const { ridge, half, eaves } = GABLE_EDGES;
  // metres from the middle of the house to where the main roof is this high
  const meets = (y) => ((top - y) / (top - low)) * wall;
  const z = out * (wall - 0.2);
  for (const e of [-1, 1]) {
    build.face(
      slate,
      [u, ridge, z],
      [u + e * half, eaves, z],
      [u + e * half, eaves, out * (meets(eaves) - 0.1)],
      [u, ridge, out * (meets(ridge) - 0.1)],
    );
    build.face(
      SCHOOL_SKIN.brick,
      [u + e * half, low - 0.2, z],
      [u + e * half, eaves, z],
      [u + e * half, eaves, out * meets(eaves)],
    );
  }
}

/**
 * Raises the six gables with their windows and roofs.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} glass - glass of the church
 * @param {THREE.Material} slate - material of the roofs
 */
export function raiseSteppedGables(build, glass, slate) {
  for (const out of [-1, 1]) {
    const front = createFront(build, 'l', out * LONG_HOUSE.half, out);
    for (const u of STEPPED_GABLES) {
      raiseSteppedGable(front, u, glass);
      coverSteppedGable(build, u, out, slate);
    }
  }
}
