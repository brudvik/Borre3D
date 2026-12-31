/**
 * @file High grass, cow parsley and nettles along the roads to Steinbrygga and to Skoppum and at the foot of the
 * stone walls, and lyme grass at the beach.
 *
 * The aerial photo of 18 May 1964 shows where it was high and rough beside the road (pipeline/config/verges.json).
 * Which plants grew there is assumed: those that are common in such places, in the middle of May.
 */
import { LANDS, SCENE } from '../core/helpers.js';
import { walkAlong } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { surfaceAt } from '../sound/ground-surface.js';
import { isWallOpening } from '../outdoors/fences.js';
import { isFree } from '../visitor/collision.js';

/** What grows in each kind of place, with the share of each, and how high it is. `straw` is from last year. */
const VERGE_MIXES = {
  verge: { shares: { tallGrass: 0.62, straw: 0.2, cowParsley: 0.11, nettle: 0.07 }, high: 0.8 },
  rough: { shares: { tallGrass: 0.42, straw: 0.32, cowParsley: 0.1, nettle: 0.16 }, high: 1 },
  edge: { shares: { tallGrass: 0.7, straw: 0.2, cowParsley: 0.1 }, high: 0.75 },
  meadow: { shares: { tallGrass: 0.74, straw: 0.26 }, high: 0.65 },
  wall: { shares: { tallGrass: 0.68, straw: 0.16, nettle: 0.1, cowParsley: 0.06 }, high: 0.9 },
  shore: { shares: { lyme: 0.66, straw: 0.2, tallGrass: 0.14 }, high: 0.9 },
};

/** Metres from the visitor where these plants are too small to be seen. */
const VERGE_SIGHT = 130;

/** Random numbers of its own, so that nothing else in the village moves. */
const vergeRandom = createRandom(180564);

/**
 * Puts one plant at a place, unless something else is there. They stand in clumps, with lower grass between them.
 *
 * @param {Array[]} plants - receives the name, metres east and north, and the size
 * @param {string} place - from VERGE_MIXES
 * @param {number} x - metres east
 * @param {number} y - metres north
 * @param {boolean} [isClear] - true when it is known that nothing else is there
 */
function putPlant(plants, place, x, y, isClear = false) {
  const { shares, high } = VERGE_MIXES[place];
  const clump = Math.sin(x * 0.43 + y * 0.31) + Math.sin(x * 1.1 - y * 0.83) * 0.6;
  // the same kinds stand together
  let share = (vergeRandom() + Math.sin(x * 0.21 - y * 0.37) * 0.5 + 0.5) / 2;
  const name = Object.keys(shares).find((kind) => (share -= shares[kind]) < 0) ?? 'tallGrass';
  const size = high * (0.72 + clump * 0.16 + vergeRandom() * 0.4);
  if (surfaceAt(x, y) == 'grass' && (isClear || isFree(x, y))) plants.push([name, x, y, size]);
}

/**
 * Plants a strip along a line.
 *
 * @param {Array[]} plants - as in putPlant
 * @param {Object} strip - from data/verges.json or the file of a land: line, reach from it in metres, spacing, and
 *   whether both sides
 */
function plantStrip(plants, { line, reach: [near, far], bothSides, plants: place, spacing }) {
  for (let i = 1; i < line.length; i++) {
    const [[x1, y1], [x2, y2]] = [line[i - 1], line[i]];
    const long = Math.hypot(x2 - x1, y2 - y1);
    const count = long / spacing;
    for (const side of bothSides ? [-1, 1] : [1])
      for (let k = vergeRandom(); k < count; k++) {
        const [along, out] = [k / count, side * (near + vergeRandom() * (far - near))];
        putPlant(
          plants,
          place,
          x1 + (x2 - x1) * along - ((y2 - y1) / long) * out,
          y1 + (y2 - y1) * along + ((x2 - x1) / long) * out,
        );
      }
  }
}

/**
 * Is a point inside an outline?
 *
 * @param {number[][]} outline - corners
 * @param {number} x - metres east
 * @param {number} y - metres north
 */
function isInOutline(outline, x, y) {
  let isInside = false;
  outline.forEach(([x1, y1], i) => {
    const [x2, y2] = outline[(i + 1) % outline.length];
    if (y1 > y != y2 > y && x < x1 + ((x2 - x1) * (y - y1)) / (y2 - y1)) isInside = !isInside;
  });
  return isInside;
}

/**
 * Plants a rough place all over.
 *
 * @param {Array[]} plants - as in putPlant
 * @param {Object} place - from data/verges.json: outline, spacing and kind
 */
function plantOutline(plants, { outline, plants: place, spacing }) {
  const [xs, ys] = [0, 1].map((axis) => outline.map((corner) => corner[axis]));
  for (let x = Math.min(...xs); x < Math.max(...xs); x += spacing)
    for (let y = Math.min(...ys); y < Math.max(...ys); y += spacing) {
      const [a, b] = [x + (vergeRandom() - 0.5) * spacing * 1.4, y + (vergeRandom() - 0.5) * spacing * 1.4];
      if (isInOutline(outline, a, b)) putPlant(plants, place, a, b);
    }
}

/**
 * Plants the foot of a stone wall, where the scythe does not reach. Nothing grows in its openings.
 *
 * @param {Array[]} plants - as in putPlant
 * @param {number[][]} line - the middle of the wall
 */
function plantFootOfWall(plants, line) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      if (isFree(x, y) || isWallOpening(x, y)) return;
      for (const side of [-1, 1]) {
        const beside = (out) => [x - Math.sin(angle) * out * side, y + Math.cos(angle) * out * side];
        if (isFree(...beside(1.2))) putPlant(plants, 'wall', ...beside(0.46 + vergeRandom() * 0.25), true);
      }
    },
    0.55,
  );
}

/**
 * Lets the grass grow high along the roads. Called when everything else is built, so that nothing grows through it.
 */
export function plantVerges() {
  const plants = [];
  for (const strip of [...DATA.verges.strips, ...LANDS.flatMap(({ verges }) => verges)])
    plantStrip(plants, strip);
  for (const place of DATA.verges.rough) plantOutline(plants, place);
  for (const line of [...SCENE.stoneWalls, ...SCENE.parkWalls]) plantFootOfWall(plants, line);
  growPlants(plants, VERGE_SIGHT, 0.12);
}
