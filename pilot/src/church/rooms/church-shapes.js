/**
 * @file Shapes for the inside of the church: walls with arched openings, turned wood, and cut-out pictures.
 */
import { buildGeometry } from '../../core/meshes.js';

/**
 * The outline of an opening that is straight below and curved above.
 *
 * @param {number} middle - its middle along the wall
 * @param {number} half - half its width
 * @param {number} low - lower edge
 * @param {number} spring - where the curve starts
 * @param {number} top - top of the curve
 * @param {number} [steps] - number of pieces in the curve
 */
export function archOutline(middle, half, low, spring, top, steps = 18) {
  const points = [
    [middle - half, low],
    [middle + half, low],
  ];
  for (let i = 0; i <= steps; i++) {
    const turn = (Math.PI * i) / steps;
    points.push([middle + half * Math.cos(turn), spring + (top - spring) * Math.sin(turn)]);
  }
  return points;
}

/**
 * The outline of a round hole.
 *
 * @param {number} middle - its middle along the wall
 * @param {number} y - height of its middle
 * @param {number} radius - radius
 */
export const circleOutline = (middle, y, radius) =>
  Array.from({ length: 28 }, (_, i) => {
    const turn = (i / 14) * Math.PI;
    return [middle + radius * Math.cos(turn), y + radius * Math.sin(turn)];
  });

/** The outline of a niche with a round top. */
export const nicheOutline = ({ middle, half, low, spring, top }) =>
  archOutline(middle, half, low, spring, top);

/**
 * A flat piece of wall, with holes in it. It is seen from both sides when the material has two.
 *
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} at - where it is across that direction
 * @param {number[][]} outline - corners along the wall and upwards
 * @param {number[][][]} [holes] - outlines of the holes
 */
export function flatWall(side, at, outline, holes = []) {
  const shape = new THREE.Shape(outline.map(([u, y]) => new THREE.Vector2(u, y)));
  for (const hole of holes) shape.holes.push(new THREE.Path(hole.map(([u, y]) => new THREE.Vector2(u, y))));
  const { position, uv } = new THREE.ShapeGeometry(shape).toNonIndexed().attributes;
  const positions = [];
  const uvs = [];
  for (let i = 0; i < position.count; i++) {
    const [u, y] = [position.getX(i), position.getY(i)];
    positions.push(...(side == 'l' ? [u, y, at] : [at, y, u]));
    uvs.push(uv.getX(i), uv.getY(i));
  }
  return buildGeometry(positions, uvs);
}

/**
 * A level floor, with a pattern that is the same in all directions.
 *
 * @param {number[]} area - from and to along X, and from and to along Z
 * @param {number} y - its height
 */
export function levelFloor([X0, X1, Z0, Z1], y) {
  const corners = [
    [X0, Z1],
    [X1, Z1],
    [X1, Z0],
    [X0, Z1],
    [X1, Z0],
    [X0, Z0],
  ];
  return buildGeometry(
    corners.flatMap(([X, Z]) => [X, y, Z]),
    corners.flat(),
  );
}

/** A rectangle as an outline. */
export const rectangle = (a, b, low, high) => [
  [a, low],
  [b, low],
  [b, high],
  [a, high],
];

/**
 * The faces between two outlines with the same number of corners, such as the splay of a window.
 *
 * @param {string} side - `l` for a wall along X, and `g` for a wall along Z
 * @param {number} first - where the first outline is, across the wall
 * @param {number[][]} from - the first outline
 * @param {number} second - where the other outline is
 * @param {number[][]} to - the other outline
 * @param {number} [start] - the corner to begin at: 1 leaves out the lower edge of an opening
 */
export function reveal(side, first, from, second, to, start = 0) {
  const positions = [];
  const uvs = [];
  const place = ([u, y], at) => (side == 'l' ? [u, y, at] : [at, y, u]);
  let along = 0;
  for (let i = start; i < from.length; i++) {
    const k = (i + 1) % from.length;
    const next = along + Math.hypot(to[k][0] - to[i][0], to[k][1] - to[i][1]);
    const corners = [
      [place(from[i], first), along, first],
      [place(from[k], first), next, first],
      [place(to[k], second), next, second],
      [place(to[i], second), along, second],
    ];
    for (const j of [0, 1, 2, 0, 2, 3]) {
      positions.push(...corners[j][0]);
      uvs.push(corners[j][1], corners[j][2]);
    }
    along = next;
  }
  return buildGeometry(positions, uvs);
}

/**
 * Something turned on a lathe, standing at the origin.
 *
 * @param {number[][]} profile - radius and height, from below
 * @param {number} [sides] - number of sides
 */
export function turned(profile, sides = 14) {
  return new THREE.LatheGeometry(
    profile.map(([radius, y]) => new THREE.Vector2(Math.max(radius, 0.0005), y)),
    sides,
  );
}

/**
 * A tube through some points, for arms and rods.
 *
 * @param {number[][]} points - X, Y and Z
 * @param {number|function(number): number} radius - thickness, or thickness from 0 to 1 along it
 * @param {number} [sides] - number of sides
 * @param {number} [steps] - number of pieces
 */
export function tube(points, radius, sides = 6, steps = 12) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const isEven = typeof radius == 'number';
  const geometry = new THREE.TubeGeometry(curve, steps, isEven ? radius : 1, sides, false);
  if (isEven) return geometry;
  const { position } = geometry.attributes;
  for (let i = 0; i <= steps; i++) {
    const middle = curve.getPointAt(i / steps);
    const wide = radius(i / steps);
    for (let k = 0; k <= sides; k++) {
      const n = i * (sides + 1) + k;
      const from = new THREE.Vector3()
        .fromBufferAttribute(position, n)
        .sub(middle)
        .multiplyScalar(wide)
        .add(middle);
      position.setXYZ(n, from.x, from.y, from.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * A cut-out picture with some thickness: several equal pictures behind one another.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - with a picture that is transparent around the thing
 * @param {number[]} size - width and height
 * @param {number[]} place - X, lower edge and Z of its middle
 * @param {number} turn - radians around the vertical axis
 * @param {{thickness: number, layers: number}} [body] - how thick it is
 */
export function cutOut(
  build,
  material,
  [width, height],
  [X, Y, Z],
  turn,
  { thickness = 0, layers = 1 } = {},
) {
  for (let i = 0; i < layers; i++) {
    const back = layers > 1 ? (thickness * i) / (layers - 1) : 0;
    build.add(
      new THREE.PlaneGeometry(width, height),
      material,
      X - Math.sin(turn) * back,
      Y + height / 2,
      Z - Math.cos(turn) * back,
      0,
      turn,
    );
  }
}
