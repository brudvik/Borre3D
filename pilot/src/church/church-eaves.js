/**
 * @file Under the eaves of Borre church: the dark beam on the wall, the ends of the tie beams that lie on it, and the
 * curved rafters that carry the edge of the roof. The wall is white between them.
 *
 * A slide from 1964 (Olden, PA_AMO_1_115) and a postcard from 1952 (Mittet 113) show them on the nave and the porch.
 * Their shape is from close photographs taken in 2026. The chancel and the sacristy had none that the photos show.
 */
import { paint } from '../core/materials.js';

/**
 * The roofs that have them: where the wall begins and ends, its middle and half the width between the walls, the eaves,
 * the slope of the roof, how far the roof reaches out, and how many beams there are.
 */
const RAFTERED_ROOFS = [
  { from: -9.35, to: 10.05, middle: 0, half: 7, eaves: 7.2, slope: 0.943, over: 0.8, count: 21 },
  { from: -15.76, to: -9.68, middle: -0.2, half: 3.3, eaves: 5.6, slope: 0.788, over: 0.55, count: 8 },
];

/** Thickness of the beams. */
const BEAM_THICK = 0.17;

/**
 * The side of a curved rafter: straight along the roof, and like an S below.
 *
 * @param {number} over - how far the roof reaches outside the wall
 * @param {function(number): number} under - height of the roof from below, by the distance from the wall
 */
function curvedRafter(over, under) {
  const side = new THREE.Shape();
  const tip = over - 0.06;
  side.moveTo(-0.05, under(-0.05));
  side.lineTo(-0.05, under(-0.05) - 0.2);
  side.lineTo(0.2, under(0.2) - 0.1);
  side.bezierCurveTo(
    0.2 + (tip - 0.2) * 0.35,
    under(0.2) - 0.08,
    tip - (tip - 0.2) * 0.55,
    under(tip) - 0.17,
    tip - 0.05,
    under(tip) - 0.12,
  );
  side.lineTo(tip, under(tip) - 0.08);
  side.lineTo(tip, under(tip));
  const depth = 0.11;
  return new THREE.ExtrudeGeometry(side, { depth, bevelEnabled: false, curveSegments: 10 }).translate(
    0,
    0,
    -depth / 2,
  );
}

/**
 * Builds the beams under the eaves, on both sides of the nave and the porch.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} plaster - of the walls
 */
export function buildEaves(build, plaster) {
  const tarred = paint('#2b2320', { kind: 1 });
  for (const { from, to, middle, half, eaves, slope, over, count } of RAFTERED_ROOFS) {
    const under = (out) => eaves + 0.1 - out * slope;
    const top = under(over) - 0.12;
    const rafter = curvedRafter(over, under);
    const length = to - from + 0.28;
    for (const e of [-1, 1]) {
      const wall = middle + e * half;
      build.box(length, 0.18, 0.2, tarred, (from + to) / 2, top - 0.18, wall - e * 0.05);
      build.box(length, eaves + 0.1 - top, 0.12, plaster, (from + to) / 2, top, wall - e * 0.045);
      for (let i = 0; i < count; i++) {
        const X = from + ((to - from) * i) / (count - 1);
        build.box(BEAM_THICK, 0.2, 0.32, tarred, X, top, wall + e * 0.06);
        build.add(rafter, tarred, X, 0, wall, 0, (-e * Math.PI) / 2, 0);
      }
    }
  }
}
