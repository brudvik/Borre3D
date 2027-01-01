/**
 * @file Round walls with openings, rings and vaults, for a fort that is built around a courtyard.
 *
 * Angles are in radians from the gate, and grow to the right for those who come in.
 */
import { buildGeometry, obstacles } from '../../core/meshes.js';
import { addFloor } from '../../core/storeys.js';
import { flatWall, rectangle, reveal } from '../../church/rooms/church-shapes.js';
import { fortPoint } from './citadel-plan.js';

/**
 * Bends a flat picture of a wall around the middle. Along the wall is along the curve, and its front is outwards.
 *
 * @param {THREE.BufferGeometry} geometry - along X, with its face at Z = 0
 * @param {number} radius - from the middle to the face
 * @param {number} from - the angle where X is 0
 * @param {number} [faceLength] - only for the face of a wall, so that the bricks on it are not stretched
 */
function bendWall(geometry, radius, from, faceLength) {
  const middle = from + (faceLength ?? 0) / radius / 2;
  const { position, normal, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const turn = from + position.getX(i) / radius;
    const away = radius + position.getZ(i);
    const [nx, nz] = [normal.getX(i), normal.getZ(i)];
    const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
    position.setX(i, away * sin);
    position.setZ(i, away * cos);
    if (faceLength) normal.setXYZ(i, Math.sin(middle), 0, Math.cos(middle));
    else normal.setXYZ(i, nx * cos + nz * sin, normal.getY(i), nz * cos - nx * sin);
    if (faceLength) uv.setX(i, uv.getX(i) + from * radius);
  }
  return geometry;
}

/**
 * A piece of a round wall with openings that go through it.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{wall: THREE.Material, edge: THREE.Material, glass: ?THREE.Material}} looks - its face, the sides of the
 *   openings, and the glass in them, if any
 * @param {{radius: number, from: number, to: number, low: number, high: number}} piece - where it is
 * @param {number[][][]} holes - outlines, measured along the wall from its middle
 * @param {number} deep - metres to the other face, below zero for inwards
 */
export function roundWall(build, looks, { radius, from, to, low, high }, holes, deep) {
  const long = (to - from) * radius;
  const moved = holes.map((hole) => hole.map(([u, y]) => [u + long / 2, y]));
  build.add(
    bendWall(flatWall('l', 0, rectangle(0, long, low, high), moved), radius, from, long),
    looks.wall,
    0,
    0,
    0,
  );
  for (const hole of moved) {
    build.add(bendWall(reveal('l', 0, hole, deep, hole), radius, from), looks.edge, 0, 0, 0);
    if (looks.glass) build.add(bendWall(flatWall('l', deep * 0.4, hole), radius, from), looks.glass, 0, 0, 0);
  }
}

/**
 * Turns a line around the middle, with sharp edges where the line bends.
 *
 * @param {number[][]} profile - points: distance from the middle, and height
 * @param {number} from - the angle where it begins
 * @param {number} to - the angle where it ends
 * @param {number} [step] - the longest piece of the curve in radians
 * @returns {THREE.BufferGeometry[]}
 */
export function turnedRing(profile, from, to, step = 0.07) {
  const count = Math.max(3, Math.ceil((to - from) / step));
  return profile.slice(1).map(([r1, y1], i) => {
    const [r0, y0] = profile[i];
    const points = [new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)];
    const ring = new THREE.LatheGeometry(points, count, from, to - from);
    const { uv } = ring.attributes;
    const [long, high] = [((r0 + r1) / 2) * (to - from), Math.hypot(r1 - r0, y1 - y0)];
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * long, y0 + uv.getY(k) * high);
    // flat pieces, as the shader lays bricks and stones along the direction of a wall
    const flat = ring.toNonIndexed();
    flat.computeVertexNormals();
    return flat;
  });
}

/**
 * The vault over a room between two walls that meet in the middle of the fort: lower at the walls, and highest between.
 *
 * @param {number} from - the angle of one wall
 * @param {number} to - the angle of the other
 * @param {number[]} reach - distance from the middle, near and far
 * @param {number[]} heights - at the walls and at the top
 */
export function roomVault(from, to, [near, far], [spring, crown]) {
  const [positions, uvs] = [[], []];
  const count = 10;
  const at = (i, radius) => {
    const share = i / count;
    const y = spring + (crown - spring) * Math.sin(Math.acos(1 - 2 * share));
    const [X, Z] = fortPoint(radius, from + (to - from) * share);
    return [X, y, Z];
  };
  for (let i = 0; i < count; i++) {
    const [a, b, c, d] = [at(i, near), at(i + 1, near), at(i + 1, far), at(i, far)];
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
    uvs.push(i, near, i + 1, near, i + 1, far, i, near, i + 1, far, i, far);
  }
  return buildGeometry(positions, uvs);
}

/**
 * A wall across the curve, or the piece of wall above a vault, with a hole for a doorway.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the wall and of the sides of the doorway
 * @param {number} turn - its angle
 * @param {number[]} reach - distance from the middle, near and far
 * @param {number[]} heights - its lower and upper edge
 * @param {{thick: number, door: ?number[][]}} options - how thick, and the outline of the doorway along the reach
 */
export function crossWall(build, material, turn, [near, far], [low, high], { thick, door }) {
  const holes = door ? [door] : [];
  const around = turn - Math.PI / 2;
  for (const side of [-1, 1])
    build.add(
      flatWall('l', (side * thick) / 2, rectangle(near, far, low, high), holes),
      material,
      0,
      0,
      0,
      0,
      around,
    );
  if (door) build.add(reveal('l', -thick / 2, door, thick / 2, door), material, 0, 0, 0, 0, around);
}

/**
 * Stops the visitor along a line between two points in the fort.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} from - X and Z
 * @param {number[]} to - X and Z
 * @param {number[]} heights - lower and upper edge
 * @param {number} [thick] - how thick it is
 */
export function blockFortLine(house, [X0, Z0], [X1, Z1], [low, high], thick = 0.3) {
  const [x, y] = house.toGround((X0 + X1) / 2, (Z0 + Z1) / 2);
  const angle = house.angle + Math.atan2(Z0 - Z1, X1 - X0);
  const half = Math.hypot(X1 - X0, Z1 - Z0) / 2;
  obstacles.push([x, y, angle, half, thick / 2, house.base + low, house.base + high]);
}

/**
 * Stops the visitor along a piece of a circle.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} radius - from the middle
 * @param {number[]} turns - from one angle to the other
 * @param {number[]} heights - lower and upper edge
 * @param {number} [thick] - how thick it is
 */
export function blockFortRing(house, radius, [from, to], heights, thick = 0.3) {
  const count = Math.max(1, Math.ceil((to - from) / 0.2));
  const at = (i) => fortPoint(radius, from + ((to - from) * i) / count);
  for (let i = 0; i < count; i++) blockFortLine(house, at(i), at(i + 1), heights, thick);
}

/**
 * Lets the visitor walk on a piece of the ring.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} turns - from one angle to the other
 * @param {number[]} reach - distance from the middle, near and far
 * @param {number} height - of the floor
 */
export function layRingFloor(house, [from, to], [near, far], height) {
  const count = Math.ceil((to - from) / 0.18);
  const turn = (to - from) / count;
  for (let i = 0; i < count; i++) {
    const middle = from + turn * (i + 0.5);
    addFloor({
      at: house.toGround(...fortPoint((near + far) / 2, middle)),
      angle: house.angle + middle - Math.PI / 2,
      half: [(far - near) / 2, Math.tan(turn / 2) * far],
      heights: [house.base + height, house.base + height],
      along: 'x',
    });
  }
}
