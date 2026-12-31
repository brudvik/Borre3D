/**
 * @file What was laid at the monuments: beds with low plants, and the wreaths from the morning of 17 May.
 */
import { paint } from '../core/materials.js';
import { createRandom } from '../core/random.js';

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
 * A bed of low green plants with a few flowers, around the foot of a monument.
 *
 * @param {Object} build - builder of the monument
 * @param {number} inner - half the width of the stone in the middle, in metres
 * @param {number} outer - half the width of the bed
 * @param {boolean} [isRound] - a round bed and not a square one
 */
export function plantMonumentBed(build, inner, outer, isRound = false) {
  const random = createRandom(Math.round(outer * 100));
  const soil = isRound
    ? new THREE.CylinderGeometry(outer, outer + 0.12, 0.3, 28)
    : new THREE.BoxGeometry(outer * 2, 0.3, outer * 2);
  build.add(soil, wreathPaint('soil'), 0, -0.14, 0);
  for (let i = 0; i < outer * outer * 150; i++) {
    const [X, Z] = [(random() * 2 - 1) * outer, (random() * 2 - 1) * outer];
    const isInStone = Math.max(Math.abs(X), Math.abs(Z)) < inner + 0.08;
    if (isInStone || (isRound && Math.hypot(X, Z) > outer)) continue;
    // a tuft of leaves that lean outwards
    const [high, turn] = [0.09 + random() * 0.08, random() * 6];
    for (let k = 0; k < 5; k++) {
      const leaf = new THREE.CircleGeometry(0.035 + random() * 0.02, 5).scale(1, 1.4, 1).rotateX(-0.9);
      leaf.translate(0, high, 0.04).rotateY(turn + k * 1.26);
      build.add(leaf, wreathPaint(k % 2 ? 'leaves' : 'spruce'), X, 0.03, Z);
    }
    if (random() < 0.25)
      build.add(
        new THREE.IcosahedronGeometry(0.026, 0),
        wreathPaint(random() < 0.7 ? 'white' : 'red'),
        ...[X, high + 0.07, Z],
      );
  }
}
