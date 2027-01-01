/**
 * @file The cranes of the naval yard: tall cranes on rails by the docks, the slip and the quay, the long crane bridge
 * over the store of plates, and the stacks of steel. Places are from the aerial photo of 18 May 1964, the looks from
 * Widerøe 181761 of 7 September 1967.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { createRandom } from '../../core/random.js';
import { groundHeight } from '../../core/terrain.js';
import { lineBetween } from '../../horten/canal-moorings.js';
import { CABIN_GLASS, layBar } from '../ships/ship-hull.js';

/** Paint of the cranes and rust of the plates. */
const CRANE_LOOKS = {
  legs: paint('#a9b3b3', { roughness: 0.7 }),
  jib: paint('#b9953f', { roughness: 0.7 }),
  red: paint('#9a3b35', { roughness: 0.7 }),
  white: paint('#d5d5cd', { roughness: 0.7 }),
  rail: paint('#5d5650', { roughness: 0.6, metalness: 0.4 }),
  rust: paint('#68463b', { roughness: 0.95 }),
  steel: paint('#62605d', { roughness: 0.85 }),
};

/**
 * The cranes: metres east and north, direction of the rails, the height of the legs and the length of the jib, where
 * the jib points and how steeply, and the colour of the cab. `tower` has legs of lattice. Degrees all through.
 */
const CRANES = [
  { at: [1686, 5058], rails: -60, legs: 17, jib: 38, points: 135, lift: 35, cab: 'white', tower: true },
  { at: [1663, 5030], rails: -60, legs: 20, jib: 34, points: 80, lift: 52, cab: 'red', tower: true },
  { at: [1754, 5040], rails: -69.5, legs: 15, jib: 62, points: 122, lift: 28, cab: 'red' },
  { at: [1771, 5147], rails: -69.5, legs: 15, jib: 42, points: 205, lift: 68, cab: 'red' },
  { at: [1702.5, 4806], rails: -60, legs: 9, jib: 42, points: 209, lift: 30, cab: 'white' },
  { at: [1743.5, 4730], rails: -60, legs: 9, jib: 34, points: 281, lift: 32, cab: 'white' },
  { at: [1886, 4778], rails: 45, legs: 7, jib: 20, points: 20, lift: 40, cab: 'white' },
];

/** The rails of the cranes: the line in the middle between them, and metres from one to the other. */
const CRANE_TRACKS = [
  [[1616.5, 5181.5], [1697, 5042], 5],
  [[1591, 5159], [1670, 5020], 5],
  [[1677.5, 5263], [1758, 5043], 6],
  [[1722, 5278], [1802, 5063], 6],
  [[1611, 4963], [1752, 4719], 5],
];

/** The crane bridge over the store of plates: both ends, and metres between the legs. */
const CRANE_BRIDGE = {
  ends: [
    [1701, 4855.5],
    [1822, 4920],
  ],
  step: 19,
  high: 9.5,
};

/** The round tank of steel by the slip: metres east and north, its width and its height. */
const STEEL_TANK = [1674, 5173.5, 9, 8.5];

/** Where steel lay: a corner region as the middle, half the length and width, degrees, and the number of stacks. */
const STEEL_STORES = [
  [[1762, 4882], 55, 6, 28, 26],
  [[1715, 4866], 10, 7, 28, 7],
  [[1645, 5160], 14, 20, -60, 16],
  [[1760, 5180], 12, 16, -69, 9],
  [[1730, 4775], 5, 26, 30, 12],
  [[1765, 4727], 9, 12, 30, 9],
  [[1700, 5060], 12, 14, -60, 9],
  [[1940, 4962], 16, 9, 28, 9],
  [[1600, 5085], 12, 18, -60, 10],
];

/**
 * A beam of lattice: four bars that come closer together, with braces between them.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - its paint
 * @param {number[]} from - X, height and Z
 * @param {number[]} to - X, height and Z
 * @param {number[]} wide - its width at both ends
 */
export function layLattice(build, material, from, to, [w0, w1]) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const ahead = b.clone().sub(a);
  const long = ahead.length();
  ahead.normalize();
  const upright = Math.abs(ahead.y) > 0.95;
  const across = new THREE.Vector3()
    .crossVectors(ahead, new THREE.Vector3(upright ? 1 : 0, upright ? 0 : 1, 0))
    .normalize();
  const over = new THREE.Vector3().crossVectors(across, ahead);
  const corner = (way, i, j) => {
    const half = (w0 + (w1 - w0) * way) / 2;
    return a
      .clone()
      .lerp(b, way)
      .addScaledVector(across, i * half)
      .addScaledVector(over, j * half)
      .toArray();
  };
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const thick = Math.max(0.1, Math.max(w0, w1) * 0.07);
  const count = Math.max(2, Math.round(long / Math.max(w0, w1) / 1.15));
  corners.forEach(([i, j], n) => {
    layBar(build, material, corner(0, i, j), corner(1, i, j), thick);
    const [k, l] = corners[(n + 1) % 4];
    for (let s = 0; s < count; s++) {
      const [here, there] =
        (s + n) % 2
          ? [
              [i, j],
              [k, l],
            ]
          : [
              [k, l],
              [i, j],
            ];
      layBar(build, material, corner(s / count, ...here), corner((s + 1) / count, ...there), thick * 0.6);
    }
  });
}

/**
 * Stands one crane on its rails.
 *
 * @param {Object} crane - one of `CRANES`
 * @param {Map} parts - materials and geometries shared by the cranes
 */
function raiseCrane({ at: [x, y], rails, legs, jib, points, lift, cab, tower }, parts) {
  const turn = (rails * Math.PI) / 180;
  const ground = groundHeight(x, y);
  const foot = createBuilder(x, y, ground, turn, parts);
  const paints = CRANE_LOOKS;
  const spread = tower ? 2.8 : 3.4;
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      foot.box(1.6, 0.7, 0.5, paints.rail, s * spread, 0.1, e * spread * 0.9);
      if (!tower)
        layBar(foot, paints.legs, [s * spread, 0.6, e * spread * 0.9], [s * 1.1, legs * 0.62, e * 1.1], 0.7);
      foot.obstruct(s * spread, e * spread * 0.9, 0.9, 0.5);
    }
  if (tower) layLattice(foot, paints.legs, [0, 0.5, 0], [0, legs, 0], [5.4, 4]);
  else {
    for (const e of [-1, 1]) layBar(foot, paints.legs, [-spread, 2.4, e * 2.7], [spread, 2.4, e * 2.7], 0.4);
    foot.add(new THREE.CylinderGeometry(1.1, 1.5, legs * 0.42, 14), paints.legs, 0, legs * 0.79, 0);
  }
  foot.add(new THREE.CylinderGeometry(2.3, 2.3, 0.5, 18), paints.rail, 0, legs, 0);
  const build = createBuilder(x, y, ground + legs, (points * Math.PI) / 180, parts);
  build.box(6.4, 3, 4, paints[cab], -1.6, 0.25, 0);
  build.box(1.2, 1.2, 3.6, CABIN_GLASS, 1.3, 1.5, 0);
  build.box(1.6, 1.8, 3.6, paints.rail, -5.2, 0.3, 0);
  const rise = (lift * Math.PI) / 180;
  const tip = [2 + Math.cos(rise) * jib, 1 + Math.sin(rise) * jib, 0];
  layLattice(build, paints.jib, [1.6, 1, 0], tip, [2.2, 0.7]);
  layLattice(build, paints.legs, [-1.5, 3.2, 0], [-2.5, 9.5, 0], [2.4, 0.6]);
  for (const Z of [-0.3, 0.3]) layBar(build, paints.rail, [-2.5, 9.4, Z], [tip[0], tip[1], Z], 0.07);
  const hook = Math.min(tip[1] + 2, 16);
  layBar(build, paints.rail, tip, [tip[0], tip[1] - hook, 0], 0.07);
  build.box(0.5, 0.9, 0.5, paints.jib, tip[0], tip[1] - hook - 0.9, 0);
}

/**
 * Lays the rails of the cranes.
 *
 * @param {Map} parts - materials and geometries shared by the cranes
 */
function layCraneTracks(parts) {
  for (const [from, to, wide] of CRANE_TRACKS) {
    const { x, y, angle, long } = lineBetween([from, to]);
    const build = createBuilder(x, y, 0, angle, parts);
    const count = Math.ceil(long / 12);
    const heightAt = (X) => groundHeight(x + Math.cos(angle) * X, y + Math.sin(angle) * X) + 0.08;
    for (let i = 0; i < count; i++) {
      const [a, b] = [i, i + 1].map((n) => -long / 2 + (long * n) / count);
      for (const e of [-1, 1])
        layBar(
          build,
          CRANE_LOOKS.rail,
          [a, heightAt(a), (e * wide) / 2],
          [b, heightAt(b), (e * wide) / 2],
          0.14,
        );
    }
  }
}

/**
 * Builds the long crane bridge over the store of plates, with its small white crane.
 *
 * @param {Map} parts - materials and geometries shared by the cranes
 */
function buildCraneBridge(parts) {
  const { ends, step, high } = CRANE_BRIDGE;
  const { x, y, angle, long } = lineBetween(ends);
  const ground = groundHeight(x, y);
  const build = createBuilder(x, y, ground, angle, parts);
  const { white, jib, legs } = CRANE_LOOKS;
  for (const Z of [-3, 3]) layLattice(build, legs, [-long / 2, high, Z], [long / 2, high, Z], [1.5, 1.5]);
  for (let X = -long / 2 + 3; X < long / 2; X += step) {
    for (const Z of [-3, 3]) {
      for (const s of [-1, 1])
        layBar(build, legs, [X + s * 1.6, 0, Z * 1.25], [X + s * 0.5, high - 0.6, Z], 0.3);
      build.obstruct(X, Z * 1.25, 1.8, 0.3);
    }
    layBar(build, legs, [X, high - 0.9, -3], [X, high - 0.9, 3], 0.35);
  }
  build.box(5, 1, 7.4, white, 12, high + 0.9, 0);
  build.box(3, 2.4, 3, white, 12, high + 1.9, 0);
  layBar(build, jib, [12, high + 3, 0], [12, high + 5.5, 11], 0.45);
}

/**
 * Lays stacks of plates and beams where the photo shows them.
 *
 * @param {Map} parts - materials and geometries shared by the cranes
 */
function stackSteel(parts) {
  const random = createRandom(1964);
  for (const [[x, y], half, wide, degrees, count] of STEEL_STORES) {
    const angle = (degrees * Math.PI) / 180;
    for (let i = 0; i < count; i++) {
      const [X, Z] = [(random() * 2 - 1) * half, (random() * 2 - 1) * wide];
      const [east, north] = [
        x + Math.cos(angle) * X + Math.sin(angle) * Z,
        y + Math.sin(angle) * X - Math.cos(angle) * Z,
      ];
      const ground = groundHeight(east, north);
      if (ground < 1.2) continue;
      const build = createBuilder(
        east,
        north,
        ground,
        angle + (random() > 0.7 ? Math.PI / 2 : 0) + (random() - 0.5) * 0.2,
        parts,
      );
      const [l, w, h] = [3 + random() * 5, 1.2 + random() * 1.6, 0.25 + random() * 0.9];
      const look = random() > 0.35 ? CRANE_LOOKS.rust : CRANE_LOOKS.steel;
      for (const s of [-1, 1]) build.box(0.25, 0.2, w, CRANE_LOOKS.rail, s * l * 0.3, 0, 0);
      if (random() > 0.4) build.box(l, h, w, look, 0, 0.2, 0);
      else for (let Q = -w / 2; Q <= w / 2; Q += 0.42) build.box(l + random(), 0.32, 0.26, look, 0, 0.2, Q);
      build.obstruct(0, 0, l / 2, w / 2);
    }
  }
}

/**
 * Builds the cranes, their rails, the crane bridge and the stacks of steel.
 *
 * @param {Map} parts - materials and geometries shared by the cranes
 */
export function buildYardCranes(parts) {
  for (const crane of CRANES) raiseCrane(crane, parts);
  layCraneTracks(parts);
  buildCraneBridge(parts);
  stackSteel(parts);
  const [x, y, across, high] = STEEL_TANK;
  const tank = createBuilder(x, y, groundHeight(x, y), 0, parts);
  tank.add(new THREE.CylinderGeometry(across / 2, across / 2, high, 28), CRANE_LOOKS.legs, 0, high / 2, 0);
  tank.obstruct(0, 0, across / 2, across / 2);
}
