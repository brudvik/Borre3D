/**
 * @file Citadellet, the round fort from 1848–52 on the height in the naval yard. It was blown up in 1971.
 */
import { paint } from '../../core/materials.js';
import { flatWall, archOutline } from '../../church/rooms/church-shapes.js';
import { createOpenHouse } from '../../indoors/open-house.js';
import { hangDoor } from '../../indoors/doors.js';
import { CITADEL, FORT_FRONT, FORT_GATE, FORT_RINGS, FORT_TOWER, fortLooks } from './citadel-plan.js';
import { TOWER_DOOR, buildMusketPassage, buildTowerStair } from './citadel-passage.js';
import { FORT_ROOMS, buildGateRooms, buildGunRooms, buildYardWall } from './citadel-rooms.js';
import { buildFortTerrace, buildFortTowers, furnishFortTerrace } from './citadel-roof.js';
import { blockFortLine, turnedRing } from './citadel-shapes.js';
import { buildDryMoat, buildFortCurve, buildFortFront } from './citadel-walls.js';

/**
 * Builds the fort, with the rooms one can walk through.
 */
export function buildCitadel() {
  const house = createOpenHouse(FORT_ROOMS, CITADEL, { door: '#5a4a3a', trim: '#5a4a3a' }, () => true);
  const looks = { ...fortLooks(), glass: house.look.glass };
  buildFortCurve(house.outer, looks);
  buildFortFront(house.outer, looks);
  buildDryMoat(house, looks);
  buildYardWall(house, looks);
  buildFortTerrace(house, looks);
  buildFortTowers(house, looks, TOWER_DOOR);
  furnishFortTerrace(house, looks);
  buildYardShed(house, looks);
  buildGunRooms(house);
  buildGateRooms(house);
  buildMusketPassage(house, FORT_TOWER.turn);
  buildTowerStair(house);
  hangFortGate(house);
  for (let i = 0; i < 7; i++) {
    const ends = [FORT_FRONT[i], FORT_FRONT[i + 1]].map(([X, Z]) => [X, Z - 0.5]);
    if (i != 3) blockFortLine(house, ...ends, [-1, 3.3], 1);
  }
  for (const e of [-1, 1]) blockFortLine(house, [e * 1.25, 11.2], [e * 2.6, 11.2], [-1, 3.3], 0.8);
  house.finish();
}

/**
 * The courtyard with its paving, and the low house of brick in it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - materials by name
 */
function buildYardShed(house, looks) {
  const build = house.outer;
  const paving = [
    [FORT_RINGS.yard + 0.7, 0],
    [0.01, 0],
  ];
  for (const ring of turnedRing(paving, 0, 2 * Math.PI, 0.1)) build.add(ring, looks.stone, 0, 0, 0);
  build.box(3.9, 0.1, 3.2, looks.stone, 0, -0.07, 10.1);
  const [X, Z, wide, deep, high] = [2.6, -1.4, 4.2, 3.6, 2.6];
  build.box(wide, high, deep, looks.brick, X, 0, Z);
  build.box(wide + 0.3, 0.16, deep + 0.3, looks.roof, X, high, Z);
  build.box(0.05, 2, 0.95, looks.gate, X - wide / 2 - 0.02, 0, Z + 0.5);
  house.block(X, Z, wide / 2, deep / 2, 0, 3);
}

/**
 * The gate of two leaves, with boards on an arch.
 *
 * @param {Object} house - from createOpenHouse
 */
function hangFortGate(house) {
  const { half, spring, top, Z } = FORT_GATE;
  const boards = paint('#5a4a3a', { side: 2, roughness: 0.85 });
  const iron = paint('#2b2a27');
  const buildLeaf = (build, wide) => {
    const [side, size] = [Math.sign(wide), Math.abs(wide)];
    const arch = archOutline(0, half, 0, spring, top, 16).filter(([u]) => u > -0.001);
    const outline = arch.map(([u, y]) => [side * (size - Math.min(u, size)), y]);
    outline.push([side * size, 0]);
    for (const z of [-0.04, 0.04]) build.add(flatWall('l', z, outline), boards, 0, 0, 0);
    for (const y of [0.35, 1.5])
      for (const z of [-0.055, 0.055]) build.box(size * 0.9, 0.09, 0.02, iron, wide / 2, y, z);
    for (let i = 1; i < 5; i++)
      for (const z of [-0.05, 0.05]) build.box(0.03, spring, 0.02, boards, (wide * i) / 5, 0.02, z);
  };
  hangDoor(
    house,
    { side: 'l', at: Z - 0.9, out: 1, bottom: 0 },
    { at: 0, width: 2 * half, y0: 0, y1: top, kind: 'door', buildLeaf },
  );
}
