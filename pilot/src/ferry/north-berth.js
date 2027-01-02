/**
 * @file The northern ferry berth in Horten: the lifting ramp between two towers, the cast corner of the quay, the
 * dolphin in the basin, and the white shed with stairs up to a terrace on its roof.
 *
 * The berth was new in 1960. Places and sizes are measured in the aerial photo of 18 May 1964, where a ferry lies here.
 * The shapes follow colour photos from the air of 19 July 1960 and 30 September 1964 (National Library), and a photo
 * of the 1960s from the pier. How the ramp was lifted is assumed.
 */
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { QUAY_HEIGHT } from './berths.js';
import { BERTH_BLACK, buildTerraceShed, driveBasinDolphin, placeFerryBoard } from './north-berth-shed.js';
import { GREY_TIMBER, PIPE_RAIL, QUAY_SIDE, QUAY_TOP, TARRED_TIMBER, bendPipe } from './quay-parts.js';

/** Where a ship met the ramp, and the direction out over the water. */
const NORTH_TIP = { at: [1938.6, 3387], out: -0.675 };

/** The ramp: where it begins on land and ends, half its width, and its height above the sea at both ends. */
const LIFT = { from: -9, to: 0.7, half: 1.85, low: 2.06, high: 2.42 };

/** The towers: metres out from the tip, and to each side. */
const LIFT_TOWER = { out: -2.04, side: 2.68 };

/** The cast corner between the ramp and the timber quay, in metres east and north. */
const CAST_CORNER = [
  [1937.4, 3392.4],
  [1948.6, 3391.3],
  [1953.6, 3390.2],
  [1955, 3395.4],
  [1937.6, 3402.6],
  [1931.6, 3395.2],
  [1932.8, 3394.2],
];

/**
 * A point by the berth.
 *
 * @param {number} out - metres from the tip out over the water
 * @param {number} side - metres to the right, seen from land
 * @returns {number[]} metres east and north
 */
function byNorthTip(out, side) {
  const { at, out: angle } = NORTH_TIP;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [at[0] + cos * out + sin * side, at[1] + sin * out - cos * side];
}

/**
 * Casts a body of concrete from the bottom up to the height of the quay.
 *
 * @param {number[][]} outline - metres east and north
 * @param {Map} parts - materials and geometries of the harbour
 */
function castQuayBody(outline, parts) {
  const [x, y] = outline[0];
  const shape = new THREE.Shape(outline.map((point) => new THREE.Vector2(point[0] - x, point[1] - y)));
  const build = createBuilder(x, y, 0, 0, parts);
  for (const [material, low, high] of [
    [QUAY_SIDE, -2.6, QUAY_HEIGHT - 0.3],
    [QUAY_TOP, QUAY_HEIGHT - 0.3, QUAY_HEIGHT - 0.01],
  ]) {
    const body = new THREE.ExtrudeGeometry(shape, { depth: high - low, bevelEnabled: false });
    build.add(body, material, 0, low, 0, -Math.PI / 2);
  }
}

/**
 * Lays the ramp of planks between two walls that rise towards the ship.
 *
 * @param {Object} build - builder at the tip, with X out over the water
 */
function layLiftingRamp(build) {
  const { from, to, half, low, high } = LIFT;
  const [long, tilt] = [to - from, Math.atan2(high - low, to - from)];
  const planks = Math.round(long / 0.3);
  for (let i = 0; i < planks; i++) {
    const u = (i + 0.5) / planks;
    const timber = i % 4 == 1 ? TARRED_TIMBER : GREY_TIMBER;
    build.box(
      long / planks - 0.02,
      0.1,
      2 * half,
      timber,
      from + long * u,
      low + (high - low) * u - 0.1,
      0,
      0,
      0,
      tilt,
    );
  }
  for (const side of [-1, 1]) {
    build.box(long, 0.45, 0.16, BERTH_BLACK, (from + to) / 2, (low + high) / 2 - 0.5, side * 1.5, 0, 0, tilt);
    const wall = new THREE.Shape();
    wall.moveTo(from, 1.2);
    wall.lineTo(from, QUAY_HEIGHT + 0.2);
    wall.lineTo(-2.9, QUAY_HEIGHT + 1.15);
    wall.lineTo(-2.9, 1.2);
    const body = new THREE.ExtrudeGeometry(wall, { depth: 0.24, bevelEnabled: false });
    build.add(body, BERTH_BLACK, 0, 0, side * 2.03 - 0.12);
    const [run, rise] = [-2.9 - from, 0.95];
    build.box(
      Math.hypot(run, rise),
      0.07,
      0.34,
      whitePaint,
      from + run / 2,
      QUAY_HEIGHT + 0.2 + rise / 2,
      side * 2.03,
      0,
      0,
      Math.atan2(rise, run),
    );
    obstacles.push([...byNorthTip((from - 2.9) / 2, side * 2.03), NORTH_TIP.out, run / 2, 0.16]);
  }
  addFloor({
    at: byNorthTip((from + to) / 2, 0),
    angle: NORTH_TIP.out,
    half: [long / 2 + 0.2, half],
    heights: [low, high],
    along: 'x',
  });
  // nobody walks off the end while no ship is there
  obstacles.push([...byNorthTip(to, 0), NORTH_TIP.out, 0.2, half]);
}

/**
 * Raises the two round towers, black below and white above, with piles before them and a beam between their tops.
 *
 * @param {Object} build - builder at the tip
 */
function raiseLiftTowers(build) {
  const { out, side } = LIFT_TOWER;
  const [foot, band, top] = [-2.4, 4.05, 6.6];
  const pillar = (radius, low, high, material, X, Z) =>
    build.add(
      new THREE.CylinderGeometry(radius, radius, high - low, radius > 0.5 ? 28 : 8),
      material,
      X,
      (low + high) / 2,
      Z,
    );
  for (const e of [-1, 1]) {
    const Z = e * side;
    pillar(0.72, foot, band, BERTH_BLACK, out, Z);
    pillar(0.78, band, top, whitePaint, out, Z);
    pillar(0.81, top - 0.08, top, whitePaint, out, Z);
    // the bracket that carries the beam
    for (const lean of [-1, 1])
      bendPipe(
        build,
        [
          [out, top - 0.05, Z + lean * 0.55],
          [out, top + 0.62, Z],
        ],
        0.04,
      );
    // the piles that the ship leaned on
    for (let i = 0; i < 7; i++) {
      const turn = -0.5 + i * 0.42;
      const [X, aside] = [out + Math.cos(turn) * 1.02, e * Math.sin(turn) * 1.02];
      pillar(0.19, foot, band + 0.15 + ((i * 5) % 3) * 0.14, TARRED_TIMBER, X, Z + aside);
    }
    // the rod that the ramp hangs in
    const [x0, y0, x1, y1] = [out + 0.5, top + 0.55, LIFT.to - 0.5, LIFT.high];
    build.box(
      Math.hypot(x1 - x0, y1 - y0),
      0.05,
      0.05,
      PIPE_RAIL,
      (x0 + x1) / 2,
      (y0 + y1) / 2,
      e * (LIFT.half - 0.12),
      0,
      0,
      Math.atan2(y1 - y0, x1 - x0),
    );
    build.box(0.6, 0.1, 0.1, BERTH_BLACK, out + 0.25, top + 0.5, e * (LIFT.half - 0.12));
    obstacles.push([...byNorthTip(out + 0.3, Z), NORTH_TIP.out, 1, 0.9]);
  }
  build.box(0.12, 0.12, 2 * side + 0.3, PIPE_RAIL, out, top + 0.58, 0);
}

/**
 * Chains between low posts along the edge of the cast corner, and the three piles in front of it.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
function guardCastCorner(parts) {
  const [a, b] = CAST_CORNER;
  const chain = paint('#4a4a48', { metalness: 0.4, roughness: 0.6 });
  walkAlong(
    [b, a],
    (x, y, long, angle) => {
      const build = createBuilder(x, y, QUAY_HEIGHT, angle, parts);
      build.box(0.09, 0.95, 0.09, PIPE_RAIL, -long / 2, 0, 0.3);
      for (const up of [0.45, 0.88])
        for (let i = 0; i < 6; i++) {
          const [u, v] = [i / 6, (i + 1) / 6];
          const sag = (t) => up - 0.22 * (1 - (2 * t - 1) ** 2);
          const [low, high] = [sag(u), sag(v)];
          const step = long / 6;
          build.box(
            Math.hypot(step, high - low),
            0.03,
            0.03,
            chain,
            -long / 2 + step * (i + 0.5),
            (low + high) / 2,
            0.3,
            0,
            0,
            Math.atan2(high - low, step),
          );
        }
      obstacles.push([x, y, angle, long / 2, 0.35]);
    },
    2.2,
  );
  for (const u of [0.24, 0.4, 0.56]) {
    const [x, y] = [a[0] + (b[0] - a[0]) * u - 0.05, a[1] + (b[1] - a[1]) * u - 0.3];
    const build = createBuilder(x, y, 0, 0.1, parts);
    build.add(new THREE.CylinderGeometry(0.2, 0.22, 5.8, 9), TARRED_TIMBER, 0, 0.4, 0);
  }
}

/**
 * Builds the northern berth.
 *
 * @param {Map} parts - materials and geometries of the harbour
 */
export function buildNorthBerth(parts) {
  const build = createBuilder(...NORTH_TIP.at, 0, NORTH_TIP.out, parts);
  castQuayBody(CAST_CORNER, parts);
  for (const pier of [
    [
      [-9.3, -3.5],
      [-1.2, -3.5],
      [-1.2, -1.95],
      [-9.3, -1.95],
    ],
    [
      [-9.6, 1.95],
      [-1.2, 1.95],
      [-1.2, 3.7],
      [-4.6, 3.7],
      [-6.3, 6.6],
      [-10.5, 6.6],
    ],
  ])
    castQuayBody(
      pier.map(([out, side]) => byNorthTip(out, side)),
      parts,
    );
  // a low wall from the promenade to the left tower
  const shore = [
    [-6.3, 6.5],
    [-4.6, 3.6],
    [-1.2, 3.6],
  ];
  shore.slice(1).forEach((end, i) => {
    const [dx, dz] = [end[0] - shore[i][0], end[1] - shore[i][1]];
    const [X, Z] = [(end[0] + shore[i][0]) / 2, (end[1] + shore[i][1]) / 2];
    const [long, turn] = [Math.hypot(dx, dz), Math.atan2(-dz, dx)];
    build.box(long + 0.3, 0.5, 0.36, QUAY_TOP, X, QUAY_HEIGHT - 0.02, Z, 0, turn);
    obstacles.push([...byNorthTip(X, Z), NORTH_TIP.out + turn, long / 2, 0.3]);
  });
  const level = (at, angle, half) =>
    addFloor({ at, angle, half, heights: [QUAY_HEIGHT, QUAY_HEIGHT], along: 'x' });
  level([1943.5, 3396.4], -0.1, [9.8, 4.6]);
  for (const side of [-2.8, 2.8]) level(byNorthTip(-5.2, side), NORTH_TIP.out, [4.1, 0.85]);
  level(byNorthTip(-7.5, 4.6), NORTH_TIP.out, [1.6, 2]);
  layLiftingRamp(build);
  raiseLiftTowers(build);
  guardCastCorner(parts);
  driveBasinDolphin(parts);
  buildTerraceShed(parts);
  placeFerryBoard(parts);
}
