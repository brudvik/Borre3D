/**
 * @file The gateway through Verftsporten, and the guardroom with the cell beside it. That the guard had a cell next to
 * its room is told in Borreminne 2016, p. 49. The furniture is assumed.
 */
import { flatWall, levelFloor, rectangle } from '../../church/rooms/church-shapes.js';
import { hangDoor } from '../../indoors/doors.js';
import {
  hangClock,
  hangLamp,
  layFloorAndCeiling,
  placeBench,
  placeStove,
  placeTable,
  standHere,
} from '../../indoors/furniture.js';
import { placeCabinet, placeDesk } from '../../indoors/office-furniture.js';
import { YARD_ARCH, GATE_WALLS, GUARD_ROOMS } from './yard-gate-plan.js';

/** Half the width of the gateway behind the gates, where its vault starts, and its top. */
const YARD_PASSAGE = { half: 1.6, spring: 2.35, top: 3.7 };

/** The door from the gateway to the guardroom. */
const GUARD_DOOR = { at: 3.3, width: 0.95, y0: 0.1, y1: 2.15, kind: 'door', hinge: 1 };

/**
 * One leaf of a gate with a round top, with six panels and a wicket.
 *
 * @param {Object} looks - from gateLooks
 * @param {boolean} hasWicket - a small door for those who walk
 */
const gateLeaf = (looks, hasWicket) => (build, width, high) => {
  const [side, wide] = [Math.sign(width), Math.abs(width)];
  const { half, spring } = YARD_ARCH;
  const edgeAt = (u) => Math.min(high, spring + half * Math.sqrt(Math.max(0, 1 - ((half - u) / half) ** 2)));
  const steps = Array.from({ length: 9 }, (_, i) => (wide * i) / 8);
  const outline = [[0, 0.03], [side * wide, 0.03], ...steps.reverse().map((u) => [side * u, edgeAt(u)])];
  for (const at of [-0.03, 0.03]) build.add(flatWall('l', at, outline), looks.gate, 0, 0, 0);
  for (const u of [0.06, wide / 2, wide - 0.05])
    build.box(0.1, edgeAt(u) - 0.1, 0.1, looks.trim, side * u, 0.03, 0);
  for (const y of [0.05, 0.75, 1.45, 2.1])
    build.box(wide - 0.05, 0.1, 0.1, looks.trim, (side * wide) / 2, y, 0);
  build.box(wide - 0.45, 0.1, 0.1, looks.trim, side * (wide / 2 + 0.2), 2.75, 0);
  if (!hasWicket) return;
  build.box(0.03, 1.9, 0.12, looks.dark, side * 0.3, 0.1, 0);
  build.box(0.16, 0.05, 0.16, looks.dark, side * (wide - 0.2), 1.05, 0);
};

/**
 * The gateway: paving, walls of brick, a vault, and gates at both ends.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from gateLooks
 */
function buildGateway(house, looks) {
  const build = house.inner;
  const { yard, street } = GATE_WALLS;
  const [near, far] = [street - 0.3, yard + 0.3];
  const brick = house.paint('#8e6a58', { kind: 6, side: 2 });
  const stone = house.paint('#8c867c', { kind: 11, side: 2 });
  const lime = house.paint('#cfc9ba', { side: 2, roughness: 0.95 });
  build.add(
    levelFloor([-YARD_PASSAGE.half, YARD_PASSAGE.half, yard - 0.1, street + 0.1], 0.06),
    stone,
    0,
    0,
    0,
  );
  const { at, width, y0, y1 } = GUARD_DOOR;
  const way = rectangle(at - width / 2, at + width / 2, y0, y1);
  const wall = rectangle(far - 0.3, near + 0.3, 0, YARD_PASSAGE.spring + 0.05);
  build.add(flatWall('g', 0.045 - YARD_PASSAGE.half, wall, [way]), brick, 0, 0, 0);
  build.add(flatWall('g', YARD_PASSAGE.half, wall), brick, 0, 0, 0);
  const arc = Array.from({ length: 15 }, (_, i) => {
    const turn = (Math.PI * i) / 14;
    return [
      YARD_PASSAGE.half * Math.cos(turn),
      YARD_PASSAGE.spring + (YARD_PASSAGE.top - YARD_PASSAGE.spring) * Math.sin(turn),
    ];
  });
  for (let i = 1; i < arc.length; i++) {
    const [[a, b], [c, d]] = [arc[i - 1], arc[i]];
    build.face(lime, [a, b, far - 0.3], [a, b, near + 0.3], [c, d, near + 0.3], [c, d, far - 0.3]);
  }
  // the door to the offices on the other side stays shut
  const door = house.paint('#6d705f', { roughness: 0.6 });
  build.box(0.06, 2.1, 1, door, YARD_PASSAGE.half - 0.02, 0.06, 3.3);
  for (const y of [0.3, 1.2]) build.box(0.03, 0.7, 0.7, looks.trim, YARD_PASSAGE.half - 0.05, y, 3.3);
  house.floor(-YARD_PASSAGE.half, YARD_PASSAGE.half, yard - 0.6, street + 0.6, 0.06);
  for (const [out, Z, wicket] of [
    [1, near - 0.1, true],
    [-1, far + 0.1, false],
  ]) {
    const opening = { at: 0, width: YARD_ARCH.half * 2, y0: 0.06, y1: YARD_ARCH.top, kind: 'door' };
    hangDoor(house, { side: 'l', at: Z, out, bottom: 0 }, { ...opening, buildLeaf: gateLeaf(looks, wicket) });
  }
  for (const Z of [-4, 1.5]) hangLamp(house, 0, Z, { drop: 0.55, radius: 0.14, ceiling: YARD_PASSAGE.top });
  const { middle } = GATE_WALLS;
  house.block(
    (middle + YARD_PASSAGE.half) / 2,
    (yard + street) / 2,
    (middle - YARD_PASSAGE.half) / 2 + 0.1,
    (street - yard) / 2,
  );
}

/**
 * What stands in the guardroom and in the cell.
 *
 * @param {Object} house - from createOpenHouse
 */
function furnishGuard(house) {
  const [west, east, south, north] = GUARD_ROOMS.guard;
  const turn = Math.PI / 2;
  placeDesk(house, -3.6, 4.75, 0, { colour: '#6b4a30' });
  placeStove(house, west + 0.45, south + 0.5);
  placeCabinet(house, west + 0.02, 3.5, turn);
  placeBench(house, west + 1.9, south + 0.3, 0, 1.3, { hasBack: true });
  placeTable(house, west + 0.5, 4.9, turn, [0.8, 0.6, 0.74]);
  hangClock(house, east + 0.01, 2.2, -turn, 2.3);
  // the board with the keys of the yard
  const wood = house.paint('#5d4026', { roughness: 0.6 });
  const metal = house.paint('#a7a294', { metalness: 0.6, roughness: 0.4 });
  const board = standHere(house, west + 0.02, 2.45, turn);
  board.box(0.9, 0.7, 0.03, wood, 0, 1.35, 0.02);
  for (let i = 0; i < 24; i++) {
    const [u, y] = [-0.38 + (i % 8) * 0.108, 1.9 - Math.floor(i / 8) * 0.22];
    board.box(0.02, 0.02, 0.03, metal, u, y, 0.05);
    if (i % 5) board.box(0.02, 0.09, 0.012, metal, u, y - 0.1, 0.055);
  }
  hangLamp(house, (west + east) / 2, (south + north) / 2, { drop: 0.7 });
  const [X0, X1, Z0, Z1] = GUARD_ROOMS.cell;
  const plank = house.paint('#7a6348', { kind: 1 });
  house.inner.box(0.8, 0.08, 2, plank, X0 + 0.45, 0.5, Z0 + 1.2);
  for (const Z of [0.35, 2]) house.inner.box(0.75, 0.42, 0.08, plank, X0 + 0.45, 0.1, Z0 + Z);
  house.inner.box(0.7, 0.1, 0.35, house.paint('#6f7266'), X0 + 0.45, 0.58, Z0 + 0.45);
  house.inner.box(0.75, 0.05, 1.3, house.paint('#7b7565'), X0 + 0.45, 0.58, Z0 + 1.45);
  house.block(X0 + 0.45, Z0 + 1.2, 0.5, 1.05, 0.1);
  house.inner.add(new THREE.CylinderGeometry(0.14, 0.11, 0.28, 14), metal, X1 - 0.3, 0.24, Z0 + 0.35);
  hangLamp(house, (X0 + X1) / 2, (Z0 + Z1) / 2, { drop: 0.35, radius: 0.1 });
}

/**
 * Builds the gateway, the guardroom and the cell.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from gateLooks
 */
export function buildYardGateRooms(house, looks) {
  buildGateway(house, looks);
  const { guard, cell } = GUARD_ROOMS;
  const [west, east, south, north] = guard;
  const cellDoor = { at: -2.9, width: 0.85, y0: 0.1, y1: 2.05, kind: 'door', colour: '#4d5047' };
  const window = { at: -3.55, width: 1.2, y0: 0.95, y1: 2.72, kind: 'pane' };
  house.walls([
    { side: 'g', at: east + 0.14, from: cell[2], to: north, openings: [GUARD_DOOR], thickness: 0.28 },
    { side: 'g', at: west - 0.07, from: cell[2], to: north },
    { side: 'l', at: north + 0.07, from: west, to: east, openings: [window] },
    { side: 'l', at: (south + cell[3]) / 2, from: west, to: east, openings: [cellDoor] },
    { side: 'l', at: cell[2] - 0.07, from: west, to: east },
  ]);
  for (const area of [guard, cell]) {
    layFloorAndCeiling(house, area, { colour: '#77634a' }, { colour: '#d8d3c4' });
    house.floor(...area, 0.1);
  }
  house.floor(-2, -1.5, 2.8, 3.8, 0.1);
  house.floor(west, east, cell[3] - 0.1, south + 0.1, 0.1);
  furnishGuard(house);
  // what the visitor cannot enter of the middle part
  const { middle, yard, street } = GATE_WALLS;
  house.block(-(middle + YARD_PASSAGE.half) / 2, (yard + cell[2]) / 2 - 0.1, 2.3, (cell[2] - yard) / 2 - 0.1);
  house.block(-middle + 0.1, (yard + street) / 2, 0.1, (street - yard) / 2);
  house.block(-3.8, street - 0.1, 2.3, 0.1);
}
