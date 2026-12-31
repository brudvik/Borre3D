/**
 * @file The flagstones in Borre churchyard: from the gate to the west door, and on along the south side of the church,
 * where a bench stands. They are of all shapes, and grass grows in the joints.
 *
 * The walk from the gate is drawn after photographs from 2021 and 2026. A slide from 1964 (Olden, PA_AMO_1_115) shows
 * the stones and the bench on the south side, and the aerial photo of the same year shows where the walk goes.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';
import { tube } from './rooms/church-shapes.js';

/**
 * The walks: the line they follow, half the width at a distance from the start, half the width of the joints, the
 * height of the stones above the ground, the rows of them side by side, and the share of the outermost stones that the
 * grass has covered.
 */
const FLAGGED_WALKS = [
  {
    line: [
      [37.42, -12.51],
      [68.3, -8.02],
    ],
    // wider between the pillars of the gate
    half: (s) => 1.37 - 0.35 * Math.max(0, Math.min(1, (s - 1.7) / 0.8)),
    joint: 0.022,
    lift: 0.03,
    rows: 5,
    covered: 0,
    seed: 1100,
  },
  {
    line: [
      [66.7, -9.25],
      [67.6, -12.4],
      [71, -15],
      [75.5, -16.3],
      [84, -15.4],
      [98, -12.5],
      [108, -9.6],
      [113.4, -6.6],
    ],
    half: () => 0.95,
    joint: 0.05,
    lift: 0.014,
    rows: 3,
    covered: 0.18,
    seed: 1964,
  },
];

/** Metres along a walk from one corner of a stone to the next. */
const CORNER_STEP = 0.36;

/** Where the bench stands: metres east and north, and the direction along its seat. Its back is to the church. */
const CHURCH_BENCH = { x: 80.1, y: -15.1, angle: (8.5 * Math.PI) / 180, long: 1.5 };

/**
 * Is a point on one of the walks?
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function isOnChurchWalk(x, y) {
  return FLAGGED_WALKS.some(({ line }) =>
    line.slice(1).some(([x1, y1], i) => {
      const [x0, y0] = line[i];
      const [dx, dy] = [x1 - x0, y1 - y0];
      const share = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(x - x0 - share * dx, y - y0 - share * dy) < 1;
    }),
  );
}

/**
 * Shader code that takes away the blades of grass on the stones, which would else grow through them.
 *
 * @param {string} q - the point: metres east, and metres south
 * @param {string} height - the variable that is set to nothing
 */
export function churchWalkGlsl(q, height) {
  const pieces = FLAGGED_WALKS.flatMap(({ line }) => line.slice(1).map((to, i) => [line[i], to]));
  const number = (value) => value.toFixed(2);
  const tests = pieces.map(([[x0, y0], [x1, y1]]) => {
    const [from, along] = [
      `vec2(${number(x0)}, ${number(-y0)})`,
      `vec2(${number(x1 - x0)}, ${number(y0 - y1)})`,
    ];
    return `{ vec2 way = ${along}, off = ${q} - ${from};
      if (length(off - way * clamp(dot(off, way) / dot(way, way), 0., 1.)) < .92) ${height} = 0.; }`;
  });
  const points = FLAGGED_WALKS.flatMap(({ line }) => line);
  const [east, south] = [points.map(([x]) => x), points.map(([, y]) => -y)];
  const [low, high] = [Math.min, Math.max].map((end) => [end(...east), end(...south)]);
  return `if (${q}.x > ${number(low[0] - 1)} && ${q}.x < ${number(high[0] + 1)} &&
      ${q}.y > ${number(low[1] - 1)} && ${q}.y < ${number(high[1] + 1)}) {
    ${tests.join('\n    ')}
  }`;
}

/**
 * One stone: its face, and sides that go down into the ground.
 *
 * @param {number[][]} ring - the corners, metres along the walk and across it
 * @param {number} joint - half the width of the joint around it
 * @param {number} lift - height of the face above the ground
 * @param {function(number, number): number[]} toGround - from the walk to metres east and north
 */
function shapeFlagstone(ring, joint, lift, toGround) {
  const middle = [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
  const [positions, indices] = [[], []];
  const put = ([s, q], down) => {
    const [x, y] = toGround(s, q);
    positions.push(x, groundHeight(x, y) + lift - down, -y);
  };
  put(middle, 0);
  for (const down of [0, 0.09])
    for (const [s, q] of ring) {
      const [ds, dq] = [s - middle[0], q - middle[1]];
      const share = 1 - joint / Math.max(0.05, joint, Math.hypot(ds, dq));
      put([middle[0] + ds * share, middle[1] + dq * share], down);
    }
  for (let k = 0; k < 6; k++) {
    const n = (k + 1) % 6;
    indices.push(0, 1 + k, 1 + n, 1 + k, 7 + k, 7 + n, 1 + k, 7 + n, 1 + n);
  }
  const slab = buildGeometry(positions, Array(13 * 2).fill(0), indices).toNonIndexed();
  slab.computeVertexNormals();
  // the face is one even plane, or the light would show the six pieces that it is made of
  const normals = slab.attributes.normal;
  const face = [0, 1, 2, 3, 4, 5].flatMap((k) => [0, 1, 2].map((corner) => k * 9 + corner));
  const even = new THREE.Vector3();
  for (const i of face) even.add(new THREE.Vector3().fromBufferAttribute(normals, i));
  even.normalize();
  for (const i of face) normals.setXYZ(i, even.x, even.y, even.z);
  return slab;
}

/**
 * Lays one walk.
 *
 * @param {Object} build - builder at the origin
 * @param {Object} walk - from FLAGGED_WALKS
 * @param {THREE.Material[]} tones - the kinds of stone
 */
export function layWalk(build, { line, half, joint, lift, rows, covered, seed }, tones) {
  const next = createRandom(seed);
  const curve = new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, 0, y)));
  const long = curve.getLength();
  const toGround = (s, q) => {
    const [at, along] = [curve.getPointAt(s / long), curve.getTangentAt(s / long)];
    return [at.x - along.z * q, at.z + along.x * q];
  };
  const steps = Math.round(long / CORNER_STEP);
  // the corners are shared by the stones around them, so that the joints have the same width all the way
  const corners = new Map();
  const corner = (i, j) => {
    const key = i * 16 + j;
    if (!corners.has(key)) {
      const s = Math.max(0, Math.min(long, (i * long) / steps + (next() - 0.5) * 0.3));
      const reach = half(s);
      const isBorder = j == 0 || j == rows;
      const across = ((j / rows) * 2 - 1) * reach + (next() - 0.5) * (isBorder ? 0.1 : 0.26);
      corners.set(key, [s, Math.max(-reach, Math.min(reach, across))]);
    }
    return corners.get(key);
  };
  for (let j = 0; j < rows; j++)
    for (let i = -(j % 2); i < steps; i += 2) {
      const [a, b, c] = [i, i + 1, i + 2].map((k) => Math.max(0, Math.min(steps, k)));
      const [near, far] = [[a, b, c].map((k) => corner(k, j)), [c, b, a].map((k) => corner(k, j + 1))];
      const high = lift + next() * 0.4 * lift;
      const tone = tones[Math.floor(next() * tones.length)];
      const isOutermost = j == 0 || j == rows - 1;
      if (covered && isOutermost && next() < covered) continue;
      build.add(shapeFlagstone([...near, ...far], joint, high, toGround), tone, 0, 0, 0);
    }
}

/**
 * The bench by the south wall: narrow pale slats that follow one curve from the top of the back to the front of the
 * seat, on thin legs of iron.
 */
function setChurchBench() {
  const { x, y, angle, long } = CHURCH_BENCH;
  const build = createBuilder(x, y, groundHeight(x, y) + 0.03, angle);
  const [slats, iron] = [
    paint('#b9cbca', { roughness: 0.6 }),
    paint('#23262a', { metalness: 0.4, roughness: 0.6 }),
  ];
  // from the front of the seat to the top of the back: out from the church, and height
  const side = [
    [0.27, 0.41],
    [0.2, 0.445],
    [0, 0.42],
    [-0.14, 0.41],
    [-0.22, 0.5],
    [-0.28, 0.66],
    [-0.35, 0.86],
  ];
  const curve = new THREE.CatmullRomCurve3(side.map(([Z, Y]) => new THREE.Vector3(0, Y, Z)));
  const count = 11;
  for (let i = 0; i < count; i++) {
    const share = (i + 0.35) / (count - 0.3);
    const [at, along] = [curve.getPointAt(share), curve.getTangentAt(share)];
    const slat = new THREE.BoxGeometry(long, 0.018, 0.062).rotateX(Math.atan2(along.y, -along.z));
    build.add(slat, slats, 0, at.y + 0.012, at.z);
  }
  for (const X of [-long / 2 + 0.16, long / 2 - 0.16]) {
    build.add(
      tube(
        side.map(([Z, Y]) => [X, Y - 0.008, Z]),
        0.011,
        6,
        24,
      ),
      iron,
      0,
      0,
      0,
    );
    for (const [Z, foot, Y] of [
      [0.19, 0.24, 0.43],
      [-0.17, -0.3, 0.43],
    ])
      build.add(
        tube(
          [
            [X, Y, Z],
            [X, Y / 2, (Z + foot) / 2],
            [X, -0.05, foot],
          ],
          0.011,
          6,
          4,
        ),
        iron,
        0,
        0,
        0,
      );
    build.box(0.012, 0.012, 0.42, iron, X, 0.2, -0.015);
  }
  build.obstruct(0, 0, long / 2, 0.32);
  build.finish();
}

/**
 * Lays both walks, and sets the bench beside the second.
 */
export function layChurchFlagstones() {
  const tones = ['#77736c', '#858078', '#6b6965', '#8a8172'].map((c) => paint(c, { kind: STONE.granite }));
  const build = createBuilder(0, 0, 0, 0);
  for (const walk of FLAGGED_WALKS) layWalk(build, walk, tones);
  build.finish();
  setChurchBench();
}
