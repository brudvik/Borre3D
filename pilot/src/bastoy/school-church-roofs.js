/**
 * @file The roofs of the church and school on Bastøy: slate, with zinc on the ridges and white chimneys.
 */
import { chimney } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { BRICKWORK } from './brickwork.js';
import { BELL_TOWER, GYM_HALL, LINK_WING, LONG_HOUSE, STEPPED_GABLES } from './school-church-plan.js';
import { GABLE_EDGES } from './stepped-gables.js';

/** Slate, and the plaster on the walls of the wing. */
export const WING_LOOK = {
  slate: paint('#83857f', { kind: 4, side: 2 }),
  light: paint('#e6e0d0', { kind: 5, side: 2 }),
  zinc: paint('#8b9092', { metalness: 0.3, roughness: 0.55 }),
  coping: paint('#d5d0c2', { kind: 5 }),
};

/**
 * The slope of a roof, a little outside the wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` for a ridge along X, and `g` along Z
 * @param {number[]} ends - where it starts and ends along the ridge
 * @param {number} middle - where the ridge is, across that
 * @param {{half: number, eaves: number, ridge: number, out: number}} shape - half the width of the house, the heights,
 *   and how far the roof goes outside the wall
 * @param {number[]} [ways] - which slopes
 */
function layRoof(build, side, [from, to], middle, { half, eaves, ridge, out = 0.6 }, ways = [-1, 1]) {
  const { slate, zinc } = WING_LOOK;
  const low = eaves - (out * (ridge - eaves) * 0.8) / half;
  const at = (u, y, v) => (side == 'l' ? [u, y, v] : [v, y, u]);
  for (const e of ways) {
    const [wall, edge] = [middle + e * half, middle + e * (half + out)];
    build.face(
      slate,
      at(from, ridge, middle),
      at(to, ridge, middle),
      at(to, eaves, wall),
      at(from, eaves, wall),
    );
    build.face(slate, at(from, eaves, wall), at(to, eaves, wall), at(to, low, edge), at(from, low, edge));
    build.face(
      BRICKWORK.cream,
      at(from, low, edge),
      at(to, low, edge),
      at(to, low, wall),
      at(from, low, wall),
    );
    const [w, d] = side == 'l' ? [to - from, 0.13] : [0.13, to - from];
    const [X, , Z] = at((from + to) / 2, 0, edge);
    build.box(w, 0.13, d, zinc, X, low - 0.05, Z);
  }
  const [X, , Z] = at((from + to) / 2, 0, middle);
  build.box(side == 'l' ? to - from : 0.28, 0.09, side == 'l' ? 0.28 : to - from, zinc, X, ridge - 0.02, Z);
}

/**
 * The roof of the long house. Behind the stepped gables it is open, so that the light gets into the church.
 *
 * @param {Object} build - builder from createBuilder
 */
function coverLongHouse(build) {
  const { half, x0, x1, eaves, ridge } = LONG_HOUSE;
  const main = { half, eaves, ridge, out: 0.65 };
  const edges = [x0 - 0.35, ...STEPPED_GABLES.flatMap((u) => [u - 1.98, u + 1.98]), x1 + 0.2];
  for (let i = 0; i < edges.length; i += 2) layRoof(build, 'l', [edges[i], edges[i + 1]], 0, main);
  const away = (y) => ((ridge - y) / (ridge - eaves)) * half;
  for (const u of STEPPED_GABLES)
    for (const e of [-1, 1])
      for (const q of [-1, 1]) {
        const [side, low, high] = [u + q * GABLE_EDGES.half, GABLE_EDGES.eaves, GABLE_EDGES.ridge];
        build.face(
          WING_LOOK.slate,
          [u, ridge, 0],
          [side + q * 0.13, ridge, 0],
          [side + q * 0.13, low, e * away(low)],
          [side, low, e * away(low)],
          [u, high, e * away(high)],
        );
        build.face(
          WING_LOOK.slate,
          [side, low, e * away(low)],
          [side + q * 0.13, low, e * away(low)],
          [side + q * 0.13, eaves, e * half],
          [side, eaves, e * half],
        );
      }
  build.box(x1 - x0, 0.09, 0.28, WING_LOOK.zinc, (x0 + x1) / 2, ridge - 0.02, 0);
}

/**
 * Lays all the roofs, with their chimneys.
 *
 * @param {Object} build - builder from createBuilder
 */
export function coverSchoolChurch(build) {
  const { half, x0, x1, eaves, ridge } = LONG_HOUSE;
  coverLongHouse(build);
  for (const e of [-1, 1])
    for (const X of [x0 - 0.33, x1 + 0.18]) {
      const run = Math.hypot(half + 0.6, ridge - eaves + 0.5);
      const turn = e * Math.atan2(ridge - eaves + 0.5, half + 0.6);
      build.box(
        0.12,
        0.3,
        run,
        paint('#5b3f37', { kind: 1 }),
        X,
        (ridge + eaves) / 2 - 0.5,
        (e * half) / 2 + e * 0.28,
        turn,
      );
    }
  const link = LINK_WING;
  const middle = (link.x0 + link.x1) / 2;
  const low = { half: (link.x1 - link.x0) / 2, eaves: link.eaves, ridge: link.ridge, out: 0.55 };
  layRoof(build, 'g', [link.z0, link.z1], middle, low);
  // south of the tower, the roof goes on to the long house
  const wall = BELL_TOWER.x - BELL_TOWER.half;
  const high = link.eaves + ((wall - link.x0) * (link.ridge - link.eaves)) / low.half;
  const [from, to] = [LONG_HOUSE.half, link.z0];
  build.face(
    WING_LOOK.slate,
    [link.x0, link.eaves, from],
    [link.x0, link.eaves, to],
    [wall, high, to],
    [wall, high, from],
  );
  const gym = GYM_HALL;
  layRoof(build, 'g', [gym.z0 + 0.1, gym.z1 - 0.1], (gym.x0 + gym.x1) / 2, {
    ...{ half: (gym.x1 - gym.x0) / 2, eaves: gym.eaves, ridge: gym.ridge, out: 0.45 },
  });
  const pale = WING_LOOK.coping;
  chimney(build, 15.7, 14.2, 6.8, 4.6, 0.85, pale);
  build.box(1.05, 0.14, 1.05, pale, 15.7, 10.6, 14.2);
  chimney(build, 6.2, 1, 10.9, 2, 0.6, pale);
  // small ornaments on the ridge
  for (const X of [x0 - 0.2, x1 - 0.4]) chimney(build, X, 0, ridge - 0.1, 0.9, 0.42, pale);
}
