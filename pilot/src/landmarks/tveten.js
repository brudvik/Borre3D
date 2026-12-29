/**
 * @file What is drawn by hand at the farm Tveten: the veranda with a balcony, the entrance in the south, the gate of
 * the avenue, the wall towards the road, the weather vane on the barn, and the power line across the field.
 *
 * All of it follows Widerøe 002601 (1960, in colour) and 104620 and 104630 (17 September 1956). Places were measured in
 * the photos and in the aerial photo of 18 May 1964. The masts are drawn after Widerøe 012538 and 012543
 * (10 July 1948), and such masts are also in the film of the scout camp that summer.
 * The houses are in data/borre, BORRE-188 and BORRE-266 to BORRE-270, and the market garden is BORRE-271 to BORRE-275.
 */
import { createBuilder } from '../core/builder.js';
import { foundationStone, whitePaint } from '../core/building-parts.js';
import { vec3 } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { groundHeight } from '../core/terrain.js';
import { TOWN } from '../houses/town-records.js';
import { farmBuilder } from './farm-parts.js';
import { STONE } from '../shading/masonry.js';

/** The pillars of the gate, from south to north. The avenue goes between the two in the middle. */
const GATE_PILLARS = [
  [447.2, 1968],
  [445.8, 1979.4],
  [447.3, 1986.4],
  [458.4, 1994.2],
];

/** The iron fences beside the avenue. They curve between the pillars. */
const AVENUE_FENCES = [
  [GATE_PILLARS[0], [448.4, 1971], [448.6, 1974.6], [447.6, 1977.6], GATE_PILLARS[1]],
  [GATE_PILLARS[2], [447.7, 1988.6], [449.6, 1990.8], [453, 1992.8], GATE_PILLARS[3]],
];

/** The wall with white posts in front of the garden. */
const GARDEN_WALL = [
  [462.6, 1999.2],
  [474.4, 2014.6],
];

/** The masts of the power line, from the southwest to the northeast. The fourth stands beside the barn. The two first
 * were measured in 104620, the next two in 002601 and the aerial photo, and the last two in Widerøe 012538 (1948).
 * The place of the last one is the least certain. */
const MASTS = [
  [270, 1843],
  [313, 1907],
  [356, 1971],
  [400, 2034.4],
  [487, 2164],
  [526, 2222],
];

/** Height of the masts. */
const MAST_HEIGHT = 15;

/** The crossarms: metres below the top, how far out they reach, and the side that carries a wire (1 is southeast). */
const CROSSARMS = [
  [0.15, 1, -1],
  [0.9, 1.4, 1],
  [1.75, 1, -1],
];

/** Wrought iron and steel. */
const [WROUGHT_IRON, MAST_STEEL] = [paint('#2c2d2c'), paint('#5d5f5a')];

/** Brown porcelain on the crossarms. */
const INSULATOR = paint('#4a3a33');

/** The brown door in the entrance of the house. */
const TVETEN_DOOR = paint('#5a3426', { kind: 1 });

/** Light, rough stone in the pillars of the gate. */
const PILLAR_STONE = paint('#b5ada0', { kind: STONE.granite });

/**
 * A fence of iron bars between two points, on the wall or the ground below it.
 *
 * @param {number[][]} line - the ends in metres
 * @param {number} low - height of the lower rail above the ground
 * @param {number} high - height of the upper rail above the ground
 */
function addIronFence(line, low, high) {
  walkAlong(
    line,
    (x, y, long, angle) => {
      const build = farmBuilder([x, y, angle]);
      for (const Y of [low, high]) build.box(long + 0.04, 0.04, 0.04, WROUGHT_IRON, 0, Y, 0);
      const count = Math.round(long / 0.16);
      for (let i = 0; i < count; i++)
        build.box(0.022, high - low + 0.12, 0.022, WROUGHT_IRON, ((i + 0.5) / count - 0.5) * long, low, 0);
      build.finish();
      obstacles.push([x, y, angle, long / 2 + 0.1, 0.3]);
    },
    2.4,
  );
}

/** The pillars of the gate, with a slab and a round stone on top, and the iron fences beside the avenue. */
function buildAvenueGate() {
  for (const [x, y] of GATE_PILLARS) {
    const build = farmBuilder([x, y, 0.15]);
    build.box(0.95, 2.5, 0.95, PILLAR_STONE, 0, -0.6, 0);
    build.box(1.2, 0.16, 1.2, foundationStone, 0, 1.9, 0);
    build.box(0.7, 0.12, 0.7, foundationStone, 0, 2.06, 0);
    build.add(new THREE.SphereGeometry(0.27, 12, 8), foundationStone, 0, 2.38, 0);
    build.finish();
    obstacles.push([x, y, 0.15, 0.6, 0.6]);
  }
  for (const line of AVENUE_FENCES) addIronFence(line, 0.2, 1.35);
}

/** The low, white wall towards the road, with five posts and an iron fence between them. */
function buildGardenWall() {
  const [[x0, y0], [x1, y1]] = GARDEN_WALL;
  const angle = Math.atan2(y1 - y0, x1 - x0);
  for (let i = 0; i < 5; i++) {
    const [x, y] = [x0 + ((x1 - x0) * i) / 4, y0 + ((y1 - y0) * i) / 4];
    const build = farmBuilder([x, y, angle]);
    build.box(0.42, 1.55, 0.42, whitePaint, 0, -0.5, 0);
    build.box(0.54, 0.09, 0.54, whitePaint, 0, 1.05, 0);
    build.finish();
  }
  walkAlong(
    GARDEN_WALL,
    (x, y, long) => {
      const build = farmBuilder([x, y, angle]);
      build.box(long + 0.04, 0.95, 0.26, whitePaint, 0, -0.5, 0);
      build.finish();
    },
    1.6,
  );
  addIronFence(GARDEN_WALL, 0.5, 0.95);
}

/**
 * The veranda below the gable in the middle of the house. The balcony on its roof stands on two dark posts.
 *
 * @param {Object} build - builder of the house, where X runs north and Z towards the road
 * @param {number} drop - from the ground floor down to the ground in front, in metres
 */
function addBalconyVeranda(build, drop) {
  const [from, to, wall, out, top] = [-2.15, 2.65, 4.4, 6.25, 2.75];
  const [middle, long, depth] = [(from + to) / 2, to - from, out - wall];
  build.box(long, drop + 1.4, depth, foundationStone, middle, 0.35 - drop - 1.4, wall + depth / 2);
  build.box(long + 0.5, 0.16, depth + 0.25, whitePaint, middle, top, wall + depth / 2);
  for (const X of [from + 0.12, to - 0.12]) {
    build.box(0.15, top - 0.35, 0.15, WROUGHT_IRON, X, 0.35, out - 0.15);
    build.box(0.05, 0.05, depth, WROUGHT_IRON, X, 1.2, wall + depth / 2);
    for (let i = 1; i < 10; i++)
      build.box(0.025, 0.85, 0.025, WROUGHT_IRON, X, 0.35, wall + (i / 10) * depth);
  }
  // the railing in front, on the north side of the steps
  build.box(2.4, 0.05, 0.05, WROUGHT_IRON, to - 1.3, 1.2, out - 0.12);
  for (let i = 0; i < 15; i++)
    build.box(0.025, 0.85, 0.025, WROUGHT_IRON, to - 0.2 - i * 0.16, 0.35, out - 0.12);
  // the balcony
  const [a, b, edge] = [from - 0.15, to + 0.15, out];
  build.box(b - a, 0.06, 0.07, whitePaint, middle, top + 1, edge);
  for (const X of [a, b]) build.box(0.07, 0.06, depth, whitePaint, X, top + 1, wall + depth / 2);
  for (let i = 0; i <= 32; i++)
    build.box(0.035, 0.86, 0.035, whitePaint, a + (i / 32) * (b - a), top + 0.15, edge);
  for (const X of [a, b])
    for (let i = 1; i < 12; i++)
      build.box(0.035, 0.86, 0.035, whitePaint, X, top + 0.15, wall + (i / 12) * depth);
  // the double door with panes, and the steps down to the garden
  build.box(1.3, 2.15, 0.06, whitePaint, 0.25, 0.36, wall + 0.04);
  for (const e of [-1, 1])
    build.window('l', 0.25 + e * 0.29, 0.95, 2.3, 0.4, wall + 0.05, {
      columns: 1,
      crossBars: 2,
      sill: false,
    });
  const steps = Math.max(2, Math.ceil((0.35 + drop) / 0.18));
  for (let i = 1; i <= steps; i++)
    build.box(1.5, 1.2, 0.36, foundationStone, -1.15, 0.35 - i * 0.18 - 1.2, out + i * 0.32 - 0.16);
  build.obstruct(middle, wall + depth / 2, long / 2 + 0.1, depth / 2 + 0.1);
}

/**
 * The brown door towards the road in the entrance at the south end, with two steps.
 *
 * @param {Object} build - builder of the house
 * @param {number} drop - from the ground floor down to the ground in front, in metres
 */
function addSouthDoor(build, drop) {
  const [X, wall] = [-7.5, 4.1];
  build.box(1.14, 2.2, 0.05, whitePaint, X, 0.3, wall + 0.02);
  build.box(0.95, 2.05, 0.05, TVETEN_DOOR, X, 0.35, wall + 0.05);
  const steps = Math.max(2, Math.ceil((0.35 + drop) / 0.19));
  for (let i = 0; i < steps; i++)
    build.box(1.5, 1.2, 0.4, foundationStone, X, 0.35 - i * 0.19 - 1.2, wall + 0.2 + i * 0.34);
}

/** The tall pipe of the boiler house in the market garden, and the chimney on the part of its barn that stands out. */
function addNurseryChimneys() {
  const boiler = farmBuilder([364.8, 1908.6, 0]);
  boiler.add(new THREE.CylinderGeometry(0.2, 0.2, 5.6, 10), paint('#3a3431'), 0, 5.6, 0);
  boiler.finish();
  const barn = farmBuilder([393.8, 1938.8, 1.283]);
  barn.box(0.55, 2.4, 0.55, foundationStone, 0, 5.9, 0);
  barn.finish();
}

/** The weather vane on the south gable of the barn. */
function addBarnVane() {
  const { box, base } = TOWN.find(({ id }) => id == 'BORRE-266').buildings[0];
  const build = createBuilder(box[0], box[1], base, box[2]);
  const [X, ridge] = [-box[3] / 2, box[6]];
  build.box(0.05, 1.3, 0.05, WROUGHT_IRON, X, ridge, 0);
  build.box(0.55, 0.3, 0.03, WROUGHT_IRON, X + 0.2, ridge + 0.95, 0, 0, 0.5);
  build.box(0.4, 0.05, 0.03, WROUGHT_IRON, X - 0.25, ridge + 1.05, 0, 0, 0.5);
  build.finish();
}

/** The masts: four thin legs that lean towards each other, with braces between them, a plate halfway up and
 * three crossarms. */
function raiseMasts() {
  const angle = Math.atan2(MASTS[1][1] - MASTS[0][1], MASTS[1][0] - MASTS[0][0]) - Math.PI / 2;
  for (const [x, y] of MASTS) {
    const build = farmBuilder([x, y, angle]);
    const half = (Y) => 0.42 - (0.24 * Y) / MAST_HEIGHT;
    build.box(1.3, 0.8, 1.3, foundationStone, 0, -0.6, 0);
    const lean = Math.atan2(half(0) - half(MAST_HEIGHT), MAST_HEIGHT);
    const middle = half(MAST_HEIGHT / 2);
    for (const e of [-1, 1])
      for (const f of [-1, 1])
        build.box(0.08, MAST_HEIGHT, 0.08, MAST_STEEL, e * middle, 0, f * middle, -f * lean, 0, e * lean);
    const levels = 17;
    for (let i = 0; i < levels; i++) {
      const [low, high] = [i, i + 1].map((k) => (k * MAST_HEIGHT) / levels);
      const wide = 2 * half((low + high) / 2);
      const slope = Math.atan2(high - low, wide) * (i % 2 ? 1 : -1);
      const long = Math.hypot(high - low, wide);
      for (const e of [-1, 1]) {
        build.box(long, 0.04, 0.04, MAST_STEEL, 0, (low + high) / 2, (e * wide) / 2, 0, 0, slope);
        build.box(0.04, 0.04, long, MAST_STEEL, (e * wide) / 2, (low + high) / 2, 0, slope, 0, 0);
      }
    }
    build.box(0.62, 0.55, 0.62, MAST_STEEL, 0, MAST_HEIGHT * 0.47, 0);
    for (const [below, out, side] of CROSSARMS) {
      build.box(2 * out, 0.1, 0.1, MAST_STEEL, 0, MAST_HEIGHT - below, 0);
      for (const inwards of [0.06, 0.32])
        build.box(0.09, 0.26, 0.09, INSULATOR, side * (out - inwards), MAST_HEIGHT - below + 0.1, 0);
    }
    build.finish();
    obstacles.push([x, y, angle, 0.65, 0.65]);
  }
  hangHighWires(angle);
}

/**
 * Hangs the three wires from mast to mast. They hang lower the longer it is between the masts.
 *
 * @param {number} angle - direction of the crossarms in radians
 */
function hangHighWires(angle) {
  const points = [];
  const [pieces, across] = [14, [Math.cos(angle), Math.sin(angle)]];
  for (let i = 1; i < MASTS.length; i++) {
    const pair = [MASTS[i - 1], MASTS[i]];
    const long = Math.hypot(pair[1][0] - pair[0][0], pair[1][1] - pair[0][1]);
    const drop = (long / 80) ** 2;
    for (const [below, out, side] of CROSSARMS) {
      const [from, to] = pair.map(([x, y]) => [
        x + across[0] * side * (out - 0.06),
        groundHeight(x, y) + MAST_HEIGHT - below + 0.36,
        -(y + across[1] * side * (out - 0.06)),
      ]);
      for (let k = 0; k < pieces; k++)
        for (const u of [k / pieces, (k + 1) / pieces]) {
          const [x, up, z] = from.map((value, axis) => value + (to[axis] - value) * u);
          points.push(vec3(x, up - 4 * u * (1 - u) * drop, z));
        }
    }
  }
  scene.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: '#33363a' }),
    ),
  );
}

/**
 * Builds the parts of Tveten that are drawn by hand.
 */
export function buildTveten() {
  const { box, base } = TOWN.find(({ id }) => id == 'BORRE-188').buildings[0];
  const [x, y, angle] = box;
  const build = createBuilder(x, y, base, angle);
  const drop = base - groundHeight(x + Math.sin(angle) * 7, y - Math.cos(angle) * 7);
  addBalconyVeranda(build, drop);
  addSouthDoor(build, drop);
  build.finish();
  addBarnVane();
  addNurseryChimneys();
  buildAvenueGate();
  buildGardenWall();
  raiseMasts();
}
