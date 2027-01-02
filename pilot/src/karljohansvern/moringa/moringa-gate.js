/**
 * @file The gate to Horten Flyfabrikk at Møringa: a boom, two leaves of netting, signs, the fence towards the road, and
 * the roof over the passage between the two huts of the guard, KARLJOHANSVERN-076.
 *
 * The huts, the road and the line of the fence are in the aerial photo of 18 May 1964. The looks are from a printed
 * photo of the winter of 1968, when the yard had taken over (photographer unknown, used for comparison).
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { hangRoundSign } from '../../outdoors/round-sign.js';
import { wireNetting } from '../../outdoors/wire-netting.js';

/** The posts of the gate, to the left and the right for the one who comes, in metres east and north. */
const BOOM_POSTS = [
  [2254.4, 5184],
  [2262.9, 5185.4],
];

/** The fence from the gate to the road, and along the road. */
const WORKS_FENCE = [
  [2262.9, 5185.4],
  [2269.6, 5188.2],
  [2275.2, 5200],
  [2281.8, 5212.4],
];

/** The passage between the huts: its middle, direction, half the length and width, and height of eaves and ridge. */
const GUARD_PASSAGE = { at: [2249.75, 5184], angle: 1.66, half: [2.7, 2.1], eaves: 2.15, ridge: 3.15 };

/** Paint of the gate. */
const GATE_LOOKS = {
  steel: paint('#33363a', { roughness: 0.6 }),
  white: paint('#e6e3d9', { roughness: 0.6 }),
  red: paint('#a8332c', { roughness: 0.6 }),
  tarred: paint('#3c3129', { kind: 1 }),
  felt: paint('#3b3835', { roughness: 0.95 }),
};

/**
 * A leaf of steel and netting, that stands open.
 *
 * @param {number[]} post - metres east and north of the post it hangs on
 * @param {number} turn - which way it points from the post, in radians from the east
 * @param {number} long - metres
 */
function hangNetLeaf(post, turn, long) {
  const build = createBuilder(...post, groundHeight(...post), turn);
  const { steel } = GATE_LOOKS;
  build.box(0.14, 2.5, 0.14, steel, 0, -0.3, 0);
  for (const X of [0.15, long]) build.box(0.06, 2, 0.06, steel, X, 0.15, 0);
  for (const high of [0.15, 1.15, 2.1]) build.box(long, 0.06, 0.06, steel, long / 2, high, 0);
  for (const e of [-1, 1])
    build.box(Math.hypot(long, 1.9), 0.05, 0.05, steel, long / 2, 1.13, 0, 0, 0, e * Math.atan2(1.9, long));
  build.face(wireNetting(), [0.15, 0.15, 0], [long, 0.15, 0], [long, 2.15, 0], [0.15, 2.15, 0]);
  build.obstruct(long / 2, 0, long / 2, 0.15);
  build.finish();
}

/**
 * The boom with its counterweight on a post. It stands up, so that one may pass.
 *
 * @param {Object} build - builder along the line of the gate, with the left post at 0
 * @param {number} long - metres between the posts
 */
function raiseGateBoom(build, long) {
  const { white, red, tarred } = GATE_LOOKS;
  const [X, high, Z, lift] = [long + 0.3, 1.05, 0.75, 1.15];
  build.box(0.2, 1.5, 0.2, tarred, X, -0.35, Z);
  const along = (t) => [X - Math.cos(lift) * t, high + Math.sin(lift) * t];
  const piece = (from, to, thick, material) => {
    const [x, y] = along((from + to) / 2);
    build.box(to - from, thick, 0.09, material, x, y - thick / 2, Z + 0.16, 0, 0, -lift);
  };
  piece(-1.7, -0.2, 0.4, white);
  const bars = 7;
  const step = (long - 0.4) / bars;
  for (let i = 0; i < bars; i++) piece(-0.2 + i * step, -0.2 + (i + 1) * step, 0.11, i % 2 ? red : white);
  const [x, y] = along(long * 0.62);
  hangRoundSign(build, ['25', 'Km'], 74, [x, y, Z + 0.24], 0);
}

/**
 * Fence of netting on posts of steel.
 *
 * @param {number[][]} line - metres east and north
 */
function fenceWorks(line) {
  const { steel } = GATE_LOOKS;
  const netting = wireNetting();
  for (const [i, [bx, by]] of line.slice(1).entries()) {
    const [ax, ay] = line[i];
    const long = Math.hypot(bx - ax, by - ay);
    const [low, far] = [groundHeight(ax, ay), groundHeight(bx, by)];
    const build = createBuilder(ax, ay, low, Math.atan2(by - ay, bx - ax));
    const at = (X) => ((far - low) * X) / long;
    const count = Math.round(long / 2.8);
    for (let k = 0; k <= count; k++) {
      const X = (long * k) / count;
      build.box(0.07, 2.4, 0.07, steel, X, at(X) - 0.3, 0);
    }
    const slope = Math.atan2(far - low, long);
    for (const high of [0.08, 2.02])
      build.box(long, 0.03, 0.03, steel, long / 2, at(long / 2) + high, 0, 0, 0, slope);
    build.face(netting, [0, 0, 0], [long, at(long), 0], [long, at(long) + 2.05, 0], [0, 2.05, 0]);
    build.obstruct(long / 2, 0, long / 2, 0.2);
    build.finish();
  }
}

/**
 * The roof over the passage between the huts, on posts with braces, and a low rail towards the road.
 */
function roofPassage() {
  const { at, angle, half, eaves, ridge } = GUARD_PASSAGE;
  const build = createBuilder(...at, groundHeight(...at), angle);
  const { tarred, felt } = GATE_LOOKS;
  const [long, wide] = half;
  const slope = Math.atan2(ridge - eaves, wide);
  for (const e of [-1, 1]) {
    const Z = (e * wide) / 2;
    build.box(
      2 * long,
      0.07,
      Math.hypot(wide, ridge - eaves) + 0.35,
      felt,
      0,
      (eaves + ridge) / 2,
      Z,
      e * slope,
    );
    build.box(2 * long, 0.14, 0.12, tarred, 0, eaves - 0.18, e * (wide - 0.3));
    for (const X of [-long + 0.15, long - 0.15]) {
      build.box(0.13, eaves + 0.2, 0.13, tarred, X, -0.25, e * (wide - 0.3));
      const inwards = -Math.sign(X);
      build.box(
        0.09,
        0.09,
        0.95,
        tarred,
        X + inwards * 0.33,
        eaves - 0.55,
        e * (wide - 0.3),
        0,
        Math.PI / 2,
        0.8,
      );
    }
  }
  const rail = wide - 0.3;
  for (const high of [0.15, 0.9]) build.box(2 * long - 2, 0.07, 0.06, tarred, 1, high, rail);
  for (let X = 0.1 - long + 2; X < long; X += 0.16) build.box(0.06, 0.75, 0.03, tarred, X, 0.17, rail);
  build.obstruct(1, rail, long - 1, 0.1);
  build.finish();
}

/**
 * Builds the gate of the works.
 */
export function buildMoringaGate() {
  const [[ax, ay], [bx, by]] = BOOM_POSTS;
  const angle = Math.atan2(by - ay, bx - ax);
  const long = Math.hypot(bx - ax, by - ay);
  const build = createBuilder(ax, ay, groundHeight((ax + bx) / 2, (ay + by) / 2), angle);
  raiseGateBoom(build, long);
  hangRoundSign(build, ['25', 'Km'], 74, [long + 1.1, 1.75, 0.14], 0);
  build.finish();
  hangNetLeaf(BOOM_POSTS[0], angle + Math.PI / 2 + 0.25, 3.6);
  hangNetLeaf(BOOM_POSTS[1], angle + 0.28, 4.2);
  fenceWorks(WORKS_FENCE);
  roofPassage();
}
