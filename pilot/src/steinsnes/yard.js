/**
 * @file What stands on the gravel yard of Steinsnes havn: the slipway with its rails, the cranes, benches, and
 * the poles with the rope that the boats are tied to.
 *
 * Measured and drawn after Widerøe's colour photo 002486 of 1960.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { ropeGeometry } from '../landmarks/fleet.js';
import { PIER_TOP } from '../landmarks/harbour-piers.js';
import { DRIFTWOOD, SEABED, UPRIGHT } from '../landmarks/harbour-quay.js';
import { alongLine, SOUTH_MOLE } from './berths.js';

/** The blue-grey paint of the crane. */
const CRANE_PAINT = paint('#8796a0', { roughness: 0.6 });

/** Rusty iron. */
const SLIP_IRON = paint('#5d4a3f', { roughness: 0.8 });

/** Ropes between the poles. */
const LINE_ROPE = paint('#6f6858');

/** The slipway, from the yard down into the water. */
const SLIP = [
  [1542.6, 2063.2],
  [1559, 2058.4],
  [1571, 2054.2],
  [1583, 2050],
];

/** Where the poles in the harbour stand, in metres east. They keep the same distance from the southern mole. */
const POLE_PLACES = [1583.5, 1598, 1612, 1626, 1640, 1654, 1668, 1682, 1696, 1710, 1724];

/** Metres from the middle of the southern mole to the poles. */
const POLE_DISTANCE = 13.2;

/**
 * The rails on their sleepers.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function laySlipway(parts) {
  walkAlong(
    SLIP,
    (x, y, long, angle) => {
      const at = (along) =>
        Math.max(groundHeight(x + Math.cos(angle) * along, y + Math.sin(angle) * along), SEABED);
      const [from, to] = [at(-long / 2), at(long / 2)];
      const [middle, slope] = [(from + to) / 2, Math.atan2(to - from, long)];
      const build = createBuilder(x, y, middle, angle, parts);
      build.box(0.2, 0.12, 2, DRIFTWOOD, 0, 0.01, 0, 0, 0, slope);
      for (const e of [-1, 1]) build.box(long + 0.05, 0.09, 0.07, SLIP_IRON, 0, 0.12, e * 0.72, 0, 0, slope);
    },
    1,
  );
  // the cradle that the boats stand on
  const [x, y] = [1545.4, 2062.4];
  const build = createBuilder(x, y, groundHeight(x, y), -0.285, parts);
  for (const e of [-1, 1]) build.box(3, 0.18, 0.2, DRIFTWOOD, 0, 0.32, e * 0.72);
  for (const X of [-1.2, 0, 1.2]) build.box(0.2, 0.16, 1.9, DRIFTWOOD, X, 0.5, 0);
  for (const X of [-1.2, 1.2])
    for (const e of [-1, 1])
      build.add(
        new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12).rotateX(Math.PI / 2),
        SLIP_IRON,
        X,
        0.3,
        e * 0.72,
      );
}

/**
 * The slewing crane on a block of concrete, and the winch with a jib beside it.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function raiseCranes(parts) {
  const [x, y] = [1551, 2063.4];
  const build = createBuilder(x, y, groundHeight(x, y), 0.35, parts);
  build.box(1.9, 0.75, 1.9, PIER_TOP, 0, -0.1, 0);
  build.add(new THREE.CylinderGeometry(0.17, 0.24, 1.7, 12), CRANE_PAINT, 0, 1.5, 0);
  build.box(0.55, 0.7, 0.5, CRANE_PAINT, -0.05, 1.5, 0);
  // the jib rises evenly, and gets thinner
  const jib = new THREE.CylinderGeometry(0.07, 0.15, 5.4, 8).rotateZ(-Math.PI / 2);
  build.add(jib, CRANE_PAINT, 2.6, 2.95, 0, 0, 0, 0.19);
  build.add(new THREE.CylinderGeometry(0.015, 0.015, 1.5, 5), SLIP_IRON, 5.2, 2.7, 0);
  build.add(new THREE.TorusGeometry(0.1, 0.025, 6, 12, 4.4), SLIP_IRON, 5.2, 1.88, 0);
  obstacles.push([x, y, 0.35, 1, 1]);

  const [a, b] = [1547.4, 2063.9];
  const winch = createBuilder(a, b, groundHeight(a, b), 0.35, parts);
  winch.box(1.7, 0.55, 1.4, PIER_TOP, 0, -0.1, 0);
  winch.box(0.16, 1.5, 0.16, SLIP_IRON, 0, 0.45, 0);
  winch.add(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 12).rotateX(Math.PI / 2), SLIP_IRON, 0.15, 1.15, 0);
  winch.add(new THREE.TorusGeometry(0.33, 0.03, 6, 16), SLIP_IRON, 0.15, 1.15, 0.36);
  winch.add(new THREE.CylinderGeometry(0.045, 0.06, 3.1, 6), UPRIGHT, 0.5, 2.9, 0, 0, 0, -0.32);
  obstacles.push([a, b, 0.35, 0.9, 0.8]);
}

/**
 * Two benches by the northern mole, and a pole with a lamp.
 *
 * @param {Map} parts - parts of the harbour by material
 */
function placeBenches(parts) {
  for (const [x, y, angle] of [
    [1570.4, 2066.2, 0.5],
    [1566.3, 2080, 0.1],
  ]) {
    const build = createBuilder(x, y, groundHeight(x, y), angle, parts);
    for (const X of [-0.75, 0.75]) build.box(0.1, 0.44, 0.42, DRIFTWOOD, X, -0.02, 0);
    for (const Z of [-0.13, 0.13]) build.box(1.9, 0.05, 0.22, DRIFTWOOD, 0, 0.42, Z);
    obstacles.push([x, y, angle, 0.95, 0.25]);
  }
}

/**
 * Poles in the harbour with a rope from one to the next.
 *
 * @param {Map} parts - parts of the harbour by material
 * @returns {number[][]} points of the rope: metres east and north, and height
 */
export function stretchLine(parts) {
  const points = [];
  const poles = POLE_PLACES.map((x) => {
    const [y, degrees] = alongLine(SOUTH_MOLE.line, x);
    const turn = (degrees * Math.PI) / 180;
    return [x - Math.sin(turn) * POLE_DISTANCE, y + Math.cos(turn) * POLE_DISTANCE];
  });
  const build = createBuilder(0, 0, 0, 0, parts);
  poles.forEach(([x, y], i) => {
    const high = 1.5 + (i % 3) * 0.45;
    const pole = new THREE.CylinderGeometry(0.07, 0.1, high - SEABED, 7);
    createBuilder(x, y, 0, 0, parts).add(
      pole,
      UPRIGHT,
      0,
      (high + SEABED) / 2,
      0,
      0,
      0,
      0.03 * ((i % 3) - 1),
    );
    if (!i) return;
    const [a, b] = poles[i - 1];
    build.add(ropeGeometry([a, b, 1.1], [x, y, 1.1], 0.35, 0.014), LINE_ROPE, 0, 0, 0);
    for (let t = 0.05; t < 1; t += 0.1)
      points.push([a + (x - a) * t, b + (y - b) * t, Math.max(1.1 - 1.4 * t * (1 - t), SEA_LEVEL)]);
  });
  return points;
}

/**
 * Iron posts along the edge of a mole, where boats are tied.
 *
 * @param {Object} mole - middle line, width and height
 * @param {number} side - 1 for the northern edge, and -1 for the southern
 * @param {Map} parts - parts of the harbour by material
 * @returns {number[][]} metres east and north, and height
 */
export function setMooringPosts({ line, wide, high }, side, parts) {
  const posts = [];
  for (let x = line[1][0]; x < line.at(-1)[0]; x += 3.1) {
    const y = alongLine(line, x)[0] + side * (wide / 2 - 0.25);
    const post = new THREE.CylinderGeometry(0.045, 0.045, 0.5, 7);
    createBuilder(x, y, high, 0, parts).add(post, SLIP_IRON, 0, 0.22, 0);
    posts.push([x, y, high + 0.3]);
  }
  return posts;
}

/**
 * Places everything that stands on the yard.
 *
 * @param {Map} parts - parts of the harbour by material
 */
export function furnishYard(parts) {
  laySlipway(parts);
  raiseCranes(parts);
  placeBenches(parts);
}
