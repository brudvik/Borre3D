/**
 * @file Builds the houses that have files of their own. Close by they have all their details, and from far away
 * they are simple houses in the same colours, so that the town costs little when it is not near.
 */
import { obstacles } from '../core/meshes.js';
import { state } from '../core/state.js';
import { keepStill } from '../core/still-things.js';
import { buildBastoy } from '../bastoy/bastoy.js';
import { buildBrewery } from '../brewery/brewery.js';
import { buildHortenTown } from '../horten/horten-town.js';
import { buildSemb } from '../semb/semb.js';
import { buildGranly } from '../granly/granly.js';
import { buildIslands } from '../islands/islands.js';
import { buildNavalBase } from '../karljohansvern/naval-base.js';
import { buildLanggrunn } from '../langgrunn/langgrunn.js';
import { buildSkoppum } from '../skoppum/skoppum.js';
import { buildTownLandmarks } from '../landmarks/town-landmarks.js';
import { buildSimpleHouses } from './distant-houses.js';
import { ROOF_COLOURS, WALL_COLOURS, flushSharedTiles, sharedTileKey } from './house-types.js';
import { buildHouse } from './house.js';
import { DETAIL_REACH, buildWhenNear, finishPlan, planTile } from './nearby-houses.js';
import { buildTownGardens } from './town-gardens.js';
import { TOWN } from './town-records.js';

/**
 * Can a building wait until the visitor is near? Shops have signs, goods and lamps, houses with rooms have doors, and
 * what is drawn by hand is built together with the rest of the place.
 *
 * @param {Object} building - from the file of the house
 */
const canWait = ({ drawn, parts }) => !drawn && !parts?.fronts && !parts?.holes;

/**
 * Plans the tiles where all houses can wait.
 */
function planTiles() {
  const waits = new Map();
  for (const building of TOWN.flatMap(({ buildings }) => buildings)) {
    if (building.drawn && building.drawn != 'near') continue;
    const key = sharedTileKey(...building.box);
    waits.set(key, (waits.get(key) ?? true) && canWait(building));
  }
  for (const [key, isWaiting] of waits) if (isWaiting) planTile(key);
}

/**
 * The house as a simple one, in the form of SCENE.farHouses.
 *
 * @param {Object} building - from the file of the house
 */
function simplify({ box, wall, roof, shape, isOutbuilding, parts = {} }) {
  const [x, y, angle, length, width, , ridge] = box;
  const walls = parts.wallColour ?? WALL_COLOURS[wall]?.[0] ?? wall;
  const use = isOutbuilding ? undefined : 'house';
  return [
    ...[x, y, angle, length, width, 100],
    ridge,
    walls,
    shape == 'flat' ? 'flat' : (ROOF_COLOURS[roof] ?? roof),
    use,
  ];
}

/**
 * Builds the houses. Those that are drawn by hand in `landmarks/` and `horten/` have `drawn` in their file. With
 * `near`, they are drawn into the shared tiles and need a simple house for far away, like the others.
 */
export function buildTown() {
  // what is built after this must look the same as before
  const seed = state.randomSeed;
  const simple = new Map();
  planTiles();
  for (const house of TOWN)
    for (const [i, building] of house.buildings.entries()) {
      if (building.drawn && building.drawn != 'near') continue;
      const [x, y, angle, length, width, eaves, ridge] = building.box;
      const key = sharedTileKey(x, y);
      if (!simple.has(key)) simple.set(key, { x: 0, y: 0, houses: [] });
      const tile = simple.get(key);
      tile.houses.push(simplify(building));
      tile.x += x;
      tile.y += y;
      if (building.drawn) continue;
      // a house with holes has a room to enter, and its own file tells what stops the visitor
      if (!building.parts?.holes) obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
      const record = {
        ...building,
        name: `${house.id}-${i}`,
        box: [x, y, angle, length, width, building.base, eaves, ridge],
        photoSide: -1,
        photoGable: 1,
        isOld: !!building.isOld,
        isOutbuilding: !!building.isOutbuilding,
      };
      const parts = { deep: building.deep, ...building.parts };
      buildWhenNear(key, () => buildHouse(record, parts, building.walls));
    }
  buildTownGardens();
  buildTownLandmarks();
  buildHortenTown();
  buildBrewery();
  buildBastoy();
  buildSemb();
  buildLanggrunn();
  buildGranly();
  buildSkoppum();
  buildNavalBase();
  buildIslands();
  const middles = new Map();
  for (const [key, { x, y, houses }] of simple) {
    const middle = new THREE.Vector3(x / houses.length, 0, -y / houses.length);
    middles.set(key, middle);
    const thing = keepStill(
      buildSimpleHouses(houses, () => false),
      { middle, farther: DETAIL_REACH },
    );
    finishPlan(key, middle, thing);
  }
  flushSharedTiles((key) => (middles.has(key) ? { middle: middles.get(key), nearer: DETAIL_REACH } : {}));
  state.randomSeed = seed;
}
