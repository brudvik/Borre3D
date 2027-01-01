/**
 * @file Horten church at Karljohansvern, built as the garrison church of the Navy in 1853–55.
 */
import { flatWall } from '../../church/rooms/church-shapes.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { paint } from '../../core/materials.js';
import { hangDoor } from '../../indoors/doors.js';
import { pointedOutline } from '../gothic-walls.js';
import { CHOIR, LONG_NAVE, NAVY_CHURCH, navyChurchLooks } from './navy-church-plan.js';
import { buildNavyPews, buildPulpitAndFont, hangNavyLamps } from './navy-church-furniture.js';
import { buildLofts, buildNavyOrgan } from './navy-church-gallery.js';
import { furnishNavyChoir } from './navy-church-altar.js';
import { buildRibVault } from './navy-church-vault.js';
import { buildSteppedGables } from './navy-church-gables.js';
import { NAVY_HALL, TOWER_ROOM, buildHallEnds, buildHallFrame, hallPaints } from './navy-church-hall.js';
import { CHURCH_DOOR, DOOR_AT, buildNavyPortal } from './navy-church-portal.js';
import { buildNavyTower } from './navy-church-tower.js';
import { NAVY_SOUTH_DOOR, buildLongNave, buildNavyChoir, buildSideHouses } from './navy-church-walls.js';

/**
 * Builds the church.
 */
export function buildNavyChurch() {
  const house = createOpenHouse(
    'horten kirke',
    NAVY_CHURCH,
    { door: '#6f6a42', trim: '#6f6a42' },
    () => true,
  );
  const paints = hallPaints(house);
  const pane = house.paint('#c6d3d2', { side: 2, transparent: true, opacity: 0.22, depthWrite: false });
  const looks = { ...navyChurchLooks(), plaster: paints.plaster, paneIn: pane };
  const builds = { outer: house.outer, inner: house.inner };
  buildLongNave(builds, looks);
  buildNavyChoir(builds, looks);
  buildSteppedGables(builds, looks);
  buildSideHouses(builds, looks, paint('#6f6a42', { roughness: 0.7 }));
  buildNavyTower(builds, looks);
  buildNavyPortal(builds, looks);
  buildHallEnds(house, paints);
  buildHallFrame(house, paints);
  buildRibVault(house.inner, paints);
  buildLofts(house, paints);
  buildNavyOrgan(house, paints);
  furnishNavyChoir(house, paints);
  buildPulpitAndFont(house, paints);
  buildNavyPews(house, paints);
  hangNavyLamps(house);
  hangChurchDoors(house);
  blockNavyWalls(house);
  house.finish();
}

/**
 * The great door under the tower and the door in the south wall, both of oak boards with a pointed top.
 *
 * @param {Object} house - from createOpenHouse
 */
function hangChurchDoors(house) {
  const boards = paint('#6f6a42', { side: 2, roughness: 0.7 });
  const iron = paint('#2b2a27');
  /** A leaf with the half of a pointed arch as its top. */
  const pointedLeaf =
    ({ half, low, spring, top }) =>
    (build, wide) => {
      const side = Math.sign(wide);
      const size = Math.abs(wide);
      const arch = pointedOutline(0, half, [0, spring - low, top - low], 8).filter(([u]) => u > -0.001);
      const outline = arch.map(([u, y]) => [side * (size - Math.min(u, size)), y]);
      outline.push([side * size, 0]);
      for (const z of [-0.03, 0.03]) build.add(flatWall('l', z, outline), boards, 0, 0, 0);
      for (const y of [0.35, 1.5])
        for (const z of [-0.045, 0.045]) build.box(size * 0.86, 0.07, 0.02, iron, wide / 2, y, z);
      for (let i = 1; i < 4; i++)
        for (const z of [-0.04, 0.04]) build.box(0.035, spring - low, 0.02, boards, (wide * i) / 4, 0.03, z);
    };
  const { half, low, top } = CHURCH_DOOR;
  hangDoor(
    house,
    { side: 'g', at: DOOR_AT, out: -1, bottom: low },
    { at: 0, width: 2 * half, y0: low, y1: top, kind: 'door', buildLeaf: pointedLeaf(CHURCH_DOOR) },
  );
  const south = { ...NAVY_SOUTH_DOOR, low: NAVY_HALL.floor };
  hangDoor(
    house,
    { side: 'l', at: LONG_NAVE.half - 0.45, out: 1, bottom: NAVY_HALL.floor },
    {
      at: south.X,
      width: 2 * south.half,
      y0: south.low,
      y1: south.top,
      kind: 'door',
      buildLeaf: pointedLeaf(south),
    },
  );
  const { X } = NAVY_SOUTH_DOOR;
  house.outer.box(2.2, 0.47, 1, paint('#a98d78', { roughness: 0.95 }), X, -0.3, LONG_NAVE.half + 0.5);
  house.floor(X - 0.8, X + 0.8, NAVY_HALL.half - 0.1, LONG_NAVE.half + 0.1, NAVY_HALL.floor);
}

/**
 * Keeps the visitor from walking through the walls.
 *
 * @param {Object} house - from createOpenHouse
 */
function blockNavyWalls(house) {
  const { half, west, east } = NAVY_HALL;
  const wall = (x0, x1, z0, z1, height = 12) =>
    house.block((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, height);
  const { X, half: gap } = NAVY_SOUTH_DOOR;
  const outer = LONG_NAVE.half + 0.9;
  wall(-12.3, 12.6, -outer, 0.25 - half);
  wall(-12.3, X - gap + 0.1, half - 0.25, outer);
  wall(X + gap - 0.1, 12.6, half - 0.25, outer);
  // the ends of the nave, beside the way in and the arch
  for (const e of [-1, 1]) {
    const [a, b] = [0.85, half].map((z) => e * z);
    wall(west - 1.1, west + 0.2, Math.min(a, b), Math.max(a, b));
    const room = TOWER_ROOM.half - 0.2;
    const [c, d] = [e * room, e * 3.9];
    wall(-19.3, west - 0.9, Math.min(c, d), Math.max(c, d));
  }
  wall(east - 0.2, 12.7, -half, CHOIR.middle - 3.4);
  wall(east - 0.2, 12.7, CHOIR.middle + 3.4, half);
  const inner = 3.95;
  wall(12.4, 23, CHOIR.middle + inner, 6.3);
  wall(12.4, 23, -5.5, CHOIR.middle - inner);
  wall(21.6, 23.4, -5, 6);
  for (const e of [-1, 1]) {
    house.block(14.9, e * 8, 2.2, 2.4, 0, 6);
    house.block(-13.9, e * 5.9, 1.9, 2.4, 0, 6);
  }
}
