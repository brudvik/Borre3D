/**
 * @file The navy museum on the ground floor of Magasin A: two rooms with white walls, arches and dark beams, as in
 * the old department today, which is told to be the exhibition room from 1864.
 *
 * Borreminne 1992 tells of walls almost a metre thick, and pillars of brick inside. Where in the house the rooms
 * were in 1964 is not known. They are put by the doorway that had a path to it in 1967.
 */
import { archOutline, flatWall, levelFloor, reveal } from '../../church/rooms/church-shapes.js';
import { hangDoor } from '../../indoors/doors.js';
import { hangLamp } from '../../indoors/furniture.js';
import { archedLeaf } from '../arched-doors.js';
import { openingOutline } from '../brick-walls.js';
import { MAGAZINE, MAGAZINE_DOOR, MUSEUM_BAY, STOREY_WINDOWS, bayAt } from './magazine-plan.js';
import { furnishMuseum } from './museum-things.js';

/** The rooms: from and to along the house, the wall between them, half the width, and the heights. */
export const MUSEUM = { reach: [107.5, 136], split: 121.7, inner: 6.9, floor: 0.2, ceiling: 3.72 };

/** The arches between the pillars in the middle of the rooms: half the width, where they start, and their top. */
const PILLAR_ARCH = { half: 2, spring: 2.25, top: 2.95 };

/** The two arches in the wall between the rooms. */
const ROOM_ARCH = { half: 1.9, spring: 2.1, top: 2.85 };

/**
 * A wall with open arches down to the floor, with both faces and the sides of the arches.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the wall
 * @param {{side: string, at: number, reach: number[], thick: number}} wall - its direction, where it is, and its ends
 * @param {number[]} middles - the middles of the arches
 * @param {{half: number, spring: number, top: number}} size - of the arches
 */
function wallOfArches(build, material, { side, at, reach, thick }, middles, { half, spring, top }) {
  const { floor, ceiling } = MUSEUM;
  const line = [[reach[0], floor]];
  for (const middle of middles) {
    const arch = archOutline(middle, half, floor, spring, top, 10);
    // from the left foot, over the arch, to the right foot
    line.push(arch[0], ...arch.slice(2).reverse(), arch[1]);
    // without the first side, which is the floor
    build.add(reveal(side, at - thick / 2, arch, at + thick / 2, arch, 1), material, 0, 0, 0);
  }
  line.push([reach[1], floor], [reach[1], ceiling], [reach[0], ceiling]);
  for (const e of [-1, 1]) build.add(flatWall(side, at + (e * thick) / 2, line), material, 0, 0, 0);
}

/**
 * The walls, the floor and the ceiling of the rooms.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildMuseumShell(house) {
  const build = house.inner;
  const { reach, split, inner, floor, ceiling } = MUSEUM;
  const [west, east] = reach;
  const white = house.paint('#e4e0d5', { side: 2, roughness: 0.95 });
  const boards = house.paint('#98968d', { kind: 1, side: 2, roughness: 0.5 });
  const beam = house.paint('#3d2c20', { roughness: 0.8 });
  const [low, spring, top] = STOREY_WINDOWS[0];
  for (const e of [-1, 1]) {
    const holes = [];
    for (let bay = 22; bay < 28; bay++) {
      const isDoor = e > 0 && bay == MUSEUM_BAY;
      const opening = isDoor
        ? { at: bayAt(bay), ...MAGAZINE_DOOR, low: floor + 0.02 }
        : { at: bayAt(bay), half: 0.52, low, spring, top, steps: 4 };
      const near = openingOutline(opening);
      const wide = isDoor
        ? near
        : openingOutline({ ...opening, half: 0.72, low: low - 0.1, top: top + 0.12 });
      holes.push(wide);
      build.add(reveal('l', e * (MAGAZINE.half - 0.26), near, e * inner, wide), white, 0, 0, 0);
    }
    const line = [
      [west, 0],
      [east, 0],
      [east, ceiling],
      [west, ceiling],
    ];
    build.add(flatWall('l', e * inner, line, holes), white, 0, 0, 0);
  }
  for (const X of reach)
    build.add(
      flatWall('g', X, [
        [-inner, 0],
        [inner, 0],
        [inner, ceiling],
        [-inner, ceiling],
      ]),
      white,
      0,
      0,
      0,
    );
  build.add(levelFloor([west, east, -inner, inner], floor), boards, 0, 0, 0);
  build.box(east - west, 0.06, inner * 2, white, (west + east) / 2, ceiling, 0);
  for (let X = west + 0.7; X < east; X += 1.2) build.box(0.2, 0.2, inner * 2, beam, X, ceiling - 0.2, 0);
  for (const [a, b] of [
    [west, split],
    [split, east],
  ]) {
    const step = (b - a) / 3;
    const middles = [0.5, 1.5, 2.5].map((i) => a + step * i);
    wallOfArches(build, white, { side: 'l', at: 0, reach: [a, b], thick: 0.6 }, middles, PILLAR_ARCH);
    for (const i of [1, 2]) house.block(a + step * i, 0, step / 2 - PILLAR_ARCH.half + 0.15, 0.4, floor);
    for (const Z of [-3.5, 3.5])
      for (const i of [0.5, 2.5]) hangLamp(house, a + step * i, Z, { drop: 0.6, radius: 0.15 });
  }
  const across = { side: 'g', at: split, reach: [-inner, inner], thick: 0.7 };
  wallOfArches(build, white, across, [-3.5, 3.5], ROOM_ARCH);
  for (const [Z, half] of [
    [0, 3.5 - ROOM_ARCH.half],
    [-inner + 0.7, 0.75],
    [inner - 0.7, 0.75],
  ])
    house.block(split, Z, 0.5, half + 0.1, floor);
}

/**
 * Builds the museum with its door.
 *
 * @param {Object} house - from createOpenHouse, with X from the south-west end of the magazine
 * @param {Object} looks - from magazineLooks
 */
export function buildMuseum(house, looks) {
  buildMuseumShell(house);
  const { reach, inner, floor } = MUSEUM;
  const [west, east] = reach;
  const { half } = MAGAZINE;
  const X = bayAt(MUSEUM_BAY);
  house.floor(west, east, -inner, inner, floor);
  house.floor(X - 1.3, X + 1.3, inner - 0.1, half + 0.3, floor);
  house.floor(X - 1.3, X + 1.3, half + 0.3, half + 1.6, floor, 0.03, 'z');
  house.outer.box(2.9, 0.5, 1.1, looks.band, X, floor - 0.5, half + 0.2);
  const across = (inner + half) / 2;
  const block = (a, b, Z) => house.block((a + b) / 2, Z, (b - a) / 2, (half - inner) / 2 + 0.15, floor, 2.5);
  block(west, east, -across);
  block(west, X - MAGAZINE_DOOR.half + 0.1, across);
  block(X + MAGAZINE_DOOR.half - 0.1, east, across);
  for (const end of [west - 0.3, east + 0.3]) house.block(end, 0, 0.5, inner, floor);
  const opening = { at: X, width: MAGAZINE_DOOR.half * 2, y0: floor, y1: MAGAZINE_DOOR.top, kind: 'door' };
  const arch = { half: MAGAZINE_DOOR.half, spring: MAGAZINE_DOOR.spring - floor };
  const leaf = archedLeaf({ wood: looks.gate, rail: looks.gate, iron: looks.iron }, arch, [0.05, 1, 1.75]);
  hangDoor(house, { side: 'l', at: half - 0.45, out: 1 }, { ...opening, buildLeaf: leaf });
  furnishMuseum(house);
}
