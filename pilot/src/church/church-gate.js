/**
 * @file The gate of the churchyard: two pillars of split stone under one tiled roof, and leaves of wrought iron.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { layChurchFlagstones } from './flagstones.js';
import { hangIronGate } from './iron-gate.js';
import { layPillar } from './pillar-stones.js';

/** The gate: metres east and north, and its direction. Its front looks at the road. */
const GATE_PLACE = { x: 38.2, y: -12.4, angle: Math.atan2(-15.5, 1.2) };

/** A pillar: along the road, height, and from the road inwards, in metres. */
const PILLAR = [0.6, 2.12, 1.3];

/** Half the width between the pillars. */
const HALF_OPENING = 1.4;

/** How far in front of the middle of the pillars the iron hangs. */
const IRON_AT = 0.25;

/**
 * The roof: tiles on both sides, black boards in the gables and along the eaves, and a flat ceiling of boards.
 *
 * @param {Object} build - builder of the gate
 */
function roofTheGate(build) {
  const [tiles, boards] = [paint('#80564a', { kind: 3, side: 2 }), paint('#2f2925')];
  const [half, deep, eaves, ridge] = [2.3, 0.94, PILLAR[1] + 0.06, PILLAR[1] + 0.79];
  build.box(half * 2, 0.05, deep * 2, boards, 0, PILLAR[1], 0);
  for (const e of [-1, 1]) {
    build.box(half * 2 + 0.1, 0.15, 0.03, boards, 0, PILLAR[1] - 0.03, e * (deep + 0.01));
    const X = e * half;
    const corners = [
      [X, eaves - 0.05, -deep],
      [X, eaves - 0.05, deep],
      [X, ridge, 0],
    ];
    build.face(boards, ...(e > 0 ? corners.reverse() : corners));
    build.bargeboards(boards, X + e * 0.06, 0, deep, eaves + 0.06, ridge + 0.08, 0.05);
  }
  build.gableRoof(tiles, -half, half, 0, deep, eaves - 0.02, ridge - 0.02, 0.07, 0.1);
  // the tiles over the ridge lie with one end on the next
  const ridgeTile = new THREE.CylinderGeometry(0.1, 0.112, 0.4, 10, 1, false, 0, Math.PI);
  for (let i = 0; i < 13; i++)
    build.add(ridgeTile.clone().rotateZ(Math.PI / 2), tiles, -2.22 + i * 0.37, ridge + 0.02, 0, 0, 0, 0.02);
}

/**
 * Iron pins in the pillars, which the leaves hang on.
 *
 * @param {Object} build - builder of the gate
 */
function driveHingePins(build) {
  const iron = paint('#3b2f28', { metalness: 0.4, roughness: 0.7 });
  for (const e of [-1, 1])
    for (const Y of [0.05, 0.93]) {
      build.box(0.07, 0.035, 0.035, iron, e * (HALF_OPENING - 0.005), Y, IRON_AT);
      build.add(
        new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8),
        iron,
        e * (HALF_OPENING - 0.03),
        Y + 0.06,
        IRON_AT,
      );
    }
}

/**
 * Builds the gate. Its measures are read from pictures of 2010, 2012 and 2026 and fit the photo from 1950.
 */
export function buildChurchGate() {
  const { x, y, angle } = GATE_PLACE;
  const ground = groundHeight(x, y);
  const build = createBuilder(x, y, ground, angle);
  for (const e of [-1, 1]) {
    const X = e * (HALF_OPENING + PILLAR[0] / 2);
    layPillar(build, [X, 0], PILLAR, 1950 + e);
    build.obstruct(X, 0, PILLAR[0] / 2 + 0.15, PILLAR[2] / 2 + 0.15);
  }
  roofTheGate(build);
  driveHingePins(build);
  build.finish();
  hangIronGate({ at: [x, y, ground], angle, half: HALF_OPENING, Z: IRON_AT });
  layChurchFlagstones();
}
