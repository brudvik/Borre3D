/**
 * @file The low wing of the school on Bastøy, with the gymnasium: light plaster with strips of brick. The windows of
 * the gymnasium are from the photo of 1951. In 1965 their lower part was covered.
 */
import { chimney } from '../core/building-parts.js';
import { rectangle } from '../church/rooms/church-shapes.js';
import { BRICKWORK, createFront, glazeWindow } from './brickwork.js';
import { GYM_HALL, LINK_WING, SCHOOL_PLINTH, WING_WINDOWS } from './school-church-plan.js';
import { SCHOOL_SKIN, schoolFoundation } from './school-church-walls.js';
import { WING_LOOK } from './school-church-roofs.js';

/**
 * A gable that stands above its roof, with a chimney at the top.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} z - where it is
 * @param {number} out - 1 or -1: the direction that is outside
 */
function parapetGable(build, z, out) {
  const { x0, x1, eaves, ridge } = GYM_HALL;
  const { light, coping } = WING_LOOK;
  const middle = (x0 + x1) / 2;
  const half = (x1 - x0) / 2;
  const front = createFront(build, 'l', z, out);
  front.plate(
    light,
    [
      [x0, -0.1],
      [x1, -0.1],
      [x1, eaves + 0.3],
      [middle, ridge + 0.35],
      [x0, eaves + 0.3],
    ],
    // the door from the corridor
    out < 0 ? [rectangle(12.75, 14.05, 0.001, 2.15)] : [],
  );
  const turn = Math.atan2(ridge - eaves, half);
  const run = Math.hypot(ridge - eaves, half);
  for (const e of [-1, 1]) {
    const X = middle + (e * half) / 2;
    build.box(run + 0.1, 0.42, 0.36, coping, X, (ridge + eaves) / 2, z - out * 0.1, 0, 0, -e * turn);
    build.box(0.5, 0.75, 0.42, coping, middle + e * half, eaves - 0.35, z - out * 0.1);
  }
  chimney(build, middle, z - out * 0.25, ridge - 0.3, 1.55, 0.62, coping);
}

/**
 * The gymnasium: five bays between strips of brick, and a door in the middle of the south wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} glass - clear glass
 */
export function raiseGymHall(build, glass) {
  const { x0, x1, z0, z1, eaves, bay } = GYM_HALL;
  const { light } = WING_LOOK;
  const { brick } = BRICKWORK;
  const [y0, y1] = WING_WINDOWS.gymEdges;
  for (const [x, out] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const front = createFront(build, 'g', x, out);
    const holes = [];
    for (let i = 0; i < 5; i++) {
      const u = z0 + bay * (i + 0.5);
      const isDoor = i == 2 && out < 0;
      const low = isDoor ? 2.3 : y0;
      const [a, b] = [u - 0.55, u + 0.55];
      holes.push([
        [a, isDoor ? 0 : low],
        [b, isDoor ? 0 : low],
        [b, y1],
        [a, y1],
      ]);
      const opening = { u, y0: low, y1, width: 1.1 };
      glazeWindow(front, opening, { glass, wood: SCHOOL_SKIN.white, transom: isDoor ? 0 : 0.68, small: 1 });
      const [bottom, height] = [isDoor ? 0 : 0.5, y1 + 0.12 - (isDoor ? 0 : 0.5)];
      for (const e of [-1, 1]) front.box(SCHOOL_SKIN.white, u + e * 0.63, bottom, 0.16, height, 0.05);
      front.box(SCHOOL_SKIN.white, u, y1, 1.42, 0.15, 0.06);
      if (!isDoor) front.box(SCHOOL_SKIN.white, u, 0.5, 1.1, y0 - 0.5, 0.02);
    }
    front.plate(
      light,
      [
        [z0, -0.1],
        [z1, -0.1],
        [z1, eaves],
        [z0, eaves],
      ],
      holes,
    );
    schoolFoundation(front, z0, z1);
    for (let i = 0; i <= 5; i++)
      front.box(brick, z0 + bay * i + (i ? (i < 5 ? 0 : -0.12) : 0.12), 0, 0.24, eaves, 0.08);
    front.box(brick, (z0 + z1) / 2, eaves - 0.2, z1 - z0, 0.16, 0.08);
    for (let i = 0; i < 5; i++)
      for (const e of [-1, 1]) front.box(brick, z0 + bay * (i + 0.5) + e * 1.25, 0.42, 1.05, 0.12, 0.05);
  }
  parapetGable(build, z1, 1);
  parapetGable(build, z0, -1);
  schoolFoundation(createFront(build, 'l', z1, 1), x0, x1);
  // stairs to the door
  const front = createFront(build, 'g', x0, -1);
  for (let i = 0; i < 5; i++)
    front.box(
      SCHOOL_SKIN.stone,
      z0 + bay * 2.5,
      -1.6,
      1.9,
      1.6 - (i * SCHOOL_PLINTH) / 5,
      (1.7 * (i + 1)) / 5,
    );
  // the way down to the cellar in the north
  const hut = z0 + bay * 2.5;
  build.box(1.9, 1.7, 2.1, light, x1 + 0.95, -1.5, hut);
  build.face(
    WING_LOOK.slate,
    [x1, 0.85, hut - 1.25],
    [x1, 0.85, hut + 1.25],
    [x1 + 2.1, 0.15, hut + 1.25],
    [x1 + 2.1, 0.15, hut - 1.25],
  );
}

/**
 * The low wing between the tower and the gymnasium.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} glass - clear glass of the corridor
 */
export function raiseLinkWing(build, glass) {
  const { x0, x1, z0, z1, eaves } = LINK_WING;
  const { light } = WING_LOOK;
  const [y0, y1] = WING_WINDOWS.linkEdges;
  const wall = (x, from, clear) => {
    const front = createFront(build, 'g', x, x == x0 ? -1 : 1);
    const holes = WING_WINDOWS.link.map((u) => [
      [u - 0.72, y0],
      [u + 0.72, y0],
      [u + 0.72, y1],
      [u - 0.72, y1],
    ]);
    front.plate(
      light,
      [
        [from, -0.1],
        [z1, -0.1],
        [z1, eaves],
        [from, eaves],
      ],
      clear ? holes : [],
    );
    schoolFoundation(front, from, z1);
    for (const u of WING_WINDOWS.link) {
      const look = { wood: SCHOOL_SKIN.white, transom: 0.66, small: 2, ...(clear && { glass }) };
      glazeWindow(front, { u, y0, y1, width: 1.44 }, look);
      for (const e of [-1, 1]) front.box(SCHOOL_SKIN.white, u + e * 0.8, 0.05, 0.18, y1 + 0.07, 0.05);
      front.box(SCHOOL_SKIN.white, u, y1, 1.78, 0.15, 0.06);
      front.band('stars', u - 0.7, u + 0.7, 0.2, y0 - 0.14, 1.4, 0.03);
    }
  };
  wall(x0, z0, true);
  wall(x1, z0, false);
}

/**
 * The small white house over the stairs to the cellar, by the east wall. It is seen in the photos, and the door is
 * assumed.
 *
 * @param {Object} build - builder from createBuilder
 */
export function raiseCellarHut(build) {
  const [X, Z, half, foot, eaves, ridge] = [-0.8, 6.15, 0.95, -SCHOOL_PLINTH - 0.2, 0.75, 1.3];
  const { light, slate } = WING_LOOK;
  build.box(2 * half, eaves - foot, 2 * half, light, X, foot, Z);
  for (const e of [-1, 1]) {
    build.face(
      slate,
      [X, ridge + 0.05, Z - half],
      [X, ridge + 0.05, Z + half + 0.2],
      [X + e * (half + 0.18), eaves - 0.06, Z + half + 0.2],
      [X + e * (half + 0.18), eaves - 0.06, Z - half],
    );
  }
  const end = Z + half;
  build.face(light, [X - half, eaves, end], [X + half, eaves, end], [X, ridge, end]);
  build.box(0.95, 1.65, 0.06, BRICKWORK.green, X, foot + 0.2, end + 0.01);
  build.obstruct(X, Z, half, half);
}
