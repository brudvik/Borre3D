/**
 * @file What the file of Mariusgården in Storgata 22 (HORTEN-019) cannot tell: the iron railings round the terrace
 * and the roof, the chimney on the edge of the roof, the fire ladder at the back, and the table on the terrace. All
 * of it is on the colour photo from 1964, and the railings also on a photo from the 1930s.
 */
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { startHouse } from './drawn-house.js';

/** Number of the house. */
const MARIUS_HOUSE = 'HORTEN-019';

/** Iron that has begun to rust. */
const ROOF_IRON = paint('#6a5a4e', { roughness: 0.8 });

/**
 * A railing of two bars between posts.
 *
 * @param {Object} build - builder of the house
 * @param {number} Y - height of the roof it stands on
 * @param {number[][]} line - corners, as metres along and across the house
 */
function raiseRoofRail(build, Y, line) {
  for (let i = 1; i < line.length; i++) {
    const [[a, b], [c, d]] = [line[i - 1], line[i]];
    const long = Math.hypot(c - a, d - b);
    const turn = -Math.atan2(d - b, c - a);
    for (const high of [0.5, 1])
      build.box(long, 0.04, 0.04, ROOF_IRON, (a + c) / 2, Y + high, (b + d) / 2, 0, turn);
    const count = Math.round(long / 1.5);
    for (let k = 0; k <= count; k++)
      build.box(0.045, 1.02, 0.045, ROOF_IRON, a + ((c - a) * k) / count, Y, b + ((d - b) * k) / count);
  }
}

/** The terrace: a white table with two chairs, and boxes with plants by the railing. */
function setTerraceTable({ build, length, halfWidth, eaves }) {
  const [X, Y, Z] = [-length / 2 + 2, eaves + 0.12, -halfWidth + 1.35];
  build.box(0.75, 0.05, 0.75, whitePaint, X, Y + 0.7, Z);
  build.box(0.08, 0.7, 0.08, whitePaint, X, Y, Z);
  for (const side of [-1, 1]) {
    build.box(0.45, 0.05, 0.45, whitePaint, X + side * 0.8, Y + 0.42, Z);
    build.box(0.05, 0.5, 0.45, whitePaint, X + side * 1.02, Y + 0.42, Z);
    for (const leg of [-0.18, 0.18]) build.box(0.05, 0.42, 0.4, whitePaint, X + side * 0.8 + leg, Y, Z);
  }
  const leaves = paint('#5c7a44', { roughness: 0.9 });
  for (const at of [1.2, 2.5]) {
    build.box(1, 0.24, 0.28, paint('#8a6a4c', { kind: 1 }), at, Y, -halfWidth + 0.4);
    for (let i = 0; i < 6; i++)
      build.add(
        new THREE.IcosahedronGeometry(0.13, 1),
        leaves,
        at - 0.4 + i * 0.16,
        Y + 0.33,
        -halfWidth + 0.4,
      );
  }
}

/** Puts up the ironwork and the chimney. */
export function dressMariusHouse() {
  if (!isStanding(MARIUS_HOUSE)) return;
  const house = startHouse(MARIUS_HOUSE);
  const { build, length, halfWidth, eaves } = house;
  const [end, front] = [length / 2 - 0.1, -halfWidth + 0.1];
  raiseRoofRail(build, eaves + 0.1, [
    [-end, front + 2.3],
    [-end, front],
    [end, front],
    [end, front + 2.3],
  ]);
  setTerraceTable(house);
  const top = startHouse(MARIUS_HOUSE, 1);
  const [side, edge] = [top.length / 2 - 0.1, top.halfWidth - 0.1];
  raiseRoofRail(top.build, top.eaves + 0.1, [
    [-side, edge],
    [-side, -edge],
    [side, -edge],
    [side, edge],
  ]);
  // the chimney goes up along the wall in the south
  const plaster = paint('#c6c1b2', { kind: 5 });
  top.build.box(0.7, 2.1, 0.9, plaster, -side + 0.35, top.eaves, 1.6);
  top.build.box(0.82, 0.14, 1.02, paint('#a5664e', { kind: 6 }), -side + 0.35, top.eaves + 2.1, 1.6);
  const wing = startHouse(MARIUS_HOUSE, 2);
  const [half, wall] = [wing.length / 2, wing.halfWidth];
  raiseRoofRail(wing.build, wing.eaves + 0.1, [
    [-half, wall - 0.1],
    [half - 0.1, wall - 0.1],
    [half - 0.1, -wall + 0.1],
    [-half, -wall + 0.1],
  ]);
  for (const at of [0, 0.5]) wing.build.box(0.05, 12.6, 0.05, ROOF_IRON, half - 2 + at, 0.4, wall + 0.2);
  for (let i = 0; i < 38; i++)
    wing.build.box(0.5, 0.035, 0.035, ROOF_IRON, half - 1.75, 0.7 + i * 0.32, wall + 0.2);
}
