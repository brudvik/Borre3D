/**
 * @file Houses with one file for each, in `data/aasgaardstrand`, `data/adal`, `data/bastoy`, `data/borre`,
 * `data/falkensten`, `data/granly`, `data/horten`, `data/islands`, `data/karljohansvern`, `data/langgrunn`,
 * `data/moss`, `data/nykirke`, `data/semb` and `data/skoppum`: puts them on the ground, and adds them to the register
 * of houses.
 */
import { isWithin } from '../core/harbour-ground.js';
import { LANDS, SCENE } from '../core/helpers.js';
import { GONE_NUMBERS, STANDING_HOUSES } from '../core/period.js';
import { groundHeight } from '../core/terrain.js';

/** How far the ground floor is above the ground at the highest corner, in metres. */
const STEP_UP = 0.1;

/** How far the floor of a shop is above the street, with the pavement between them, in metres. */
const PAVEMENT_UP = 0.24;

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
 * Height of the floor of a shop: a step above the highest point of the pavement in front of it. In a street on a slope
 * the ground may be higher behind the house.
 *
 * @param {Object} building - from the file of the house, with `street`: `l1`, `l-1`, `g1` or `g-1`
 */
function shopFloor({ box: [x, y, angle, length, width], street }) {
  const side = Number(street.slice(1));
  const heights = [-0.5, -0.25, 0, 0.25, 0.5].map((u) => {
    const [X, Z] =
      street[0] == 'l' ? [u * length, side * (width / 2 + 0.8)] : [side * (length / 2 + 0.8), u * width];
    return groundHeight(
      x + Math.cos(angle) * X + Math.sin(angle) * Z,
      y + Math.sin(angle) * X - Math.cos(angle) * Z,
    );
  });
  return Math.max(...heights) + PAVEMENT_UP;
}

/**
 * Finds the height of the ground floor, and how deep the foundation must go on a slope.
 *
 * @param {Object} building - from the file of the house
 */
function settle(building) {
  const { highest, lowest } = cornerHeights(building.box);
  building.base ??= building.street ? shopFloor(building) : highest + STEP_UP;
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
export const TOWN = STANDING_HOUSES;

// a house that was gone by the day the model shows is not built from the pipeline's list, either
for (const number of GONE_NUMBERS) {
  const entry = DATA.register.findIndex(({ id }) => id == number);
  if (entry < 0) continue;
  const [{ name }] = DATA.register.splice(entry, 1);
  const building = DATA.buildings.findIndex((record) => record.name == name);
  if (building >= 0) DATA.buildings.splice(building, 1);
}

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

/** Metres in a square of the map of buildings, which `isBuilt` looks things up in. */
const BOX_SQUARE = 16;

/** The widest margin that `isBuilt` can be asked about, in metres. */
const WIDEST_MARGIN = 2;

/** The squares of the map that a stretch covers, by their number. */
const squaresOf = (from, to) => {
  const first = Math.floor(from / BOX_SQUARE);
  return Array.from({ length: Math.floor(to / BOX_SQUARE) - first + 1 }, (_, i) => first + i);
};

/** Boxes of the buildings in the files, by the squares they reach into. */
const BOXES_BY_SQUARE = new Map();
for (const box of TOWN.flatMap(({ boxes }) => boxes)) {
  const [x, y, , length, width] = box;
  const reach = Math.hypot(length, width) / 2 + WIDEST_MARGIN;
  for (const i of squaresOf(x - reach, x + reach))
    for (const j of squaresOf(y - reach, y + reach)) {
      const key = `${i},${j}`;
      if (!BOXES_BY_SQUARE.has(key)) BOXES_BY_SQUARE.set(key, []);
      BOXES_BY_SQUARE.get(key).push(box);
    }
}

/**
 * Is a point in or close to one of the buildings in the files?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} margin - metres outside the walls, at most WIDEST_MARGIN
 * @param {number} [least] - leave out what is shorter than this, such as statues, in metres
 */
export function isBuilt(x, y, margin, least = 0) {
  const near = BOXES_BY_SQUARE.get(`${Math.floor(x / BOX_SQUARE)},${Math.floor(y / BOX_SQUARE)}`) ?? [];
  return near.some(([a, b, angle, length, width]) => {
    const [cos, sin, dx, dy] = [Math.cos(angle), Math.sin(angle), x - a, y - b];
    return (
      Math.max(length, width) >= least &&
      Math.abs(dx * cos + dy * sin) < length / 2 + margin &&
      Math.abs(dy * cos - dx * sin) < width / 2 + margin
    );
  });
}

/** Places of simple houses that a file says were not there. */
const REPLACED = TOWN.flatMap(({ replaces = [] }) => replaces);

/** Gardens where the files list the trees themselves: the edge, and the lowest and highest numbers in it. */
const CLEARED = TOWN.flatMap(({ garden }) => garden?.clear ?? []).map((line) => {
  const [xs, ys] = [0, 1].map((axis) => line.map((corner) => corner[axis]));
  return {
    line,
    west: Math.min(...xs),
    east: Math.max(...xs),
    south: Math.min(...ys),
    north: Math.max(...ys),
  };
});

/** Is a point in one of those gardens? */
const isCleared = (x, y) =>
  CLEARED.some(
    ({ line, west, east, south, north }) =>
      x >= west && x <= east && y >= south && y <= north && isWithin(line, x, y),
  );

/** Trees from the measurements of our time that the photos show were not there. */
const GONE_TREES = TOWN.flatMap(({ garden }) => garden?.gone ?? []);

/** The same trees, by the square metres that they may be looked for in. */
const goneIn = new Map();

for (const gone of GONE_TREES)
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1]) {
      const square = `${Math.floor(gone[0]) + i},${Math.floor(gone[1]) + j}`;
      goneIn.set(square, [...(goneIn.get(square) ?? []), gone]);
    }

/** Is this one of the trees that were not there? */
const isGone = (x, y) =>
  !!goneIn.get(`${Math.floor(x)},${Math.floor(y)}`)?.some(([a, b]) => Math.hypot(x - a, y - b) < 0.5);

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

/**
 * May a tree or a bush stand here, or is there a house, or a garden where a file lists them?
 *
 * @param {Array} plant - kind, metres east and north, and height
 */
const mayGrow = ([, x, y]) => !isBuilt(x, y, 1.5) && !isCleared(x, y) && !isGone(x, y);

/** The old oaks that have a place in the open. Where a house stood in the way, the oak is left out. */
SCENE.oldOaks = DATA['old-oaks'].oaks.filter(([x, y]) => !isBuilt(x, y, 0.8));

/** Metres across the squares that the old oaks are found in. The widest crown reaches less far than this. */
const OAK_SQUARE = 40;

/** The old oaks that may reach into each square. */
const oaksNear = new Map();

for (const oak of SCENE.oldOaks)
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1]) {
      const square = `${Math.floor(oak[0] / OAK_SQUARE) + i},${Math.floor(oak[1] / OAK_SQUARE) + j}`;
      if (!oaksNear.has(square)) oaksNear.set(square, []);
      oaksNear.get(square).push(oak);
    }

/**
 * Does a tree or a bush stand so close to an old oak that it is the oak itself, or hidden in its crown?
 *
 * @param {Array} plant - kind, metres east and north, and height
 */
const isInOak = ([, x, y]) =>
  (oaksNear.get(`${Math.floor(x / OAK_SQUARE)},${Math.floor(y / OAK_SQUARE)}`) ?? []).some(
    ([a, b, , crown]) => {
      const reach = crown * 0.3;
      return Math.abs(x - a) < reach && Math.abs(y - b) < reach && Math.hypot(x - a, y - b) < reach;
    },
  );

SCENE.westTrees = SCENE.westTrees.concat(...LANDS.map(({ trees }) => trees));
for (const list of ['westTrees', 'parkTrees', 'trees', 'bushes'])
  SCENE[list] = SCENE[list].filter((plant) => mayGrow(plant) && !isInOak(plant));
// the overgrown slopes of Åsgårdstrand come in a file of their own, and grow where trees of our time are left out
for (const [list, plants] of [
  [SCENE.westTrees, DATA.scrub.trees],
  [SCENE.bushes, DATA.scrub.bushes],
])
  list.push(...plants.filter(([, x, y]) => !isBuilt(x, y, 1.5)));
