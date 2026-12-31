/**
 * @file The gate of the churchyard: two pillars of split stone under one tiled roof, leaves of wrought iron, and the
 * flagstones up to the main door.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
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

/** The flagstones: where they begin and end, half their width in the gate and beyond it. */
const WALK = { from: [37.42, -12.51], to: [68.3, -8.02], half: [1.37, 1.02], gateEnds: 1.7 };

/** Metres along the walk and across it for one flagstone. */
const FLAGSTONE = [0.72, 0.5];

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
 * Lays large, dark flagstones of all shapes from the road to the main door, with grass in the joints.
 */
function layFlagstones() {
  const next = createRandom(1100);
  const [[x0, y0], [x1, y1]] = [WALK.from, WALK.to];
  const [long, turn] = [Math.hypot(x1 - x0, y1 - y0), Math.atan2(y1 - y0, x1 - x0)];
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const build = createBuilder(x0, y0, 0, 0);
  const tones = ['#77736c', '#858078', '#6b6965', '#8a8172'].map((c) => paint(c, { kind: STONE.granite }));
  const rows = 5;
  const steps = Math.round(long / (FLAGSTONE[0] / 2));
  // the corners are shared by the stones around them, so that the joints have the same width all the way
  const corners = new Map();
  const corner = (i, j) => {
    const key = i * 16 + j;
    if (!corners.has(key)) {
      const s = Math.max(0, Math.min(long, (i * long) / steps + (next() - 0.5) * 0.3));
      const share = Math.max(0, Math.min(1, (s - WALK.gateEnds) / 0.8));
      const half = WALK.half[0] + (WALK.half[1] - WALK.half[0]) * share;
      const isBorder = j == 0 || j == rows;
      const across = ((j / rows) * 2 - 1) * half + (next() - 0.5) * (isBorder ? 0.1 : 0.26);
      corners.set(key, [s, Math.max(-half, Math.min(half, across))]);
    }
    return corners.get(key);
  };
  for (let j = 0; j < rows; j++)
    for (let i = -(j % 2); i < steps; i += 2) {
      const [a, b, c] = [i, i + 1, i + 2].map((k) => Math.max(0, Math.min(steps, k)));
      const ring = [
        corner(a, j),
        corner(b, j),
        corner(c, j),
        corner(c, j + 1),
        corner(b, j + 1),
        corner(a, j + 1),
      ];
      const middle = [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / 6);
      const [positions, indices] = [[], []];
      const lift = 0.03 + next() * 0.012;
      const put = ([s, q], down) => {
        const [X, Y] = [s * cos - q * sin, s * sin + q * cos];
        positions.push(X, groundHeight(x0 + X, y0 + Y) + lift - down, -Y);
      };
      put(middle, 0);
      for (const down of [0, 0.09])
        for (const [s, q] of ring) {
          const [ds, dq] = [s - middle[0], q - middle[1]];
          const share = 1 - 0.022 / Math.max(0.05, Math.hypot(ds, dq));
          put([middle[0] + ds * share, middle[1] + dq * share], down);
        }
      for (let k = 0; k < 6; k++) {
        const n = (k + 1) % 6;
        indices.push(0, 1 + k, 1 + n, 1 + k, 7 + k, 7 + n, 1 + k, 7 + n, 1 + n);
      }
      const uvs = Array(13 * 2).fill(0);
      const slab = buildGeometry(positions, uvs, indices).toNonIndexed();
      slab.computeVertexNormals();
      build.add(slab, tones[Math.floor(next() * tones.length)], 0, 0, 0);
    }
  build.finish();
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
  layFlagstones();
}
