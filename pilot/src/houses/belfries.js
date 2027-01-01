/**
 * @file The two belfries of Åsgårdstrand: the turret on the ridge behind the town hall, with the carved gable in front
 * of it, and the frame that stands on the ground beside the prayer house. Shape and size were measured in aerial photos
 * of 1960. The bells are only dark spots there, so their size is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { sharedTile } from './house-types.js';

/** Sheet metal on the turret, painted light grey. */
const TURRET_SHEET = paint('#a9b0b0', { side: 2 });

/** Roofing felt on the frame by the prayer house. */
const BELFRY_FELT = paint('#5d5c66', { kind: 5, side: 2 });

/** White boards that close the gables of the frame. */
const BELFRY_BOARDS = paint('#e6e4da', { kind: 1, side: 2 });

/** The bells, dark from the weather. */
const BELL_METAL = paint('#4a4136', { metalness: 0.35, roughness: 0.55, side: 2 });

/** Iron of the weathervane and the clappers. */
const BELL_IRON = paint('#2f3032');

/** Half the width of the turret roof at each height above its edge: steep at the top, and curved out at the bottom. */
const TURRET_CURVE = [
  [0.86, 0],
  [0.52, 0.42],
  [0.26, 0.92],
  [0.07, 1.4],
];

/** The same for a pointed spire, as shares of its height, for the turrets on barns. */
const SPIRE_CURVE = [
  [0.95, 0],
  [0.5, 0.3],
  [0.05, 1],
];

/**
 * Hangs a bell under a beam.
 *
 * @param {Object} build - from createBuilder
 * @param {number} X - metres along the ridge
 * @param {number} top - height of the underside of the beam
 * @param {number} size - width of the mouth in metres
 */
function hangBell(build, X, top, size) {
  const outline = [
    [0.5, 0],
    [0.42, 0.14],
    [0.33, 0.42],
    [0.29, 0.7],
    [0.14, 0.84],
    [0, 0.86],
  ].map(([r, h]) => new THREE.Vector2(r * size, h * size));
  build.add(new THREE.LatheGeometry(outline, 18), BELL_METAL, X, top - size, 0);
  build.box(0.06, size * 0.2, 0.06, BELL_IRON, X, top - size * 0.16, 0);
  build.add(new THREE.SphereGeometry(size * 0.08, 8, 6), BELL_IRON, X, top - size * 0.98, 0);
}

/**
 * Builds the turret on a ridge: four white posts under a curved roof, with a bell and a weathervane.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {number|Object} belfry - metres along the ridge from the middle of the house, or `at` with the height of a
 *   pointed `spire`
 */
export function addRidgeBelfry({ build, ridge }, belfry) {
  const { at, spire } = typeof belfry == 'number' ? { at: belfry } : belfry;
  const curve = spire ? SPIRE_CURVE.map(([half, share]) => [half, share * spire]) : TURRET_CURVE;
  const [eave, top] = [ridge + (spire ? 1.5 : 1), curve.at(-1)[1]];
  for (const [X, Z] of [
    [-0.4, -0.4],
    [-0.4, 0.4],
    [0.4, -0.4],
    [0.4, 0.4],
  ])
    build.box(0.15, eave - ridge + 0.6, 0.15, whitePaint, at + X, ridge - 0.58, Z);
  build.box(1.5, 0.08, 1.5, whitePaint, at, eave - 0.06, 0);
  build.box(0.1, 0.12, 0.9, whitePaint, at, eave - 0.16, 0);
  for (let i = 1; i < curve.length; i++) {
    const [[wide, low], [narrow, high]] = [curve[i - 1], curve[i]];
    const [a, b] = [eave + low, eave + high];
    for (const s of [-1, 1]) {
      build.face(
        TURRET_SHEET,
        [at - wide, a, s * wide],
        [at + wide, a, s * wide],
        [at + narrow, b, s * narrow],
        [at - narrow, b, s * narrow],
      );
      build.face(
        TURRET_SHEET,
        [at + s * wide, a, -wide],
        [at + s * wide, a, wide],
        [at + s * narrow, b, narrow],
        [at + s * narrow, b, -narrow],
      );
    }
  }
  hangBell(build, at, eave - 0.16, 0.42);
  build.box(0.09, 0.55, 0.09, TURRET_SHEET, at, eave + top - 0.05, 0);
  build.box(0.025, 0.42, 0.025, BELL_IRON, at, eave + top + 0.48, 0);
  build.box(0.42, 0.17, 0.02, TURRET_SHEET, at - 0.17, eave + top + 0.7, 0, 0, 0.9);
}

/**
 * Builds the carved top of a gable: a small piece of roof that reaches further out than the rest, above a post with
 * curved braces.
 *
 * @param {Object} house - measurements and materials of the house
 * @param {Object} hood - `side` is the gable, 1 or -1, `half` and `out` are half the width and the reach in metres
 */
export function addGableHood({ build, length, ridge, slope, overhang, roofMat }, { side, half, out }) {
  const [wall, front] = [length / 2, length / 2 + overhang + out];
  const rake = Math.hypot(half, half * slope);
  for (const s of [-1, 1]) {
    build.face(
      roofMat,
      [side * wall, ridge + 0.11, 0],
      [side * front, ridge + 0.11, 0],
      [side * front, ridge + 0.11 - half * slope, s * half],
      [side * wall, ridge + 0.11 - half * slope, s * half],
    );
    build.box(
      0.07,
      0.2,
      rake + 0.06,
      whitePaint,
      side * front,
      ridge - 0.02 - (half * slope) / 2,
      (s * half) / 2,
      s * Math.atan(slope),
    );
    // the braces curve from the post out to the roof
    for (let i = 0; i < 4; i++) {
      const [a, b] = [i, i + 1].map((k) => {
        const turn = (k / 4) * (Math.PI / 2);
        return [0.72 * (1 - Math.cos(turn)), ridge - 1 + 0.62 * Math.sin(turn)];
      });
      build.box(
        0.09,
        0.11,
        Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.04,
        whitePaint,
        side * (front - 0.02),
        (a[1] + b[1]) / 2 - 0.055,
        (s * (a[0] + b[0])) / 2,
        -s * Math.atan2(b[1] - a[1], b[0] - a[0]),
      );
    }
  }
  build.box(0.13, 2.1, 0.13, whitePaint, side * (front + 0.02), ridge - 1.4, 0);
  build.box(0.17, 0.08, 0.17, whitePaint, side * (front + 0.02), ridge + 0.7, 0);
}

/**
 * Builds the frame with the bell of the prayer house: four posts that lean inwards, with braces between them, under a
 * steep roof with closed gables.
 *
 * @param {number[]} place - metres east and north, and the direction of the ridge
 */
export function buildBellFrame([x, y, angle]) {
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const [eave, ridge, half, end] = [3.12, 4.72, 1.42, 1.08];
  const slope = (ridge - eave) / half;
  const lean = 0.14 / eave;
  for (const X of [-0.85, 0.85])
    for (const s of [-1, 1]) {
      const out = Math.sign(X);
      build.box(0.15, eave + 0.4, 0.15, whitePaint, X, -0.3, s * 0.87, -s * lean, 0, out * lean);
      obstacles.push([
        x + Math.cos(angle) * X + Math.sin(angle) * s * 0.87,
        y + Math.sin(angle) * X - Math.cos(angle) * s * 0.87,
        angle,
        0.25,
        0.25,
      ]);
    }
  // one long brace in each side, and boards behind it halfway up
  const brace = Math.hypot(1.6, eave - 0.5);
  const tilt = Math.atan2(eave - 0.5, 1.6);
  for (const s of [-1, 1]) {
    build.box(0.07, 0.13, brace, whitePaint, s * 0.93, eave / 2 - 0.05, 0, s * tilt);
    build.box(brace, 0.13, 0.07, whitePaint, 0, eave / 2 - 0.05, s * 0.93, 0, 0, s * tilt);
    build.box(0.05, 0.75, 1.6, BELFRY_BOARDS, s * 0.86, 1.35, 0);
    build.box(1.7, 0.13, 0.1, whitePaint, 0, 2.05, s * 0.84);
    build.box(1.9, 0.14, 0.14, whitePaint, 0, eave - 0.12, s * 0.8);
    build.box(0.14, 0.14, 1.7, whitePaint, s * 0.85, eave - 0.12, 0);
    build.face(
      BELFRY_BOARDS,
      [s * end, eave - 0.03, -half],
      [s * end, eave - 0.03, half],
      [s * end, ridge, 0],
    );
  }
  build.gableRoof(BELFRY_FELT, -end, end, 0, half, eave, ridge, 0.1, 0.22);
  for (const X of [-end - 0.22, end + 0.22])
    build.bargeboards(whitePaint, X, 0, half, eave, ridge, 0.1, slope);
  build.box(1.9, 0.16, 0.16, whitePaint, 0, eave - 0.02, 0);
  hangBell(build, 0, eave - 0.02, 0.62);
}
