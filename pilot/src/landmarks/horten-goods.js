/**
 * @file The goods house in Horten, the crane that spans its track, and goods wagons on the sidings.
 *
 * Places and sizes from the aerial photo of 18 May 1964, and the look from Widerøe's photos of the 1960s.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, gables, wallBox, whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { YARD_TRACKS } from '../railway/alignment.js';

/** Middle of the goods house, its direction in radians, its length and its width, as in `data/horten/004.json`. */
const GOODS_HOUSE = [1819.9, 3209.9, 1.195, 44, 10.5];

/** Metres of roof over the ramps along both sides. */
const OVER_RAMP = 2.3;

/** Middle of the crane over the track, and its direction. */
const CRANE = [1806, 3246, 1.195];

/** The wagons: number of the track in the yard, metres from its south end, and the kind. */
const WAGONS = [
  [2, 150, 'covered'],
  [2, 159, 'covered'],
  [2, 168, 'open'],
  [1, 268, 'open'],
  [1, 277, 'covered'],
  [3, 88, 'open'],
  [4, 70, 'covered'],
  [4, 79, 'covered'],
];

/**
 * The goods house: white boards, and a dark roof that reaches out over the ramps. Gates to the track and the street.
 */
function buildGoodsHouse() {
  const [x, y, angle, length, width] = GOODS_HOUSE;
  const base = groundHeight(x, y) + 0.95;
  const build = createBuilder(x, y, base, angle);
  const [half, wide, eaves, ridge] = [length / 2, width / 2, 3.7, 5.75];
  const white = paint('#e3dfd0', { kind: 2, side: 2 });
  const gate = paint('#4d5a63', { kind: 1 });
  build.box(2 * half + 0.2, 1.4, 2 * wide + 0.2, foundationStone, 0, -1.4, 0);
  wallBox(build, white, -half, half, -wide, wide, eaves);
  gables(build, white, -half, half, wide, eaves, ridge);
  build.gableRoof(
    paint('#4c4e58', { kind: 5, side: 2 }),
    -half,
    half,
    0,
    wide,
    eaves,
    ridge,
    OVER_RAMP,
    0.35,
  );
  build.bargeboards(whitePaint, -half - 0.35, 0, wide, eaves, ridge, OVER_RAMP);
  const fall = ((ridge - eaves) / wide) * OVER_RAMP;
  // the last metres towards the office have no ramp
  const [from, to] = [-half, half - 6.5];
  for (const side of [-1, 1]) {
    build.box(to - from, 0.95, 1.9, foundationStone, (from + to) / 2, -0.98, side * (wide + 0.95));
    build.box(2 * half + 0.7, 0.2, 0.06, whitePaint, 0, eaves - fall - 0.12, side * (wide + OVER_RAMP));
    for (const X of [-17, -9, -1, 7, 13]) {
      build.box(2.9, 2.75, 0.08, whitePaint, X, 0, side * (wide + 0.04));
      build.box(2.6, 2.6, 0.08, gate, X, 0, side * (wide + 0.08));
    }
    for (const X of [-13, -5, 3, 17, 19.5])
      build.window('l', X, 1.3, 2.3, 1.1, side * wide, { trim: whitePaint });
  }
  build.box(0.08, 2.9, 3.1, paint('#d8cdb8', { kind: 1 }), -half - 0.04, 0, 0);
  build.obstruct((from + to) / 2, 0, (to - from) / 2 + 0.2, wide + 2);
  build.obstruct(half - 3.2, 0, 3.4, wide + 0.3);
  build.finish();
}

/**
 * The gantry crane: two portals of steel, a girder and a trolley with a hook.
 */
function buildCrane() {
  const [x, y, angle] = CRANE;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const steel = paint('#b4b8b3', { roughness: 0.6 });
  for (const X of [-2.4, 2.4])
    for (const e of [-1, 1]) {
      build.box(0.24, 6.4, 0.24, steel, X, 0, e * 5.4);
      build.box(0.14, 2.2, 0.14, steel, X, 4.4, e * 4.75, -e * 0.7);
    }
  for (const X of [-0.7, 0.7]) build.box(0.26, 0.55, 12.4, steel, X, 6.4, 0);
  for (const e of [-1, 1]) build.box(5.2, 0.3, 0.26, steel, 0, 6.15, e * 5.4);
  build.box(1.7, 0.6, 1.2, paint('#3f4745'), 0, 6.95, -1.6);
  build.box(0.03, 2.6, 0.03, paint('#23221f'), 0, 4.2, -1.6);
  build.box(0.18, 0.35, 0.12, paint('#23221f'), 0, 3.85, -1.6);
  build.finish();
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  for (const X of [-2.4, 2.4])
    for (const Z of [-5.4, 5.4])
      obstacles.push([x + cos * X + sin * Z, y + sin * X - cos * Z, angle, 0.35, 0.35]);
}

/**
 * A goods wagon on two axles: covered with a door, or open with low sides.
 *
 * @param {Object} track - from createTrack
 * @param {number} s - metres along the track
 * @param {string} kind - `covered` or `open`
 */
function buildWagon(track, s, kind) {
  const [x, y, z, angle] = track.at(s);
  const build = createBuilder(x, y, z + 0.375, angle);
  const [black, brown] = [paint('#23221f'), paint(kind == 'open' ? '#5f4a3a' : '#6b3a2b', { side: 2 })];
  const L = 7.4;
  build.box(L, 0.24, 2.4, black, 0, 0.95, 0);
  for (const X of [-2.1, 2.1]) {
    for (const e of [-1, 1])
      build.add(new THREE.CylinderGeometry(0.48, 0.48, 0.13, 20), black, X, 0.48, e * 0.76, Math.PI / 2);
    build.box(0.14, 0.14, 1.9, black, X, 0.41, 0);
    for (const e of [-1, 1]) build.box(0.9, 0.3, 0.1, black, X, 0.6, e * 0.98);
  }
  for (const e of [-1, 1])
    for (const q of [-0.88, 0.88]) {
      build.box(0.4, 0.12, 0.12, black, e * (L / 2 + 0.2), 0.98, q);
      build.add(
        new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14),
        black,
        e * (L / 2 + 0.42),
        1.04,
        q,
        0,
        0,
        Math.PI / 2,
      );
    }
  if (kind == 'covered') {
    build.box(L, 2.1, 2.6, brown, 0, 1.19, 0);
    build.gableRoof(paint('#6f6c66', { side: 2 }), -L / 2, L / 2, 0, 1.3, 3.25, 3.65, 0.12, 0.08);
    for (const X of [-L / 2, L / 2]) build.face(brown, [X, 3.29, -1.3], [X, 3.29, 1.3], [X, 3.68, 0]);
    for (const e of [-1, 1]) {
      build.box(1.7, 1.95, 0.07, brown, 0.15, 1.24, e * 1.35);
      build.box(4, 0.06, 0.06, black, 0.6, 3.2, e * 1.37);
      for (const X of [-3.6, -2.4, -1.2, 1.6, 2.6, 3.6]) build.box(0.09, 2.1, 0.04, black, X, 1.19, e * 1.32);
    }
  } else {
    build.box(L, 0.08, 2.5, brown, 0, 1.19, 0);
    for (const e of [-1, 1]) {
      build.box(L, 0.75, 0.07, brown, 0, 1.25, e * 1.25);
      build.box(0.07, 0.75, 2.5, brown, e * (L / 2 - 0.03), 1.25, 0);
      for (const X of [-3.2, -1.1, 1.1, 3.2]) build.box(0.09, 0.8, 0.04, black, X, 1.2, e * 1.3);
    }
  }
  build.finish();
  obstacles.push([x, y, angle, L / 2 + 0.6, 1.6]);
}

/**
 * Builds the goods house, the crane and the wagons.
 */
export function buildHortenGoods() {
  buildGoodsHouse();
  buildCrane();
  for (const [track, s, kind] of WAGONS) buildWagon(YARD_TRACKS[track], s, kind);
}
