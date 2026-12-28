/**
 * @file The brass lamps in the church, and the old Borre cross with a lamp on each side.
 *
 * The three chandeliers hang above the aisle. The largest, to the west, has two tiers. The lamps have candles with
 * electric light, as in the photographs from 1964.
 */
import { churchBrass, churchPaint } from './church-paint.js';
import { CHANCEL, NAVE } from './church-plan.js';
import { flatWall, reveal, tube } from './church-shapes.js';
import { shine, flameAt, candle, chandelier } from './church-chandelier.js';

/**
 * Adds a flame that shines, for a single candle.
 *
 * @param {Object} build - builder from createBuilder
 */
export const candleFlame = (build) => (place) => {
  flameAt(build, place);
  shine([place[0] - 0.1, place[1] + 0.05, place[2]], 0.1);
};

/**
 * A lamp on a wall: a gilded frame with an arch, and three candles in front of it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, height of the candles, and Z of the wall
 * @param {number} turn - radians from south to the direction it faces
 * @param {number} strength - how much it lights
 */
function wallLamp(build, [X, y, Z], turn, strength = 0.34) {
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  const brass = churchBrass();
  const part = (w, h, d, u, up, out) =>
    build.box(w, h, d, brass, X + cos * u + sin * out, y + up, Z - sin * u + cos * out, 0, turn);
  part(0.2, 0.26, 0.012, 0, -0.08, 0.015);
  for (const e of [-1, 1]) {
    part(0.03, 0.32, 0.035, e * 0.105, -0.1, 0.03);
    part(0.045, 0.03, 0.05, e * 0.105, 0.2, 0.03);
  }
  part(0.25, 0.035, 0.05, 0, -0.13, 0.03);
  part(0.25, 0.03, 0.05, 0, 0.22, 0.03);
  part(0.12, 0.04, 0.035, 0, 0.25, 0.03);
  part(0.09, 0.05, 0.03, 0, -0.18, 0.025);
  for (const u of [-0.075, 0, 0.075]) {
    const out = u ? 0.09 : 0.13;
    part(0.012, 0.012, out, u, -0.075, out / 2);
    candle(build, [X + cos * u + sin * out, y - 0.05, Z - sin * u + cos * out], 0.07);
  }
  shine([X + sin * 0.3, y + 0.04, Z + cos * 0.3], strength);
}

/**
 * The cross from the Middle Ages between the windows. Its arms widen at the ends, and its edges are carved.
 *
 * @param {Object} build - builder from createBuilder
 */
export function hangBorreCross(build) {
  const [X, foot, top, across] = [2.72, 1.56, 4.57, 3.68];
  const wood = churchPaint('#2b1f1b', { side: 2, roughness: 0.7 });
  const half = (away) => 0.125 + 0.018 * Math.sin(away * 34);
  const right = [];
  // up along the right side of the foot, out along the arm, back, and up to the top
  right.push(
    [0.23, foot],
    [0.23, foot + 0.12],
    [0.25, foot + 0.16],
    [0.2, foot + 0.36],
    [0.24, foot + 0.4],
    [0.13, foot + 0.58],
  );
  for (let y = foot + 0.62; y < across - 0.16; y += 0.045) right.push([half(y), y]);
  for (let u = 0.16; u < 0.78; u += 0.045) right.push([u, across - half(u)]);
  right.push(
    [0.82, across - 0.18],
    [0.9, across - 0.2],
    [1.07, across - 0.23],
    [1.07, across + 0.23],
    [0.9, across + 0.2],
    [0.82, across + 0.18],
  );
  for (let u = 0.77; u > 0.15; u -= 0.045) right.push([u, across + half(u)]);
  for (let y = across + 0.16; y < top - 0.32; y += 0.045) right.push([half(y), y]);
  right.push([0.17, top - 0.27], [0.19, top - 0.16], [0.24, top - 0.1], [0.24, top]);
  const outline = [...right, ...right.map(([u, y]) => [-u, y]).reverse()].map(([u, y]) => [X + u, y]);
  const Z = NAVE.half - 0.075;
  build.add(flatWall('l', Z, outline), wood, 0, 0, 0);
  build.add(reveal('l', Z, outline, NAVE.half, outline), wood, 0, 0, 0);
  // the carving is a plait along the middle of each arm
  const carved = churchPaint('#3d2c25', { roughness: 0.6 });
  const plait = (from, to, place) => {
    for (const e of [-1, 1]) {
      const points = [];
      for (let i = 0; i <= 40; i++) {
        const u = from + ((to - from) * i) / 40;
        points.push(place(u, e * 0.05 * Math.sin((i * Math.PI) / 4)));
      }
      build.add(tube(points, 0.014, 5, 80), carved, 0, 0, 0);
    }
  };
  plait(foot + 0.1, top - 0.08, (u, v) => [X + v, u, Z - 0.004]);
  plait(-1.0, 1.0, (u, v) => [X + u, across + v, Z - 0.004]);
  for (const e of [-1, 1]) wallLamp(build, [X + e * 0.72, 1.74, NAVE.half], Math.PI, 0.4);
}

/**
 * One of the two lamps in the chancel: three candles on a cross of wood, on a rod with balls.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, height of the candles, and Z
 */
function chancelLamp(build, [X, y, Z]) {
  const [iron, red] = [churchPaint('#2a2826', { metalness: 0.5, roughness: 0.5 }), churchPaint('#9a4a35')];
  build.box(0.012, CHANCEL.ceiling - y - 0.1, 0.012, iron, X, y + 0.1, Z);
  for (let at = y + 0.7; at < CHANCEL.ceiling - 0.2; at += 0.62)
    build.add(new THREE.SphereGeometry(0.03, 10, 8), iron, X, at, Z);
  build.box(0.05, 0.3, 0.05, red, X, y - 0.14, Z);
  build.add(new THREE.CylinderGeometry(0.03, 0.05, 0.05, 8), iron, X, y - 0.16, Z);
  for (let i = 0; i < 3; i++) {
    const turn = (i * 2 * Math.PI) / 3 + 0.5;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const arm = [
      [0, -0.1, 0],
      [0.1 * cos, -0.13, 0.1 * sin],
      [0.19 * cos, -0.05, 0.19 * sin],
    ];
    build.add(tube(arm, 0.012), iron, X, y, Z);
    candle(build, [X + 0.19 * cos, y - 0.03, Z + 0.19 * sin], 0.1);
  }
  shine([X, y + 0.12, Z], 0.55);
}

/**
 * Hangs all lamps.
 *
 * @param {Object} build - builder from createBuilder
 */
export function hangChurchLamps(build) {
  chandelier(build, -1, 2.95, {
    size: 1.12,
    tiers: [
      [0.62, 0.2, 8, 0],
      [0.42, 0.52, 8, 0.5],
    ],
    rod: 'chain',
  });
  shine([-1, 3.55, 0], 1.5);
  chandelier(build, 2.3, 2.95, { size: 0.86, tiers: [[0.52, 0.22, 8, 0]], rod: 'balls' });
  shine([2.3, 3.35, 0], 0.85);
  chandelier(build, 5.7, 2.95, {
    size: 0.86,
    tiers: [
      [0.52, 0.2, 6, 0],
      [0.34, 0.45, 6, 0.5],
    ],
    rod: 'crosses',
  });
  shine([5.7, 3.4, 0], 1.0);
  chancelLamp(build, [13.5, 2.25, CHANCEL.north + 0.5]);
  chancelLamp(build, [13.5, 2.25, CHANCEL.south - 0.5]);
  const { west, half } = NAVE;
  for (const Z of [-3.7, 3.7]) wallLamp(build, [west, 1.62, Z], Math.PI / 2, 0.3);
  wallLamp(build, [-5.6, 1.62, half], Math.PI, 0.3);
  for (const X of [-1.2, 3.9]) wallLamp(build, [X, 1.62, -half], 0, 0.3);
  for (const Z of [-4.3, 4.2]) wallLamp(build, [west, 4.25, Z], Math.PI / 2, 0.3);
  for (const X of [-0.8, 4.4]) wallLamp(build, [X, 4.75, -half], 0, 0.28);
  wallLamp(build, [-9.56, 2.6, 1.35], -Math.PI / 2, 0.45);
}
