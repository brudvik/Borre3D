/**
 * @file Houses with one file for each, in `data/aasgaardstrand`, `data/borre`, `data/horten` and `data/moss`:
 * puts them on the ground, and adds them to the register of houses.
 */
import { isWithin } from '../core/harbour-ground.js';
import { SCENE } from '../core/helpers.js';
import { groundHeight } from '../core/terrain.js';

/** How far the ground floor is above the ground at the highest corner, in metres. */
const STEP_UP = 0.1;

/**
 * Height of the ground at the highest and the lowest corner of a building.
 *
 * @param {number[]} box - x, y, angle, length and width
 * @returns {{highest: number, lowest: number}} metres above sea level
 */
export function cornerHeights([x, y, angle, length, width]) {
  const [cos, sin] = [Math.cos(angle) / 2, Math.sin(angle) / 2];
  const heights = [-1, 1].flatMap((a) =>
    [-1, 1].map((b) =>
      groundHeight(x + cos * a * length - sin * b * width, y + sin * a * length + cos * b * width),
    ),
  );
  return { highest: Math.max(...heights), lowest: Math.min(...heights) };
}

/**
 * Finds the height of the ground floor, and how deep the foundation must go on a slope.
 *
 * @param {Object} building - from the file of the house
 */
function settle(building) {
  const { highest, lowest } = cornerHeights(building.box);
  building.base ??= highest + STEP_UP;
  building.deep = Math.max(1.4, building.base - lowest + 0.6);
}

/**
 * A greenhouse as a box in the register.
 *
 * @param {number[]} a - the middle of one end
 * @param {number[]} b - the middle of the other end
 * @param {number} width - metres
 */
function glasshouseBox(a, b, width) {
  const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  return [x, y, Math.atan2(dy, dx), Math.hypot(dx, dy), width, groundHeight(x, y), 3];
}

/**
 * Lets the building from a file take the place of the one in `buildings.json`. The record stays in the list, for the
 * shadow on the ground and the things in the garden, but it is not built.
 *
 * @param {string} name - in buildings.json
 * @param {Object} building - from the file of the house
 */
function replaceBuilding(name, { box, base }) {
  const record = DATA.buildings.find((building) => building.name == name);
  if (!record) return;
  const [x, y, angle, length, width, eaves, ridge] = box;
  record.box = [x, y, angle, length, width, base, eaves, ridge];
  record.hasOwnFile = true;
}

/** The records from the files, with their buildings on the ground. */
export const TOWN = DATA.town;

for (const house of TOWN) {
  house.buildings.forEach(settle);
  house.boxes = house.buildings.map(({ box: [x, y, angle, length, width, , ridge], base }) => [
    ...[x, y, angle, length, width],
    base,
    ridge,
  ]);
  // what stands in the garden can be clicked, too
  for (const [a, b, width] of house.garden?.glasshouses ?? []) house.boxes.push(glasshouseBox(a, b, width));
  house.name = house.id;
  const older = DATA.register.findIndex(({ id }) => id == house.id);
  if (older < 0) DATA.register.push(house);
  else {
    replaceBuilding(DATA.register[older].name, house.buildings[0]);
    DATA.register[older] = house;
  }
}

/**
 * Is a point in or close to one of the buildings in the files?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} margin - metres outside the walls
 */
function isBuilt(x, y, margin) {
  return TOWN.some(({ boxes }) =>
    boxes.some(([a, b, angle, length, width]) => {
      const [cos, sin, dx, dy] = [Math.cos(angle), Math.sin(angle), x - a, y - b];
      return (
        Math.abs(dx * cos + dy * sin) < length / 2 + margin &&
        Math.abs(dy * cos - dx * sin) < width / 2 + margin
      );
    }),
  );
}

/** Places of simple houses that a file says were not there. */
const REPLACED = TOWN.flatMap(({ replaces = [] }) => replaces);

/** Edges of gardens where the files list the trees themselves. */
const CLEARED = TOWN.flatMap(({ garden }) => garden?.clear ?? []);

/** Metres between a simple house and the place in a file that means it. */
const SAME_PLACE = 1.5;

// a house with a file of its own takes the place of the simple one, and trees do not grow through its walls
SCENE.farHouses = SCENE.farHouses.filter(
  ([x, y, angle, length, width]) =>
    !isBuilt(x, y, 1) &&
    !REPLACED.some(([a, b]) => Math.hypot(x - a, y - b) < SAME_PLACE) &&
    !TOWN.some(({ boxes }) =>
      boxes.some(([a, b]) => {
        const [cos, sin, dx, dy] = [Math.cos(angle), Math.sin(angle), a - x, b - y];
        return Math.abs(dx * cos + dy * sin) < length / 2 && Math.abs(dy * cos - dx * sin) < width / 2;
      }),
    ),
);
for (const list of ['westTrees', 'parkTrees', 'trees', 'bushes'])
  SCENE[list] = SCENE[list].filter(
    ([, x, y]) => !isBuilt(x, y, 1.5) && !CLEARED.some((line) => isWithin(line, x, y)),
  );
