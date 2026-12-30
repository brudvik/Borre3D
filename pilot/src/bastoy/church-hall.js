/**
 * @file The church on Bastøy, over the classrooms: a room under the steep roof, with a pointed ceiling of boards on
 * wooden posts, and windows in the stepped gables. It follows the photos in Statsbygg's protection plan.
 */
import { archOutline, flatWall, rectangle, reveal } from '../church/rooms/church-shapes.js';
import { layFloorAndCeiling } from '../indoors/furniture.js';
import { ARCHED_WINDOWS, LONG_HOUSE, STEPPED_GABLES } from './school-church-plan.js';

/** The room: its floor, half its width, its ends, the wall, and the posts with the edge of the ceiling. */
export const CHURCH_HALL = {
  floor: LONG_HOUSE.storey,
  half: 4.98,
  x0: LONG_HOUSE.x0 + 0.3,
  x1: 15.25,
  wall: 7.5,
  post: 3.2,
  spring: 9.07,
  top: 11.35,
  posts: [-12, -7.6, -2.2, 2.2, 7.6, 12],
  door: { z: 2.85, width: 1.15, top: 2.15 },
  chancel: { x: -12.4, height: 0.3 },
};

/** The recess behind a window: half its width, where its own ceiling starts, and its ridge. */
const RECESS = { half: 1.75, eaves: 8.3, ridge: 9.2, meets: 4.08 };

/**
 * The height of the pointed ceiling.
 *
 * @param {number} z - metres from the middle of the room
 */
const vaultHeight = (z) => {
  const { post, spring, top } = CHURCH_HALL;
  return spring + (top - spring) * (1 - (Math.abs(z) / post) ** 1.4);
};

/** Points across the pointed ceiling, from one row of posts to the other. */
const VAULT_LINE = Array.from({ length: 17 }, (_, i) => -CHURCH_HALL.post + (i * CHURCH_HALL.post) / 8);

/**
 * The ceilings: the pointed one in the middle, and the slopes over the sides.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildCeilings(house) {
  const { half, x0, x1, wall, post, spring } = CHURCH_HALL;
  const { inner } = house;
  const boards = house.paint('#b39a76', { kind: 2, side: 2 });
  const plaster = house.paint('#cfd1c2', { side: 2 });
  for (let i = 1; i < VAULT_LINE.length; i++) {
    const [a, b] = [VAULT_LINE[i - 1], VAULT_LINE[i]];
    const [ya, yb] = [vaultHeight(a), vaultHeight(b)];
    inner.face(boards, [x0, ya, a], [x1, ya, a], [x1, yb, b], [x0, yb, b]);
  }
  for (const e of [-1, 1]) {
    const slope = (from, to) =>
      inner.face(
        boards,
        [from, wall, e * half],
        [to, wall, e * half],
        [to, spring, e * post],
        [from, spring, e * post],
      );
    const edges = [x0, ...STEPPED_GABLES.flatMap((u) => [u - RECESS.half, u + RECESS.half]), x1];
    for (let i = 0; i < edges.length; i += 2) slope(edges[i], edges[i + 1]);
    for (const u of STEPPED_GABLES)
      for (const q of [-1, 1]) {
        const side = u + q * RECESS.half;
        const { eaves, ridge, meets } = RECESS;
        inner.face(boards, [side, eaves, e * meets], [u, spring, e * post], [side, spring, e * post]);
        inner.face(
          boards,
          [side, eaves, e * half],
          [u, ridge, e * half],
          [u, spring, e * post],
          [side, eaves, e * meets],
        );
        inner.face(plaster, [side, wall, e * half], [side, eaves, e * half], [side, eaves, e * meets]);
      }
  }
}

/**
 * The walls with the arched windows, and what stops the visitor.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildHallWalls(house) {
  const { floor, half, x0, x1, wall, door } = CHURCH_HALL;
  const { inner } = house;
  const plaster = house.paint('#cfd1c2', { side: 2 });
  const trim = house.paint('#8a4238');
  const { side, south } = ARCHED_WINDOWS;
  for (const e of [-1, 1]) {
    const windows = STEPPED_GABLES.map((u) => archOutline(u, side.half, side.low, side.spring, side.top));
    const recesses = [...STEPPED_GABLES].reverse().flatMap((u) => [
      [u + RECESS.half, wall],
      [u + RECESS.half, RECESS.eaves],
      [u, RECESS.ridge],
      [u - RECESS.half, RECESS.eaves],
      [u - RECESS.half, wall],
    ]);
    const outline = [[x0, floor], [x1, floor], [x1, wall], ...recesses, [x0, wall]];
    inner.add(flatWall('l', e * half, outline, windows), plaster, 0, 0, 0);
    for (const window of windows)
      inner.add(reveal('l', e * half, window, e * (LONG_HOUSE.half - 0.1), window), plaster, 0, 0, 0);
    for (const u of STEPPED_GABLES) inner.box(1.9, 0.06, 0.3, trim, u, side.low - 0.06, e * (half - 0.06));
    // boards along the foot of the wall
    inner.box(
      x1 - x0,
      0.95,
      0.04,
      house.paint('#8d8674', { kind: 1 }),
      (x0 + x1) / 2,
      floor,
      e * (half - 0.02),
    );
    inner.box(x1 - x0, 0.06, 0.08, trim, (x0 + x1) / 2, floor + 0.95, e * (half - 0.03));
    house.block((x0 + x1) / 2, e * (half + 0.1), (x1 - x0) / 2, 0.36, floor);
  }
  const end = [
    [-half, floor],
    [half, floor],
    [half, wall],
    ...[...VAULT_LINE].reverse().map((z) => [z, vaultHeight(z)]),
  ];
  end.push([-half, wall]);
  const window = archOutline(0, south.half, south.low, south.spring, south.top);
  inner.add(flatWall('g', x0, end, [window]), plaster, 0, 0, 0);
  const [a, b] = [door.z - door.width / 2, door.z + door.width / 2];
  const doorHole = rectangle(a, b, floor + 0.001, floor + door.top);
  inner.add(flatWall('g', x1, end, [doorHole]), plaster, 0, 0, 0);
  for (const z of [a - 0.06, b + 0.06]) inner.box(0.14, door.top + 0.1, 0.14, trim, x1 - 0.02, floor, z);
  inner.box(0.14, 0.16, door.width + 0.3, trim, x1 - 0.02, floor + door.top, door.z);
  // a second door, to the room over the hall
  inner.box(0.06, 2.1, 1, house.paint('#6b322b'), x1 - 0.03, floor, -2.6);
  for (const z of [-3.16, -2.04]) inner.box(0.1, 2.2, 0.12, trim, x1 - 0.04, floor, z);
  house.block(x0 - 0.1, 0, 0.36, half, floor);
  house.block(x1 + 0.1, (a - half) / 2, 0.3, (a + half) / 2 - 0.08, floor);
  house.block(x1 + 0.1, (b + half) / 2, 0.3, (half - b) / 2 - 0.08, floor);
}

/**
 * The posts, the arches between them, and the ribs with iron rods across the room.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildPosts(house) {
  const { floor, post, spring, posts, x0, x1 } = CHURCH_HALL;
  const { inner } = house;
  const wood = house.paint('#c9c1ac', { side: 2, roughness: 0.7 });
  const red = house.paint('#9a4a40');
  const brown = house.paint('#7b6248', { side: 2 });
  const iron = house.paint('#2b2b2a', { metalness: 0.5, roughness: 0.5 });
  const ends = [x0, ...posts, x1];
  for (const e of [-1, 1]) {
    for (const X of posts) {
      inner.box(0.3, 0.5, 0.3, wood, X, floor, e * post);
      inner.box(0.2, 1.7, 0.2, wood, X, floor + 0.5, e * post);
      for (const q of [-1, 1]) {
        inner.box(0.03, 1.6, 0.212, red, X + q * 0.055, floor + 0.55, e * post);
        inner.box(0.212, 1.6, 0.03, red, X, floor + 0.55, e * post + q * 0.055);
      }
      for (const [y, w] of [
        [2.2, 0.3],
        [2.3, 0.25],
        [2.42, 0.34],
      ])
        inner.box(w, 0.08, w, wood, X, floor + y, e * post);
      inner.box(0.18, spring - floor - 2.5, 0.18, wood, X, floor + 2.5, e * post);
      house.block(X, e * post, 0.2, 0.2, floor);
    }
    inner.box(x1 - x0, 0.24, 0.2, wood, (x0 + x1) / 2, spring - 0.2, e * post);
    for (let i = 1; i < ends.length; i++) {
      const [a, b] = [ends[i - 1], ends[i]];
      const [middle, half] = [(a + b) / 2, (b - a) / 2 - 0.09];
      const low = 7.55;
      const arc = archOutline(middle, half, low, low, spring - 0.5).slice(2);
      const top = spring - 0.18;
      const spandrel = [[middle + half, top], [middle - half, top], ...arc.reverse()];
      inner.add(flatWall('l', e * post, spandrel), wood, 0, 0, 0);
      inner.box(2 * half, 0.05, 0.12, red, middle, spring - 0.27, e * post);
    }
  }
  for (const X of posts) {
    const outer = VAULT_LINE.map((z) => [z, vaultHeight(z) + 0.02]);
    const under = VAULT_LINE.map((z) => [z * 0.93, vaultHeight(z) - 0.24]);
    for (const q of [-0.08, 0.08])
      inner.add(flatWall('g', X + q, [...outer, ...under.slice().reverse()]), brown, 0, 0, 0);
    for (let i = 1; i < under.length; i++) {
      const [[a, ya], [b, yb]] = [under[i - 1], under[i]];
      inner.face(brown, [X - 0.08, ya, a], [X + 0.08, ya, a], [X + 0.08, yb, b], [X - 0.08, yb, b]);
    }
    inner.box(0.035, 0.035, 2 * post, iron, X, spring + 0.1, 0);
    inner.box(0.03, vaultHeight(0) - spring - 0.3, 0.03, iron, X, spring + 0.12, 0);
    inner.add(new THREE.SphereGeometry(0.07, 10, 8), iron, X, spring + 0.11, 0);
  }
}

/**
 * Builds the room itself.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChurchHall(house) {
  const { floor, half, x0, x1, chancel } = CHURCH_HALL;
  buildCeilings(house);
  buildHallWalls(house);
  buildPosts(house);
  layFloorAndCeiling(house, [x0, x1, -half, half], { colour: '#6d675c' }, null, { floor });
  house.floor(chancel.x, x1 + 0.4, -half, half, floor);
  house.floor(x0, chancel.x, -half, half, floor + chancel.height);
  const { inner } = house;
  inner.box(chancel.x - x0, chancel.height, 2 * half, house.paint('#7c7567'), (chancel.x + x0) / 2, floor, 0);
  inner.box(0.32, chancel.height / 2, 5, house.paint('#7c7567'), chancel.x + 0.16, floor, 0);
}
