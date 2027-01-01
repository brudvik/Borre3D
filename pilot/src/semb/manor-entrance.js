/**
 * @file The way in at Semb: three granite steps between two lions, a porch with two columns, a balcony with an iron
 * railing and geraniums above it, and the double door with its fanlight.
 */
import { paint } from '../core/materials.js';
import { raiseFigure } from '../monuments/cast-figures.js';
import { growPlants } from '../outdoors/plant-cards.js';
import { STONE } from '../shading/masonry.js';
import { growClimber } from './manor-climbers.js';
import { MANOR_AXIS, MANOR_BODY, MANOR_PLACE, MANOR_PORTAL } from './manor-plan.js';
import { MANOR_WHITE, MANOR_ZINC } from './manor-roof.js';

/** Granite of the steps. */
export const MANOR_GRANITE = paint('#9b9992', { kind: STONE.granite });

/** Iron of the railings. */
export const MANOR_IRON = paint('#2b2d2c', { metalness: 0.35, roughness: 0.55 });

/** The front door and its panes. That it was dark green is assumed. */
const [SEMB_DOOR, SEMB_PANE] = [paint('#2f3d33', { roughness: 0.55 }), paint('#3b474b', { roughness: 0.08 })];

/** Light stone that the figures are carved in. */
export const FIGURE_STONE = paint('#e6e1d3', { kind: 5 });

/** The lions and their pedestals are painted white. */
const LION_WHITE = paint('#e9e6dc', { roughness: 0.75 });

/** The same paint on the lions themselves, with dirt in the hollows. */
const LION_COAT = paint('#e9e6dc', { roughness: 0.75, vertexColors: true });

/** How far the lowest step is below the ground floor. */
const STEPS_DOWN = 0.45;

/**
 * A column with a foot and a head, a little thinner at the top.
 *
 * @param {Object} build - builder
 * @param {number[]} place - X, Y of the foot, and Z
 * @param {number} height - metres
 * @param {number} radius - at the foot
 */
export function raiseManorColumn(build, [X, Y, Z], height, radius) {
  const ring = (top, foot, high, y) =>
    build.add(new THREE.CylinderGeometry(top, foot, high, 22), MANOR_WHITE, X, Y + y + high / 2, Z);
  build.box(radius * 2.5, 0.08, radius * 2.5, MANOR_WHITE, X, Y, Z);
  ring(radius * 1.08, radius * 1.18, 0.08, 0.08);
  ring(radius * 0.86, radius, height - 0.36, 0.16);
  ring(radius * 1.15, radius * 0.92, 0.09, height - 0.2);
  build.box(radius * 2.45, 0.11, radius * 2.45, MANOR_WHITE, X, Y + height - 0.11, Z);
}

/**
 * An iron railing with a cross and a ring in every panel.
 *
 * @param {Object} build - builder
 * @param {number[]} from - X and Z
 * @param {number[]} to - X and Z
 * @param {number} floor - height of the floor
 * @param {number} [high] - metres
 */
export function layIronRailing(build, from, to, floor, high = 0.86) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const turn = -Math.atan2(to[1] - from[1], to[0] - from[0]);
  const count = Math.max(1, Math.round(length / 0.62));
  const at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  const [X, Z] = at(0.5);
  for (const [y, thick] of [
    [0.08, 0.025],
    [high - 0.035, 0.04],
  ])
    build.box(length, thick, thick, MANOR_IRON, X, floor + y, Z, 0, turn);
  for (let i = 0; i <= count; i++)
    build.box(0.03, high, 0.03, MANOR_IRON, at(i / count)[0], floor, at(i / count)[1]);
  const [wide, tall] = [length / count, high - 0.12];
  for (let i = 0; i < count; i++) {
    const [px, pz] = at((i + 0.5) / count);
    for (const e of [-1, 1]) {
      const bar = new THREE.BoxGeometry(Math.hypot(wide, tall), 0.016, 0.016);
      bar.applyMatrix4(new THREE.Matrix4().makeRotationZ(e * Math.atan2(tall, wide)));
      build.add(bar, MANOR_IRON, px, floor + 0.09 + tall / 2, pz, 0, turn);
    }
    build.add(
      new THREE.TorusGeometry(0.075, 0.01, 6, 14),
      MANOR_IRON,
      px,
      floor + 0.09 + tall / 2,
      pz,
      0,
      turn,
    );
  }
}

/**
 * A leaf of the front door: a panel below, and a pane with a round top above.
 *
 * @param {Object} build - builder of the leaf
 * @param {number} width - negative when the leaf lies the other way
 * @param {number} height - metres
 */
export function buildFrontLeaf(build, width, height) {
  const [middle, size] = [width / 2, Math.abs(width)];
  build.box(size, height, 0.05, SEMB_DOOR, middle, 0, 0);
  const pane = new THREE.Shape();
  const [half, foot, spring] = [0.17, 0.95, 1.55];
  pane.moveTo(-half, foot);
  pane.lineTo(half, foot);
  pane.lineTo(half, spring);
  pane.absarc(0, spring, half, 0, Math.PI, false);
  for (const e of [-1, 1]) {
    const turn = e > 0 ? 0 : Math.PI;
    build.add(new THREE.ShapeGeometry(pane), SEMB_PANE, middle, 0, e * 0.028, 0, turn);
    build.box(size - 0.26, 0.5, 0.02, SEMB_DOOR, middle, 0.2, e * 0.03);
    for (const u of [-0.06, 0.06]) build.box(0.014, 0.72, 0.012, SEMB_DOOR, middle + u, 0.95, e * 0.034);
    for (const y of [1.15, 1.35, 1.55]) build.box(0.34, 0.014, 0.012, SEMB_DOOR, middle, y, e * 0.034);
    const brass = paint('#b39a5c', { metalness: 0.6, roughness: 0.35 });
    build.box(0.045, 0.22, 0.015, brass, width - Math.sign(width) * 0.07, 0.95, e * 0.035);
    build.box(0.12, 0.022, 0.022, brass, width - Math.sign(width) * 0.12, 1.06, e * 0.07);
  }
}

/**
 * The door case with the fanlight, a pane with rings of lead.
 *
 * @param {Object} build - builder
 */
function buildFanlight(build) {
  const face = MANOR_BODY.z;
  build.box(1.75, 0.66, 0.06, MANOR_WHITE, MANOR_AXIS, 2.34, face + 0.02);
  build.box(1.5, 0.42, 0.05, SEMB_PANE, MANOR_AXIS, 2.46, face + 0.035);
  for (const u of [-0.5, 0, 0.5])
    build.add(new THREE.TorusGeometry(0.19, 0.014, 6, 20), SEMB_DOOR, MANOR_AXIS + u, 2.67, face + 0.065);
  for (const u of [-0.75, -0.25, 0.25, 0.75])
    build.box(0.03, 0.42, 0.03, SEMB_DOOR, MANOR_AXIS + u, 2.46, face + 0.06);
}

/**
 * A pedestal under a lion: a foot and a cap with mouldings, and a sunken panel on the front and on the sides.
 *
 * @param {Object} build - builder
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
function raiseLionPedestal(build, X, Z) {
  const [wide, deep] = [0.55, 0.64];
  const slab = (more, high, Y) => build.box(wide + more, high, deep + more, LION_WHITE, X, Y, Z);
  // the granite of the steps goes on under it
  build.box(wide + 0.2, 0.28, deep + 0.24, MANOR_GRANITE, X, -STEPS_DOWN, Z);
  slab(0.12, 0.1, -0.17);
  slab(0.07, 0.025, -0.07);
  slab(0, 0.315, -0.045);
  slab(0.04, 0.02, 0.25);
  slab(0.09, 0.02, 0.27);
  slab(0.13, 0.04, 0.29);
  // the frames around the panels
  const [low, high] = [0, 0.23];
  for (const [turn, half, out] of [
    [0, wide / 2, deep / 2],
    [Math.PI / 2, deep / 2, wide / 2],
    [-Math.PI / 2, deep / 2, wide / 2],
  ]) {
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const strip = (from, to, bottom, top) => {
      const u = (from + to) / 2;
      const [x, z] = [X + cos * u + sin * out, Z - sin * u + cos * out];
      build.box(to - from, top - bottom, 0.024, LION_WHITE, x, bottom, z, 0, turn);
    };
    strip(-half, half, low - 0.045, low);
    strip(-half, half, high, high + 0.03);
    for (const e of [-1, 1]) strip(e * (half - 0.04) - 0.04, e * (half - 0.04) + 0.04, low, high);
  }
}

/**
 * The lions on their pedestals, beside the steps. The tail lies on the side of the steps.
 *
 * @param {Object} build - builder
 */
function placeLions(build) {
  const [x, y, base, angle] = MANOR_PLACE;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const Z = MANOR_PORTAL.front + 0.34;
  for (const e of [-1, 1]) {
    const X = MANOR_AXIS + e * (MANOR_PORTAL.half + 0.14);
    raiseLionPedestal(build, X, Z);
    const spot = [x + X * cos + Z * sin, y + X * sin - Z * cos, base + 0.33];
    raiseFigure('semb-lion', spot, angle, 1, LION_COAT, e < 0);
    build.obstruct(X, Z, 0.45, 0.48);
  }
}

/**
 * Builds the porch and the balcony, and the steps that one can walk up.
 *
 * @param {Object} house - the ground floor
 */
export function buildManorEntrance(house) {
  const { outer: build } = house;
  const { half, front, top } = MANOR_PORTAL;
  const [X, face] = [MANOR_AXIS, MANOR_BODY.z];
  const deep = front - face;
  build.box(2 * half + 0.1, 0.16, deep + 0.06, MANOR_GRANITE, X, -0.16, face + deep / 2);
  build.box(2 * half - 0.2, 0.7, deep - 0.2, MANOR_GRANITE, X, -0.86, face + deep / 2);
  for (const [down, out] of [
    [0.15, 0.34],
    [0.3, 0.68],
  ])
    build.box(2 * half + 0.1, 0.6, out + 0.1, MANOR_GRANITE, X, -down - 0.6, front + out / 2 - 0.05);
  house.floor(X - half, X + half, face - 0.3, front, 0);
  house.floor(X - half, X + half, front, front + 0.9, 0, -STEPS_DOWN, 'z');
  buildFanlight(build);
  for (const e of [-1, 1]) {
    raiseManorColumn(build, [X + e * (half - 0.24), 0, front - 0.27], 2.78, 0.2);
    // half columns against the wall, and panels between them and the door
    build.box(0.32, 2.67, 0.1, MANOR_WHITE, X + e * (half - 0.24), 0, face + 0.05);
    build.box(0.42, 0.11, 0.16, MANOR_WHITE, X + e * (half - 0.24), 2.67, face + 0.06);
    build.box(0.05, 2.6, 0.05, MANOR_WHITE, X + e * 1.35, 0.05, face + 0.02);
    build.obstruct(X + e * (half - 0.24), front - 0.27, 0.3, 0.3);
  }
  // the beam, the cornice, and the floor of the balcony
  build.box(2 * half + 0.02, 0.3, deep, MANOR_WHITE, X, 2.78, face + deep / 2);
  build.box(2 * half + 0.3, 0.09, deep + 0.16, MANOR_WHITE, X, 3.08, face + deep / 2 + 0.06);
  build.box(2 * half + 0.5, 0.09, deep + 0.26, MANOR_WHITE, X, 3.17, face + deep / 2 + 0.11);
  build.box(2 * half + 0.54, 0.04, deep + 0.28, MANOR_ZINC, X, 3.26, face + deep / 2 + 0.12);
  build.box(2 * half - 0.1, 0.12, deep - 0.1, MANOR_ZINC, X, top, face + deep / 2 - 0.05);
  dressFrontBalcony(build);
  placeLions(build);
  for (const [at, wide, high] of [
    [4.9, 1.5, 3.9],
    [-3.35, 1.1, 2.7],
    [-5.7, 1, 2.2],
    [9.3, 0.9, 1.7],
  ])
    growClimber(build, 'l', [at, -0.45, face], [wide, high], 1);
}

/**
 * The railing of the balcony, with a box of geraniums all around.
 *
 * @param {Object} build - builder
 */
function dressFrontBalcony(build) {
  const { half, front } = MANOR_PORTAL;
  const [a, b, face, edge] = [MANOR_AXIS - half + 0.06, MANOR_AXIS + half - 0.06, MANOR_BODY.z, front - 0.06];
  const floor = 3.42;
  const [x, y, z, angle] = MANOR_PLACE;
  const plants = [];
  for (const [from, to] of [
    [
      [a, edge],
      [b, edge],
    ],
    [
      [a, face],
      [a, edge],
    ],
    [
      [b, face],
      [b, edge],
    ],
  ]) {
    layIronRailing(build, from, to, floor);
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const isAcross = from[0] == to[0];
    const box = isAcross ? [0.2, 0.17, length - 0.4] : [length, 0.17, 0.2];
    build.box(...box, SEMB_DOOR, (from[0] + to[0]) / 2, floor + 0.78, (from[1] + to[1]) / 2);
    for (let t = 0.12; t < length - 0.05; t += 0.17) {
      const [X, Z] = [from[0] + ((to[0] - from[0]) * t) / length, from[1] + ((to[1] - from[1]) * t) / length];
      if (isAcross && Z < face + 0.35) continue;
      plants.push([
        'geranium',
        x + Math.cos(angle) * X + Math.sin(angle) * Z,
        y + Math.sin(angle) * X - Math.cos(angle) * Z,
        0.8 + ((t * 7.3) % 0.35),
        z + floor + 0.92,
      ]);
    }
  }
  growPlants(plants, 90);
}
