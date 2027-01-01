/**
 * @file The rooms in Citadellet: the gun rooms under vaults, the rooms behind them towards the courtyard, and the
 * rooms by the gate. They are empty, as no source tells how they looked in the 1960s.
 */
import { lampGlobe } from '../../core/indoor-light.js';
import { archOutline, flatWall, rectangle } from '../../church/rooms/church-shapes.js';
import { CURVE_FROM, FORT_LEVELS, FORT_RINGS, GUN_ROOMS, ROOM_TURN, fortPoint } from './citadel-plan.js';
import {
  blockFortLine,
  blockFortRing,
  crossWall,
  layRingFloor,
  turnedRing,
  roomVault,
  roundWall,
} from './citadel-shapes.js';

/** Name of the rooms, which share their lamps. */
export const FORT_ROOMS = 'citadellet';

/** The curve of rooms, from one end to the other. */
export const ALL_ROOMS = [CURVE_FROM, 2 * Math.PI - CURVE_FROM];

/** The rooms with a door to the courtyard. The others have windows. The towers stand in front of the first and last. */
const YARD_DOORS = [2, 6, 11];

/** A doorway between two rooms, measured from its middle. */
export const FORT_DOORWAY = archOutline(0, 0.5, 0, 1.75, 2.1, 8);

/** The materials inside. */
export const fortRoomLooks = (house) => ({
  brick: house.paint('#a5806c', { kind: 6, side: 2 }),
  lime: house.paint('#b9b4a6', { side: 2, roughness: 0.96 }),
  stone: house.paint('#807a70', { kind: 4, side: 2 }),
  wood: house.paint('#7d6a50', { kind: 1, side: 2 }),
  iron: house.paint('#343331', { side: 2, roughness: 0.7 }),
});

/** The angle where a room begins. */
const roomFrom = (i) => CURVE_FROM + ROOM_TURN * i;

/**
 * The wall around the courtyard, with doors and windows from the rooms.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - from fortLooks, with `glass`
 */
export function buildYardWall(house, looks) {
  const radius = FORT_RINGS.yard;
  const deep = FORT_RINGS.rooms - radius;
  const piece = { radius, low: -0.3, high: FORT_LEVELS.roof };
  const window = archOutline(0, 0.42, 0.9, 1.9, 2.3, 8);
  const door = FORT_DOORWAY.map(([u, y]) => [u * 1.1, y]);
  const sides = { wall: looks.brick, edge: looks.edge };
  // the wall on both sides of the gate, and above the way in
  const gate = 1.5 / radius;
  for (const [a, b, low] of [
    [gate, CURVE_FROM, -0.3],
    [-CURVE_FROM, -gate, -0.3],
    [-gate, gate, 3.1],
  ])
    for (let k = 0; k < 4; k++) {
      const [from, to] = [k, k + 1].map((share) => a + ((b - a) * share) / 4);
      roundWall(house.outer, sides, { ...piece, low, from, to }, [], deep);
    }
  for (let i = 0; i < GUN_ROOMS - 1; i++) {
    const [from, to] = [roomFrom(i), roomFrom(i + 1)];
    const isDoor = YARD_DOORS.includes(i);
    const look = isDoor ? sides : { ...sides, glass: looks.glass };
    roundWall(house.outer, look, { ...piece, from, to }, i ? [isDoor ? door : window] : [], deep);
    const gap = isDoor ? 0.52 / radius : 0;
    const middle = (from + to) / 2;
    const heights = [-1, 3.4];
    if (!gap) blockFortRing(house, radius + deep / 2, [from, to], heights, deep);
    else {
      blockFortRing(house, radius + deep / 2, [from, middle - gap], heights, deep);
      blockFortRing(house, radius + deep / 2, [middle + gap, to], heights, deep);
    }
  }
}

/**
 * The gun rooms, and the rooms behind them.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildGunRooms(house) {
  const build = house.inner;
  const looks = fortRoomLooks(house);
  const { rooms, middle, inner } = FORT_RINGS;
  const { ceiling } = FORT_LEVELS;
  const high = ceiling + 0.2;
  const ring = (profile, material) =>
    turnedRing(profile, ...ALL_ROOMS).forEach((part) => build.add(part, material, 0, 0, 0));
  ring(
    [
      [inner, 0.05],
      [middle, 0.05],
    ],
    looks.stone,
  );
  ring(
    [
      [middle, 0.06],
      [rooms - 0.6, 0.06],
    ],
    looks.wood,
  );
  ring(
    [
      [middle - 0.4, ceiling],
      [rooms, ceiling],
    ],
    looks.lime,
  );
  layRingFloor(house, ALL_ROOMS, [rooms - 0.7, inner + 0.1], 0.06);
  const port = archOutline(0, 1.05, 0.3, 1.4, 1.95, 6);
  const through = archOutline(17.4, 0.75, 0, 1.6, 2.05, 8);
  const behind = archOutline(11.6, 0.5, 0, 1.75, 2.05, 8);
  const limed = { wall: looks.lime, edge: looks.lime };
  const bricks = { wall: looks.brick, edge: looks.brick };
  for (let i = 0; i <= GUN_ROOMS; i++) {
    const isEnd = i == 0 || i == GUN_ROOMS;
    // the first and the last wall stand close to the front
    const turn = roomFrom(i) + (isEnd ? (i ? -0.035 : 0.035) : 0);
    crossWall(build, looks.brick, turn, [middle, inner + 0.1], [0, high], {
      thick: isEnd ? 0.2 : 1,
      door: isEnd ? null : through,
    });
    const hasWall = isEnd || i % 2 == 1;
    if (hasWall)
      crossWall(build, looks.lime, turn, [rooms, middle], [0, high], {
        thick: 0.3,
        door: isEnd ? null : behind,
      });
    const line = (near, far, thick) =>
      blockFortLine(house, fortPoint(near, turn), fortPoint(far, turn), [-1, 3.3], thick);
    if (isEnd) line(rooms, inner, 0.3);
    else {
      line(middle, 16.65, 1);
      line(18.15, inner, 1);
      if (hasWall) line(rooms, 11.1, 0.3);
      if (hasWall) line(12.1, middle, 0.3);
    }
    if (i == GUN_ROOMS) break;
    const next = roomFrom(i + 1);
    const around = (radius) => ({ radius, from: turn, to: next, low: 0, high });
    build.add(roomVault(turn, next, [middle + 0.02, inner + 0.1], [1.75, ceiling]), looks.brick, 0, 0, 0);
    roundWall(build, bricks, around(inner), [port], FORT_RINGS.outer - inner - 0.9);
    roundWall(build, limed, around(middle), [FORT_DOORWAY], -0.35);
    roundWall(build, limed, around(rooms + 0.02), roomOpening(i), -0.05);
    const gap = 0.52 / middle;
    const half = (turn + next) / 2;
    blockFortRing(house, middle - 0.17, [turn, half - gap], [-1, 3.3], 0.4);
    blockFortRing(house, middle - 0.17, [half + gap, next], [-1, 3.3], 0.4);
    layGunRails(build, looks.iron, half);
    if (i % 2 == 0) hangFortLamp(build, looks.iron, fortPoint(17, half), ceiling);
    if (i % 4 == 1) hangFortLamp(build, looks.iron, fortPoint(11.8, next), ceiling);
  }
  blockFortRing(house, inner + 0.5, ALL_ROOMS, [-5, 3.3], 1);
}

/**
 * The opening from a room to the courtyard or to the tower, seen from inside.
 *
 * @param {number} i - its number
 */
function roomOpening(i) {
  if (i == 0) return [];
  if (i == GUN_ROOMS - 1) return [FORT_DOORWAY];
  return YARD_DOORS.includes(i)
    ? [FORT_DOORWAY.map(([u, y]) => [u * 1.1, y])]
    : [archOutline(0, 0.45, 0.85, 1.9, 2.35, 8)];
}

/**
 * The rails in the floor that the carriage of a gun turned on: two arcs around the port.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} iron - material
 * @param {number} turn - its angle in radians
 */
function layGunRails(build, iron, turn) {
  const [X, Z] = fortPoint(FORT_RINGS.inner + 0.4, turn);
  for (const radius of [1.9, 4.6]) {
    const line = [
      [radius - 0.05, 0.075],
      [radius + 0.05, 0.075],
    ];
    const half = radius > 3 ? 0.42 : 0.75;
    for (const part of turnedRing(line, turn + Math.PI - half, turn + Math.PI + half, 0.12))
      build.add(part, iron, X, 0, Z);
  }
}

/** A bare bulb under a shade of iron. */
export function hangFortLamp(build, iron, [X, Z], ceiling) {
  build.box(0.02, 0.4, 0.02, iron, X, ceiling - 0.4, Z);
  build.add(new THREE.CylinderGeometry(0.04, 0.17, 0.1, 12, 1, true), iron, X, ceiling - 0.42, Z);
  build.add(new THREE.SphereGeometry(0.05, 10, 8), lampGlobe(FORT_ROOMS), X, ceiling - 0.47, Z);
}

/**
 * The rooms on both sides of the gate.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildGateRooms(house) {
  const build = house.inner;
  const looks = fortRoomLooks(house);
  const { ceiling } = FORT_LEVELS;
  const doorway = archOutline(10, 0.45, 0, 1.75, 2.05, 8);
  for (const e of [-1, 1]) {
    const corners = [
      [1.9, 9.5],
      [1.9, 10.8],
      [6.5, 13.7],
      [10.1, 10.1],
      [8.5, 7.4],
      [7.2, 6.5],
      [5.2, 8.1],
    ].map(([X, Z]) => [e * X, Z]);
    for (const [y, material] of [
      [0.05, looks.stone],
      [ceiling, looks.lime],
    ])
      build.add(flatWall('l', 0, corners), material, 0, y, 0, Math.PI / 2);
    corners.forEach(([X, Z], i) => {
      const [nextX, nextZ] = corners[(i + 1) % corners.length];
      if (i == 0) return;
      build.face(looks.lime, [X, 0, Z], [nextX, 0, nextZ], [nextX, ceiling, nextZ], [X, ceiling, Z]);
      blockFortLine(house, [X, Z], [nextX, nextZ], [-1, 3.3]);
    });
    for (const X of [1.5, 1.9])
      build.add(
        flatWall('g', e * X, rectangle(8.85, 10.9, 0, ceiling), [doorway]),
        X < 1.7 ? looks.brick : looks.lime,
        0,
        0,
        0,
      );
    blockFortLine(house, [e * 1.7, 8.7], [e * 1.7, 9.5], [-1, 3.3], 0.4);
    blockFortLine(house, [e * 1.7, 10.5], [e * 1.7, 11.6], [-1, 3.3], 0.4);
    hangFortLamp(build, looks.iron, [e * 6.3, 10.3], ceiling);
  }
  build.box(3, 0.1, 2.9, looks.brick, 0, 3.15, 10.1);
  house.floor(-10.5, 10.5, 6.4, 13.9, 0.05);
}
