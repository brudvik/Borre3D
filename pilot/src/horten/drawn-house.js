/**
 * @file What the hand-drawn houses in Horten have in common.
 */
import { createBuilder } from '../core/builder.js';
import { wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { sharedTile } from '../houses/house-types.js';
import { TOWN } from '../houses/town-records.js';
import { STONE } from '../shading/masonry.js';

/**
 * Starts a hand-drawn house: the builder and the measures from its file, in the form that the street fronts use.
 * The builder puts its parts among those of the neighbours, so it is never to be finished: that would take their parts,
 * too.
 *
 * @param {string} id - number of the house
 * @param {number} [index] - which of its buildings
 */
export function startHouse(id, index = 0) {
  const building = TOWN.find((house) => house.id == id).buildings[index];
  const [x, y, angle, length, width, eaves, ridge] = building.box;
  const build = createBuilder(x, y, building.base, angle, sharedTile(x, y));
  return {
    ...{ build, length, width, eaves, ridge },
    deep: building.deep,
    box: [x, y, angle, length, width, building.base],
    halfWidth: width / 2,
    wallMat: paint(building.wall, { kind: 5, side: 2 }),
    roofMat: paint(building.roof, { kind: building.shape == 'flat' ? 5 : 3, side: 2 }),
    trim: whitePaint,
    frameMat: whitePaint,
    darkMat: paint('#24262a'),
  };
}

/**
 * Walls, foundation and a flat roof with a low edge.
 *
 * @param {Object} house - from startHouse
 * @param {THREE.Material} coping - on top of the walls
 */
export function boxHouse({ build, length, width, eaves, deep, wallMat, roofMat }, coping) {
  const [a, b] = [length / 2, width / 2];
  wallBox(build, wallMat, -a, a, -b, b, eaves);
  build.box(length + 0.08, deep + 0.12, width + 0.08, paint('#8b8880', { kind: STONE.hewn }), 0, -deep, 0);
  build.box(length - 0.1, 0.1, width - 0.1, roofMat, 0, eaves - 0.35, 0);
  for (const s of [-1, 1]) {
    build.box(length + 0.2, 0.12, 0.35, coping, 0, eaves, s * (b - 0.08));
    build.box(0.35, 0.12, width + 0.2, coping, s * (a - 0.08), eaves, 0);
  }
  build.obstruct(0, 0, a + 0.3, b + 0.3);
}
