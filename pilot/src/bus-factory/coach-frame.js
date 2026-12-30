/**
 * @file The skeleton of a bus from Tveiten: posts, arches and long rails of light metal, and frames around both ends.
 *
 * Such arches lay in the yard on Widerøe's photo of 17 September 1956, and a body with its ribs bare stood behind the
 * new hall on 14 July 1964 (National Library of Norway, public domain). Borreminne 1996, pages 43 to 54, tells that
 * the bodies were made of light alloy after a Swiss method from 1953. How the parts met is assumed.
 */
import { endCurve } from '../bus/bus-shapes.js';
import { barBetween, COACH } from './coach-chassis.js';

/** Metres from one post to the next. */
const POST_PITCH = 1.2;

/** Posts along each side, from the back to the front. Between them are the windows. */
export const COACH_POSTS = Array.from({ length: 8 }, (_, i) => -4.72 + i * POST_PITCH);

/** Pieces of each arch. */
const RIB_PIECES = 10;

/**
 * The points of an arch, a little inside the sheets of the roof.
 *
 * @param {number} [inset] - metres inside the outer face
 * @returns {number[][]} height and Z
 */
export function roofArch(inset = 0.04) {
  const { side, eaves, roof } = COACH;
  return Array.from({ length: RIB_PIECES + 1 }, (_, i) => {
    const angle = (i / RIB_PIECES) * Math.PI;
    return [
      eaves + (roof - eaves - inset) * Math.max(0, Math.sin(angle)) ** 0.62,
      -Math.cos(angle) * (side - inset),
    ];
  });
}

/**
 * The arches and long rails of a roof. They were put together on trestles, and lifted onto the posts.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {number[]} [reach] - X from and to
 */
export function addRoofRibs({ build, paint }, [from, to] = [-4.72, 4.5]) {
  const metal = paint('#b9bfc0', { metalness: 0.5, roughness: 0.42 });
  const arch = roofArch();
  for (const X of [...COACH_POSTS, 4.5])
    if (X >= from - 0.01 && X <= to + 0.01)
      for (let i = 1; i < arch.length; i++)
        barBetween(build, metal, [X, ...arch[i - 1]], [X, ...arch[i]], 0.045);
  for (const i of [0, 2, 4, 6, 8, 10])
    build.box(to - from, 0.035, 0.035, metal, (from + to) / 2, arch[i][0] - 0.02, arch[i][1]);
}

/**
 * The frames around the front and the back, bent like the sheets that go outside them.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 */
function addEndFrames({ build, paint }) {
  const metal = paint('#b9bfc0', { metalness: 0.5, roughness: 0.42 });
  const { skirt, belt, eaves } = COACH;
  for (const end of [-1, 1]) {
    const curve = endCurve(end, -0.04, COACH).filter((_, i) => i % 2 == 0);
    for (const y of [skirt + 0.08, belt, eaves])
      for (let i = 1; i < curve.length; i++) {
        const [[xa, za], [xb, zb]] = [curve[i - 1], curve[i]];
        barBetween(build, metal, [xa, y, za], [xb, y, zb], 0.04);
      }
    for (const i of [0, 2, 5, 9, 12, 14])
      barBetween(
        build,
        metal,
        [curve[i][0], skirt + 0.08, curve[i][1]],
        [curve[i][0], eaves, curve[i][1]],
        0.045,
      );
  }
}

/**
 * The whole skeleton on top of the frame of the floor.
 *
 * @param {{build: Object, paint: Function}} work - builder, and what makes the paint
 * @param {{hasRoof: boolean, hasEnds: boolean}} [look] - how far the work has come
 */
export function addCoachRibs(work, { hasRoof = true, hasEnds = true } = {}) {
  const { build, paint } = work;
  const metal = paint('#b9bfc0', { metalness: 0.5, roughness: 0.42 });
  const { side, skirt, belt, eaves, window, axles, door } = COACH;
  const at = side - 0.045;
  for (const e of [-1, 1]) {
    const posts = [...COACH_POSTS, door.to];
    posts.forEach((X, i) => {
      const isOverWheel = [axles.front, axles.back].some((axle) => Math.abs(axle - X) < 0.55);
      const foot = isOverWheel ? 1.12 : skirt + 0.05;
      build.box(0.05, eaves - foot, 0.045, metal, X, foot, e * at);
      if (i == 0 || i > 7) return;
      // braces below the windows, one way and the other
      const [low, high] = i % 2 ? [0.95, belt - 0.03] : [belt - 0.03, 0.95];
      barBetween(build, metal, [posts[i - 1], low, e * at], [X, high, e * at], 0.03);
    });
    const [back, front] = [-4.72, e > 0 ? door.from : 4.5];
    for (const y of [belt, window.sill - 0.03, window.top + 0.03])
      build.box(front - back, 0.04, 0.045, metal, (back + front) / 2, y, e * at);
    build.box(4.5 - back, 0.06, 0.05, metal, (back + 4.5) / 2, eaves - 0.03, e * at);
  }
  if (hasEnds) addEndFrames(work);
  if (hasRoof) addRoofRibs(work);
}
