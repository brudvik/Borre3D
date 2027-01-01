/**
 * @file What was laid at the monuments: beds with low plants, and the wreaths from the morning of 17 May.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';

/** Colours of the things at the foot of the monuments. */
const WREATH_PAINTS = {
  soil: ['#4a3a2c', {}],
  leaves: ['#50703a', { side: 2 }],
  spruce: ['#2f4a2c', { side: 2 }],
  red: ['#b3352f', { side: 2 }],
  white: ['#efece2', { side: 2 }],
  blue: ['#27406f', { side: 2 }],
  rose: ['#d98a9c', { side: 2 }],
};

/** The paints, made when they are needed. */
const wreathPaint = (name) => paint(...WREATH_PAINTS[name]);

/**
 * A wreath of spruce with flowers and a ribbon in the colours of the flag, which leans against a stone.
 *
 * @param {Object} build - builder of the monument
 * @param {number[]} spot - X, Y and Z of its lowest point
 * @param {number} turn - radians around the vertical axis; without a turn it is seen from +Z
 */
export function layWreath(build, [X, Y, Z], turn) {
  const random = createRandom(Math.round(X * 100 + Z * 10) + 17);
  const [radius, thick, lean] = [0.27, 0.065, 0.32];
  const frame = new THREE.Matrix4()
    .makeRotationFromEuler(new THREE.Euler(-lean, turn, 0, 'YXZ'))
    .setPosition(X, Y + radius + thick, Z);
  const put = (shape, mat) => build.add(shape.applyMatrix4(frame), wreathPaint(mat), 0, 0, 0);
  put(new THREE.TorusGeometry(radius, thick * 0.8, 8, 26), 'spruce');
  for (let i = 0; i < 90; i++) {
    const [around, side] = [random() * Math.PI * 2, random() * Math.PI * 1.4 - 0.7];
    const out = radius + Math.cos(side) * thick * (random() < 0.5 ? -1 : 1);
    const twig = new THREE.ConeGeometry(0.018, 0.1, 4);
    twig.rotateZ(around + random() * 1.2).rotateX(random() * 0.8);
    twig.translate(Math.cos(around) * out, Math.sin(around) * out, 0.03 + Math.sin(side) * thick * 0.6);
    put(twig, 'spruce');
  }
  for (let i = 0; i < 17; i++) {
    const around = -0.9 + (i % 9) * 0.23 + random() * 0.1;
    const flower = new THREE.SphereGeometry(0.03 + random() * 0.012, 7, 5).scale(1, 1, 0.6);
    flower.translate(Math.cos(around) * radius, Math.sin(around) * radius, thick + random() * 0.02);
    put(flower, ['red', 'white', 'red', 'rose'][i % 4]);
  }
  // the two ends of the ribbon hang from the lower part
  for (const side of [-1, 1])
    for (const [i, colour] of ['red', 'white', 'blue', 'white', 'red'].entries()) {
      const stripe = new THREE.BoxGeometry(i == 2 ? 0.03 : 0.018, 0.3, 0.006);
      stripe.translate((i - 2) * 0.021, 0, 0).rotateZ(side * 0.38);
      stripe.translate(side * 0.1, -radius * 0.55, thick + 0.012);
      put(stripe, colour);
    }
}

/**
 * A square bed of low green plants with a few flowers, around the foot of a monument.
 *
 * @param {Object} build - builder of the monument
 * @param {number} inner - half the width of the stone in the middle, in metres
 * @param {number} outer - half the width of the bed
 * @param {Object} [more] - `level`, the height of the ground at X and Z, and `hasEdging`, small white flowers along the
 *   edge
 */
export function plantMonumentBed(build, inner, outer, { level = () => 0, hasEdging = false } = {}) {
  const random = createRandom(Math.round(outer * 100));
  const soil = new THREE.PlaneGeometry(outer * 2, outer * 2, 8, 8).rotateX(-Math.PI / 2);
  const points = soil.attributes.position;
  for (let i = 0; i < points.count; i++) {
    // the next outermost points are moved out to the edge, where the soil goes steeply down into the ground
    const [X, Z] = [points.getX(i), points.getZ(i)].map((at) => {
      const isNextToEdge = Math.abs(Math.abs(at) - outer * 0.75) < 0.01;
      return isNextToEdge ? Math.sign(at) * (outer - 0.05) : at;
    });
    const isEdge = Math.max(Math.abs(X), Math.abs(Z)) > outer - 0.01;
    points.setXYZ(i, X, level(X, Z) + (isEdge ? -0.2 : 0.035), Z);
  }
  soil.computeVertexNormals();
  build.add(soil, wreathPaint('soil'), 0, 0, 0);
  for (let i = 0; i < outer * outer * 150; i++) {
    const [X, Z] = [random() * 2 - 1, random() * 2 - 1].map((share) => share * (outer - 0.16));
    if (Math.max(Math.abs(X), Math.abs(Z)) < inner + 0.08) continue;
    // a tuft of leaves that lean outwards
    const [high, turn] = [0.09 + random() * 0.08, random() * 6];
    for (let k = 0; k < 5; k++) {
      const leaf = new THREE.CircleGeometry(0.035 + random() * 0.02, 5).scale(1, 1.4, 1).rotateX(-0.9);
      leaf.translate(0, high, 0.04).rotateY(turn + k * 1.26);
      build.add(leaf, wreathPaint(k % 2 ? 'leaves' : 'spruce'), X, level(X, Z) + 0.03, Z);
    }
    if (random() < 0.25)
      build.add(
        new THREE.IcosahedronGeometry(0.026, 0),
        wreathPaint(random() < 0.7 && !hasEdging ? 'white' : 'red'),
        ...[X, level(X, Z) + high + 0.07, Z],
      );
  }
  if (!hasEdging) return;
  for (let i = 0; i < outer * 260; i++) {
    const [along, out] = [(random() * 2 - 1) * (outer - 0.12), outer - 0.12 - random() * 0.22];
    const [X, Z] = [
      [along, out],
      [out, along],
      [along, -out],
      [-out, along],
    ][i % 4];
    const high = 0.05 + random() * 0.07;
    const blossom = new THREE.OctahedronGeometry(0.028 + random() * 0.018, 0).scale(1.2, 0.8, 1.2);
    build.add(blossom, wreathPaint(i % 5 ? 'white' : 'leaves'), X, level(X, Z) + high, Z, 0, random() * 3);
  }
}

/**
 * A low rail of wood on short posts that bends around the back of a monument, with a border of flowers behind it.
 *
 * @param {Object} build - builder of the monument
 * @param {number} radius - of the rail, in metres
 * @param {Function} level - the height of the ground at X and Z
 */
export function bendLowRail(build, radius, level) {
  const random = createRandom(388);
  const [first, last, pieces] = [1.75, Math.PI * 2 - 1.75, 13];
  const step = (last - first) / pieces;
  const at = (turn, out) => [Math.sin(turn) * out, Math.cos(turn) * out];
  const wood = paint('#6d5a45', { kind: 1 });
  for (let i = 0; i <= pieces; i++) {
    const [X, Z] = at(first + i * step, radius);
    build.box(0.09, 0.5, 0.09, wood, X, level(X, Z) - 0.25, Z, 0, first + i * step);
    if (i == pieces) break;
    const [middle, half] = [first + (i + 0.5) * step, radius * Math.cos(step / 2)];
    const [U, W] = at(middle, half);
    const long = 2 * radius * Math.sin(step / 2) + 0.05;
    build.box(long, 0.12, 0.045, wood, U, level(U, W) + 0.13, W, 0, middle);
  }
  for (let i = 0; i < 700; i++) {
    const [X, Z] = at(first + random() * (last - first), radius + 0.12 + random() * 0.5);
    const isFlower = i % 3 == 0;
    const shape = isFlower
      ? new THREE.OctahedronGeometry(0.035 + random() * 0.015, 0)
      : new THREE.CircleGeometry(0.06, 5).rotateX(-0.9);
    const colour = isFlower ? ['white', 'rose', 'white', 'red'][(i / 3) % 4] : i % 2 ? 'leaves' : 'spruce';
    const high = (isFlower ? 0.16 : 0.07) + random() * 0.09;
    build.add(shape, wreathPaint(colour), X, level(X, Z) + high, Z, 0, random() * 6);
  }
}

/**
 * The slope of the ground around a monument: the height at X and Z above the height that it is built from.
 *
 * @param {number[]} box - metres east and north, the direction, and as number six the height it is built from,
 *   when that is not the ground in the middle
 */
export const slopeAround =
  ([x, y, angle, , , base = groundHeight(x, y)]) =>
  (X, Z) =>
    groundHeight(
      x + X * Math.cos(angle) + Z * Math.sin(angle),
      y + X * Math.sin(angle) - Z * Math.cos(angle),
    ) - base;
