/**
 * @file The shore by the lighthouse on Bastøy: the boathouse of concrete with its round roof, BASTOY-035, and the
 * two jetties.
 *
 * Places are from the aerial photo of 1964, heights from the laser scan, and looks from Widerøe's photo of 1970.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { flatWall } from '../church/rooms/church-shapes.js';
import { fenceLighthouse } from './lighthouse-fence.js';
import { LIGHT_PAINT } from './lighthouse-paint.js';

/** The boathouse: its middle, direction, half length and width, and heights above the sea. */
const LIGHT_BOATHOUSE = {
  ...{ at: [4471.7, 188.3], angle: 1.45, half: [3.8, 2.4], floor: 2.02, foot: 1.2, spring: 4.2, top: 5.7 },
  door: { half: 1.15, high: 2.05 },
};

/** The jetties: both ends, width at both ends, and height of the deck there. */
const LIGHT_JETTIES = {
  north: { from: [4472.15, 192.1], to: [4475.7, 226.4], wide: [2.5, 3.1], deck: [2, 1.5] },
  east: { from: [4510.8, 149.2], to: [4527.3, 151.8], wide: [2.4, 2.4], deck: [1.75, 1.3] },
};

/**
 * The round roof and the gables of the boathouse.
 */
function buildLightBoathouse() {
  const { at, angle, half, floor, foot, spring, top, door } = LIGHT_BOATHOUSE;
  const build = createBuilder(...at, 0, angle);
  const [a, b] = half;
  const { concrete, iron, door: wood } = LIGHT_PAINT;
  const roof = paint('#928f78', { kind: 5, side: 2 });
  const red = paint('#6d2529', { kind: 1 });
  const wall = paint('#c9c6bb', { kind: 5, side: 2 });
  // the arc of the roof, from side to side
  const rise = top - spring;
  const radius = (b * b + rise * rise) / (2 * rise);
  const reach = Math.asin(b / radius);
  const steps = 16;
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const turn = reach * ((2 * i) / steps - 1);
    return [Math.sin(turn) * radius, top - radius + Math.cos(turn) * radius];
  });
  const o = 0.12;
  for (let i = 0; i < steps; i++) {
    const [[z0, y0], [z1, y1]] = [arc[i], arc[i + 1]];
    build.face(roof, [-a - o, y0 + o, z0], [a + o, y0 + o, z0], [a + o, y1 + o, z1], [-a - o, y1 + o, z1]);
    for (const X of [-a - o, a + o])
      build.face(roof, [X, y0, z0], [X, y0 + o, z0], [X, y1 + o, z1], [X, y1, z1]);
  }
  for (const e of [-1, 1]) build.box(2 * a, spring + 0.1 - foot, 0.18, wall, 0, foot, e * (b - 0.09));
  // the gable towards the store, and the one with the door
  const { half: w, high } = door;
  const head = Array.from({ length: 9 }, (_, i) => {
    const turn = Math.PI * (1 - i / 8);
    return [Math.cos(turn) * w, floor + high + Math.sin(turn) * 0.32];
  });
  const outline = [[-b, foot], ...arc.map(([z, y]) => [z, y + 0.05]), [b, foot]];
  const opening = [[-w, floor - 0.02], ...head, [w, floor - 0.02]];
  build.add(flatWall('g', -a, outline), wall, 0, 0, 0);
  build.add(flatWall('g', a, outline, [opening]), wall, 0, 0, 0);
  for (const e of [-1, 1]) {
    build.box(0.07, high, w - 0.02, red, a - 0.12, floor, (e * w) / 2);
    build.box(0.03, 0.05, w * 0.7, iron, a - 0.07, floor + 0.45, (e * w) / 2);
    build.box(0.03, 0.05, w * 0.7, iron, a - 0.07, floor + 1.6, (e * w) / 2);
  }
  build.face(red, ...head.map(([z, y]) => [a - 0.12, y, z]));
  build.box(0.08, 0.16, 0.05, iron, a - 0.05, floor + 1, 0.1);
  // timber on trestles on both sides, and a rusty buoy on the beach
  const ground = (X, Z) => groundHeight(...outOf(LIGHT_BOATHOUSE, X, Z));
  const planks = paint('#c2b48d', { kind: 1 });
  for (const [X, Z, long] of [
    [1.5, -4.2, 4.2],
    [2.6, 4, 3.4],
  ]) {
    const low = ground(X, Z);
    for (const e of [-1, 1]) build.box(0.14, 0.34, 1.1, wood, X + e * long * 0.32, low - 0.05, Z);
    for (let i = 0; i < 9; i++)
      build.box(
        long - (i % 3) * 0.3,
        0.07,
        0.24,
        planks,
        X,
        low + 0.29 + 0.08 * Math.floor(i / 3),
        Z - 0.3 + 0.3 * (i % 3),
      );
  }
  const buoy = new THREE.CylinderGeometry(0.42, 0.42, 1.5, 18).rotateZ(Math.PI / 2);
  build.add(buoy, paint('#9a5a35', { roughness: 0.9 }), 6.4, ground(6.4, 4.2) + 0.36, 4.2, 0, 0.5);
  build.add(
    new THREE.TorusGeometry(0.42, 0.05, 6, 18),
    concrete,
    6.4,
    ground(6.4, 4.2) + 0.36,
    4.2,
    0,
    0.5 + Math.PI / 2,
  );
  build.obstruct(0, 0, a + 0.25, b + 0.25);
  build.finish();
}

/**
 * A point beside something, on the map.
 *
 * @param {{at: number[], angle: number}} thing - its middle and direction
 * @param {number} X - metres along it
 * @param {number} Z - metres across
 * @returns {number[]} metres east and north
 */
function outOf({ at: [x, y], angle }, X, Z) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x + cos * X + sin * Z, y + sin * X - cos * Z];
}

/**
 * A jetty cast in concrete, with weed where the sea reaches it.
 *
 * @param {Object} jetty - one of LIGHT_JETTIES
 * @param {boolean} hasTrack - rails for the boats, and a small crane at the end
 */
function castJetty({ from, to, wide, deck }, hasTrack) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const long = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const at = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const build = createBuilder(...at, 0, angle);
  const { iron } = LIGHT_PAINT;
  const top = paint('#b3a987', { kind: 5, side: 2 });
  const side = paint('#8e897d', { kind: 5, side: 2 });
  const weed = paint('#4a4c38', { kind: 5, side: 2 });
  const [a, w0, w1] = [long / 2, wide[0] / 2, wide[1] / 2];
  const [h0, h1] = deck;
  build.face(top, [-a, h0, w0], [a, h1, w1], [a, h1, -w1], [-a, h0, -w0]);
  for (const [low, highs, material, out] of [
    [0.75, [h0, h1], side, 0],
    [-3, [0.75, 0.75], weed, 0.02],
  ]) {
    for (const e of [-1, 1])
      build.face(
        material,
        [-a, low, e * (w0 + out)],
        [a, low, e * (w1 + out)],
        [a, highs[1], e * (w1 + out)],
        [-a, highs[0], e * (w0 + out)],
      );
    build.face(
      material,
      [a + out, low, -w1],
      [a + out, low, w1],
      [a + out, highs[1], w1],
      [a + out, highs[1], -w1],
    );
  }
  if (hasTrack) {
    const rust = paint('#6e4a38', { roughness: 0.85, metalness: 0.2 });
    const tilt = Math.atan2(h1 - h0, long);
    for (const e of [-1, 1])
      build.box(long - 0.6, 0.07, 0.07, rust, -0.2, (h0 + h1) / 2, e * 0.42, 0, 0, tilt);
    // the crane by the outer corner
    const [X, Z] = [a - 1.4, -w1 + 0.65];
    build.box(0.75, 0.08, 0.75, rust, X, h1, Z);
    build.add(new THREE.CylinderGeometry(0.14, 0.14, 1.75, 14), rust, X, h1 + 0.9, Z);
    build.box(0.09, 1.7, 0.09, rust, X - 0.34, h1, Z);
    build.box(0.5, 0.09, 0.12, rust, X - 0.16, h1 + 1.7, Z);
    build.add(new THREE.CylinderGeometry(0.1, 0.1, 0.4, 12).rotateX(Math.PI / 2), iron, X - 0.2, h1 + 0.9, Z);
    build.obstruct(X, Z, 0.55, 0.5);
    for (const u of [-0.2, 0.45])
      build.box(0.3, 0.28, 0.12, iron, a * u, (h0 + h1) / 2 + (h1 - h0) * u * 0.5, w1 - 0.2);
  }
  build.finish();
  addFloor({ at, angle, half: [a + 0.1, Math.min(w0, w1) - 0.05], heights: [h0, h1], along: 'x' });
}

/**
 * Builds the boathouse, the jetties and the fence.
 */
export function buildLighthouseShore() {
  if (isStanding('BASTOY-035')) buildLightBoathouse();
  castJetty(LIGHT_JETTIES.north, true);
  castJetty(LIGHT_JETTIES.east, false);
  fenceLighthouse();
}
