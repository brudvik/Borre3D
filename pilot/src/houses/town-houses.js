/**
 * @file Builds the houses that have files of their own. Close by they have all their details, and from far away
 * they are simple houses in the same colours, so that the town costs little when it is not near.
 */
import { obstacles } from '../core/meshes.js';
import { state } from '../core/state.js';
import { buildBastoy } from '../bastoy/bastoy.js';
import { buildHortenTown } from '../horten/horten-town.js';
import { buildSemb } from '../semb/semb.js';
import { buildTownLandmarks } from '../landmarks/town-landmarks.js';
import { buildSimpleHouses } from './distant-houses.js';
import { ROOF_COLOURS, WALL_COLOURS, flushSharedTiles, sharedTileKey } from './house-types.js';
import { buildHouse } from './house.js';
import { buildTownGardens } from './town-gardens.js';
import { TOWN } from './town-records.js';

/** Metres from the visitor to the middle of a tile where its houses change between simple and detailed. */
const DETAIL_REACH = 620;

/** For each tile: its middle, the detailed meshes and the simple mesh. */
const townTiles = [];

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
      obstacles.push([x, y, angle, length / 2 + 0.35, width / 2 + 0.35]);
      buildHouse(
        {
          ...building,
          name: `${house.id}-${i}`,
          box: [x, y, angle, length, width, building.base, eaves, ridge],
          photoSide: -1,
          photoGable: 1,
          isOld: !!building.isOld,
          isOutbuilding: !!building.isOutbuilding,
        },
        { deep: building.deep, ...building.parts },
        building.walls,
      );
    }
  buildTownGardens();
  buildTownLandmarks();
  buildHortenTown();
  buildBastoy();
  buildSemb();
  const detailed = flushSharedTiles();
  for (const [key, { x, y, houses }] of simple)
    townTiles.push({
      x: x / houses.length,
      y: y / houses.length,
      detailed: detailed.get(key) ?? [],
      simple: buildSimpleHouses(houses, () => false),
    });
  state.randomSeed = seed;
}

/**
 * Shows the details of the tiles that are close to the eyes of the visitor.
 *
 * @param {THREE.Vector3} eyes - where the camera is
 */
export function updateTown(eyes) {
  for (const { x, y, detailed, simple } of townTiles) {
    const isClose = Math.hypot(eyes.x - x, eyes.y, -eyes.z - y) < DETAIL_REACH;
    simple.visible = !isClose;
    for (const mesh of detailed) mesh.visible = isClose;
  }
}
