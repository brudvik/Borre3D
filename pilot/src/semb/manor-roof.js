/**
 * @file The roof of the main house at Semb: hipped, with dark tiles and eaves that flatten out, a low window like a
 * fan on both long sides, and two tall white chimneys.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';
import { MANOR_AXIS, MANOR_BODY } from './manor-plan.js';

/** Dark tiles, nearly black in the photos of 1956. */
export const SEMB_TILES = paint('#3d3533', { kind: 3, side: 2 });

/** White plaster on the walls and the chimneys. */
export const MANOR_PLASTER = paint('#f0ede2', { kind: 5 });

/** Smooth white woodwork: cornices, columns and railings. */
export const MANOR_WHITE = paint('#f2efe6');

/** Grey zinc: gutters and flashings. */
export const MANOR_ZINC = paint('#77787a', { metalness: 0.3, roughness: 0.6 });

/** The edge of the roof. It is measured in the laser scan, like the other lines. */
const ROOF_EDGE = { x: 11.5, z: 8.5, y: 7.05 };

/** Where the roof bends, and becomes steeper. */
const ROOF_BEND = { x: 9.6, z: 6.6, y: 8.42 };

/** The ridge. */
const ROOF_TOP = { x0: -3.9, x1: 1.9, y: 14.45 };

/** The chimneys: middle, size and top. */
const MANOR_CHIMNEYS = [
  { X: -4.3, Z: -2, size: [0.72, 1.4], top: 16.1 },
  { X: 5.6, Z: 1.5, size: [1.3, 0.74], top: 14.7 },
];

/** The fans: half the width, how high they rise, and the lower edge. */
const ROOF_FAN = { half: 1.55, rise: 0.92, y: 8.12, z: 7.22 };

/**
 * A hipped roof that flattens out towards the eaves.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} tiles - of the roof
 * @param {{x0: number, x1: number, z0: number, z1: number, y: number}} edge - the eaves
 * @param {{x0: number, x1: number, z0: number, z1: number, y: number}} bend - where the slope changes
 * @param {number[][]} ridge - the two ends of the ridge
 */
export function hipManorRoof(build, tiles, edge, bend, [first, last]) {
  const ring = ({ x0, x1, z0, z1, y }) => [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  const [low, high] = [ring(edge), ring(bend)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    build.face(tiles, low[i], low[j], high[j], high[i]);
  }
  const isAlongX = Math.abs(last[0] - first[0]) > Math.abs(last[2] - first[2]);
  if (isAlongX) {
    build.face(tiles, high[0], high[1], last, first);
    build.face(tiles, high[1], high[2], last);
    build.face(tiles, high[2], high[3], first, last);
    build.face(tiles, high[3], high[0], first);
  } else {
    build.face(tiles, high[0], high[1], last);
    build.face(tiles, high[1], high[2], first, last);
    build.face(tiles, high[2], high[3], first);
    build.face(tiles, high[3], high[0], last, first);
  }
}

/**
 * The round tiles that cover an edge of the roof.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} tiles - of the roof
 * @param {number[][]} line - points along the edge
 */
export function capManorHip(build, tiles, line) {
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [new THREE.Vector3(...line[i - 1]), new THREE.Vector3(...line[i])];
    const along = b.clone().sub(a);
    const pipe = new THREE.CylinderGeometry(0.11, 0.11, along.length(), 8);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize());
    pipe.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    build.add(pipe, tiles, (a.x + b.x) / 2, (a.y + b.y) / 2 + 0.02, (a.z + b.z) / 2);
  }
}

/**
 * The part of a circle that a fan window has, as a shape.
 *
 * @param {number} scale - 1 for the glass, and more for the frame
 */
function fanShape(scale) {
  const { half, rise } = ROOF_FAN;
  const radius = (half * half + rise * rise) / (2 * rise);
  const reach = Math.asin(half / radius);
  const shape = new THREE.Shape();
  for (let i = 0; i <= 16; i++) {
    const angle = -reach + (2 * reach * i) / 16;
    const point = [Math.sin(angle) * radius * scale, (Math.cos(angle) * radius - radius + rise) * scale];
    if (i) shape.lineTo(...point);
    else shape.moveTo(...point);
  }
  return shape;
}

/**
 * The window like a fan in the middle of a long side.
 *
 * @param {Object} build - builder
 * @param {number} side - 1 for the front, -1 for the park
 */
function buildRoofFan(build, side) {
  const { y, z, half, rise } = ROOF_FAN;
  const turn = side > 0 ? 0 : Math.PI;
  const part = (geometry, material, out) =>
    build.add(geometry, material, MANOR_AXIS, y, side * (z + out), 0, turn);
  const vault = new THREE.ExtrudeGeometry(fanShape(1.06), { depth: 1.7, bevelEnabled: false });
  part(vault, SEMB_TILES, -1.62);
  part(new THREE.ShapeGeometry(fanShape(0.94)), MANOR_WHITE, 0.1);
  part(new THREE.ShapeGeometry(fanShape(0.84)), windowMaterial(), 0.115);
  // the bars spread out from the middle of the sill
  for (let i = 1; i < 8; i++) {
    const angle = (Math.PI * i) / 8;
    const [u, v] = [Math.cos(angle), Math.sin(angle)];
    const long = 0.84 / Math.hypot(u / half, v / rise);
    const bar = new THREE.BoxGeometry(long, 0.035, 0.03);
    bar.applyMatrix4(new THREE.Matrix4().makeTranslation(long / 2, 0, 0));
    bar.applyMatrix4(new THREE.Matrix4().makeRotationZ(angle));
    part(bar, MANOR_WHITE, 0.125);
  }
  build.box(2 * half + 0.35, 0.07, 0.22, MANOR_WHITE, MANOR_AXIS, y - 0.05, side * (z + 0.12));
}

/**
 * The small ridge behind the northern chimney, which leads the rain away from it.
 *
 * @param {Object} build - builder
 */
function buildSaddle(build) {
  const [start, end, low, valley] = [
    [4.9, 11.95, 2.75],
    [7.1, 11.95, 2.75],
    [9.4, 8.6, 6.4],
    [8.7, 9.15, 0.6],
  ];
  build.face(SEMB_TILES, start, low, end);
  build.face(SEMB_TILES, end, low, valley);
  build.face(SEMB_TILES, start, end, valley);
}

/**
 * Builds the roof with the cornice, the gutters and the chimneys.
 *
 * @param {Object} build - builder
 */
export function buildManorRoof(build) {
  const ring = ({ x, z, y }) => ({ x0: -x, x1: x, z0: -z, z1: z, y });
  const ridge = [
    [ROOF_TOP.x0, ROOF_TOP.y, 0],
    [ROOF_TOP.x1, ROOF_TOP.y, 0],
  ];
  hipManorRoof(build, SEMB_TILES, ring(ROOF_EDGE), ring(ROOF_BEND), ridge);
  capManorHip(build, SEMB_TILES, ridge);
  for (const [sx, end] of [
    [-1, ridge[0]],
    [1, ridge[1]],
  ])
    for (const sz of [-1, 1])
      capManorHip(build, SEMB_TILES, [
        [sx * ROOF_EDGE.x, ROOF_EDGE.y, sz * ROOF_EDGE.z],
        [sx * ROOF_BEND.x, ROOF_BEND.y, sz * ROOF_BEND.z],
        end,
      ]);
  buildSaddle(build);
  const { x, z, top } = MANOR_BODY;
  // the ceiling of the loft, seen from below as the underside of the eaves
  build.box(2 * ROOF_EDGE.x - 0.06, 0.07, 2 * ROOF_EDGE.z - 0.06, MANOR_WHITE, 0, ROOF_EDGE.y - 0.1, 0);
  for (const [out, low, high] of [
    [0.09, top - 0.06, top + 0.12],
    [0.22, top + 0.12, ROOF_EDGE.y - 0.1],
  ])
    for (const s of [-1, 1]) {
      build.box(2 * (x + out), high - low, out + 0.15, MANOR_WHITE, 0, low, s * (z + out / 2 - 0.075));
      build.box(out + 0.15, high - low, 2 * z, MANOR_WHITE, s * (x + out / 2 - 0.075), low, 0);
    }
  for (const s of [-1, 1]) {
    build.box(
      2 * ROOF_EDGE.x + 0.2,
      0.11,
      0.13,
      MANOR_WHITE,
      0,
      ROOF_EDGE.y - 0.07,
      s * (ROOF_EDGE.z + 0.05),
    );
    build.box(0.13, 0.11, 2 * ROOF_EDGE.z, MANOR_WHITE, s * (ROOF_EDGE.x + 0.05), ROOF_EDGE.y - 0.07, 0);
    // the pipes run back from the gutter to the corners of the house
    for (const e of [-1, 1]) {
      const pipe = new THREE.CylinderGeometry(0.05, 0.05, 8, 10);
      build.add(pipe, MANOR_WHITE, s * (x - 0.12), 2.6, e * (z + 0.09));
      build.box(0.09, 0.09, 0.62, MANOR_WHITE, s * (x - 0.12), ROOF_EDGE.y - 0.42, e * (z + 0.32), e * 0.6);
    }
    buildRoofFan(build, s);
  }
  for (const { X, Z, size, top: high } of MANOR_CHIMNEYS) {
    build.box(size[0], high - 10, size[1], MANOR_PLASTER, X, 10, Z);
    build.box(size[0] + 0.1, 0.09, size[1] + 0.1, MANOR_ZINC, X, high, Z);
  }
}
