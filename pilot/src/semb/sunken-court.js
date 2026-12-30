/**
 * @file The sunken court at the western end of the rose garden at Semb: walls of granite blocks with clipped hedges on
 * top, three flights of steps, six pillars with urns, a fountain, white benches and a floor of flat stones.
 *
 * The places are from the aerial photo, and the look from three photos in the album of the Eyde family.
 */
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { STONE } from '../shading/masonry.js';
import { buildHedges, createHedgeMaterial } from '../vegetation/hedges.js';
import { layCrazyPaving } from './crazy-paving.js';
import { layParkSteps } from './park-axis.js';
import { carveFountainChild } from './park-figures.js';
import { shapeUrn } from './urns.js';

/** Granite in blocks, light granite, white paint, the urns, flat stones and water. */
const COURT_STONES = {
  blocks: paint('#96928a', { kind: STONE.blocks }),
  light: paint('#c3bfb3', { kind: STONE.granite }),
  white: paint('#efece3'),
  urns: paint('#d5cfc0', { kind: 5 }),
  joints: paint('#6b6a4e', { roughness: 1 }),
  flags: ['#b9b3a4', '#a9a396', '#b3a892', '#9f9b91'].map((tone) => paint(tone, { kind: STONE.granite })),
  water: paint('#54676a', { roughness: 0.12 }),
};

/** Heights of the floor, of the park above it and of the walls. */
const [COURT_FLOOR, PARK_LEVEL, COURT_WALL_TOP] = [18.25, 19.6, 19.72];

/** The pillars on the northern side: X, and Z along the line. */
const [OUTER_PILLAR, MIDDLE_PILLAR, AXIS_PILLAR] = [
  [6.45, -7],
  [6.65, -3.25],
  [2, 0.85],
];

/** The hedges above the walls that go out from the court, as X and Z on the northern and the southern side. */
const COURT_WINGS = [
  [OUTER_PILLAR, [14, -7.3], [21.7, -7.9]],
  [
    [-6.45, -7],
    [-16, -7.3],
    [-27, -7.7],
  ],
];

/** A pillar with a cap and an urn, and the flowers in it. */
function raiseUrnPillar({ build, toWorld }, X, Z, flowers) {
  const { blocks, light, urns } = COURT_STONES;
  build.box(1.02, COURT_WALL_TOP - COURT_FLOOR + 0.3, 1.02, blocks, X, COURT_FLOOR - 0.3, Z);
  build.box(0.92, 0.82, 0.92, light, X, COURT_WALL_TOP, Z);
  build.box(1.02, 0.09, 1.02, light, X, COURT_WALL_TOP + 0.82, Z);
  build.add(
    new THREE.CylinderGeometry(0.24, 0.5, 0.22, 4),
    light,
    X,
    COURT_WALL_TOP + 1.02,
    Z,
    0,
    Math.PI / 4,
  );
  const foot = COURT_WALL_TOP + 1.12;
  shapeUrn(build, urns, [X, foot, Z], 0.72);
  build.obstruct(X, Z, 0.5, 0.5);
  const [x, y] = toWorld(X, Z);
  for (let i = 0; i < 5; i++)
    flowers.push([
      'marigold',
      x + Math.cos(i * 1.26) * 0.15,
      y + Math.sin(i * 1.26) * 0.15,
      0.55,
      foot + 0.6,
    ]);
}

/**
 * A white bench with slats.
 *
 * @param {Object} build - builder
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} turn - radians; without a turn one sits towards +Z
 */
function setCourtBench(build, X, Z, turn) {
  const { white } = COURT_STONES;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const slat = (u, y, v, size, lean = 0) =>
    build.box(...size, white, X + cos * u + sin * v, COURT_FLOOR + y, Z - sin * u + cos * v, lean, turn);
  for (let i = 0; i < 4; i++) slat(0, 0.43, 0.2 - i * 0.12, [1.7, 0.03, 0.09]);
  for (let i = 0; i < 5; i++) slat(0, 0.5 + i * 0.095, -0.24 - i * 0.025, [1.7, 0.07, 0.03], -0.25);
  for (const e of [-0.7, 0.7]) {
    slat(e, 0, 0.17, [0.06, 0.43, 0.06]);
    slat(e, 0, -0.22, [0.06, 0.95, 0.06], -0.12);
    slat(e, 0.38, -0.02, [0.06, 0.05, 0.46]);
  }
  build.obstruct(X, Z, 0.6, 0.6, COURT_FLOOR - 1, COURT_FLOOR + 1);
}

/** The bowl on its foot, the child in it, the jet and the leaves around. */
function setFountain({ build, toWorld }, plants) {
  const { urns, water } = COURT_STONES;
  const [X, Z] = [0, -4.9];
  const outline = [
    [0, 0],
    [0.42, 0],
    [0.4, 0.12],
    [0.24, 0.22],
    [0.22, 0.45],
    [0.4, 0.56],
    [0.9, 0.68],
    [1.02, 0.78],
    [1.04, 0.88],
    [0.94, 0.88],
    [0.9, 0.78],
    [0, 0.74],
  ].map(([radius, high]) => new THREE.Vector2(radius, high));
  build.add(new THREE.LatheGeometry(outline, 32), urns, X, COURT_FLOOR, Z);
  build.add(new THREE.CylinderGeometry(0.91, 0.91, 0.02, 32), water, X, COURT_FLOOR + 0.82, Z);
  carveFountainChild(build, urns, [X, COURT_FLOOR + 0.78, Z], Math.PI);
  build.add(new THREE.CylinderGeometry(0.008, 0.012, 0.5, 6), water, X, COURT_FLOOR + 1.68, Z);
  build.obstruct(X, Z, 1, 1, COURT_FLOOR - 1, COURT_FLOOR + 1);
  const [x, y] = toWorld(X, Z);
  for (let i = 0; i < 26; i++) {
    const [angle, far] = [i * 2.4, 0.5 + (i % 5) * 0.16];
    plants.push(['fern', x + Math.cos(angle) * far, y + Math.sin(angle) * far, 0.62, COURT_FLOOR]);
  }
}

/** The floor of flat stones, with a kerb of granite towards the gravel in the west. */
function layCourtFloor({ build, floor }) {
  const { flags, joints, light } = COURT_STONES;
  const Y = COURT_FLOOR + 0.01;
  const edge = [
    [-6.2, -8.4],
    [6.2, -8.4],
    [6.2, -3.4],
    [2.1, 0.6],
    [-2.1, 0.6],
    [-6.2, -3.4],
  ];
  build.face(joints, ...edge.map(([X, Z]) => [X, Y - 0.012, Z]).reverse());
  layCrazyPaving(build, flags, edge, Y, 0.95);
  build.box(6.4, 0.3, 0.32, light, 0, Y - 0.27, -8.5);
  floor(-6.2, 6.2, -8.6, -3.4, [Y, Y]);
  floor(-3.4, 3.4, -3.4, -0.6, [Y, Y]);
}

/**
 * The walls that go out from the court to both sides, with their hedges and the flowers below them.
 *
 * @param {Object} axis - from alongParkAxis
 * @param {Array[]} hedges - where the hedges are added
 * @param {Array[]} plants - where the flowers are added
 */
function buildWings(axis, hedges, plants) {
  for (const line of COURT_WINGS) {
    for (let i = 0; i + 1 < line.length; i++) {
      const [from, to] = [line[i], line[i + 1]];
      const [x, y] = axis.toWorld((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 1.8);
      const top = Math.min(COURT_WALL_TOP, groundHeight(x, y) + 0.12);
      axis.wall(from, to, top - 2, top, 0.42, COURT_STONES.blocks);
      hedges.push([[axis.toWorld(...from), axis.toWorld(...to)], 0.75, 0.62, top]);
      const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
      for (let d = 0.8; d < long; d += 0.55) {
        const t = d / long;
        const out = 0.65 + ((d * 7) % 1) * 0.6;
        const spot = axis.toWorld(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - out);
        const kind = ['fern', 'larkspur', 'rose', 'marguerite'][Math.floor(d * 3.7) % 4];
        plants.push([kind, ...spot, 0.75 + ((d * 5) % 1) * 0.3]);
      }
    }
  }
}

/**
 * Builds the court.
 *
 * @param {Object} axis - from alongParkAxis
 */
export function buildSunkenCourt(axis) {
  const { build, wall, toWorld } = axis;
  const { blocks, light } = COURT_STONES;
  const [hedges, plants, urnFlowers] = [[], [], []];
  layCourtFloor(axis);
  layParkSteps(axis, light, [0, 1.5], [1.25, -1.6], [PARK_LEVEL, COURT_FLOOR]);
  for (const e of [-1, 1]) {
    for (const [X, Z] of [OUTER_PILLAR, MIDDLE_PILLAR, AXIS_PILLAR])
      raiseUrnPillar(axis, e * X, Z, urnFlowers);
    const [from, to] = [MIDDLE_PILLAR, AXIS_PILLAR].map(([X, Z]) => [e * X, Z]);
    wall(from, to, COURT_FLOOR - 0.3, COURT_WALL_TOP, 0.45, blocks);
    hedges.push([[toWorld(...from), toWorld(...to)], 0.75, 0.7, COURT_WALL_TOP]);
    layParkSteps(axis, light, [-5.12, 1.36], [e * 6.9, e * 4.1], [PARK_LEVEL - 0.15, COURT_FLOOR], true);
    // a low kerb in front of the bed at the foot of the outer wall
    wall([e * 3.4, -8.45], [e * 6.5, -8.45], COURT_FLOOR - 0.3, COURT_FLOOR + 0.32, 0.3, light);
    setCourtBench(build, e * 3.55, -1.75, Math.PI + e * 0.78);
  }
  setFountain(axis, plants);
  buildWings(axis, hedges, plants);
  buildHedges(createHedgeMaterial(), hedges);
  growPlants(plants, 70);
  growPlants(urnFlowers, 90);
}
