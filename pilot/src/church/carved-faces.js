/**
 * @file Faces for carved stone and joinery: slopes from one rectangle to another, stars, and a builder that works
 * from the front of a wall, so that a door is drawn as it is seen by the one who stands before it.
 */
import { buildGeometry } from '../core/meshes.js';

/**
 * The four slopes between two rectangles, such as the moulding around a panel, or a block cut to a point.
 *
 * @param {number[]} outer - left, right, lower and upper edge
 * @param {number} from - how far the outer edge stands out
 * @param {number[]} inner - the same for the inner edge
 * @param {number} to - how far the inner edge stands out
 */
export function slopes([left, right, low, high], from, [left2, right2, low2, high2], to) {
  const edge = [
    [left, low, from],
    [right, low, from],
    [right, high, from],
    [left, high, from],
  ];
  const middle = [
    [left2, low2, to],
    [right2, low2, to],
    [right2, high2, to],
    [left2, high2, to],
  ];
  const [positions, uvs] = [[], []];
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    for (const corner of [edge[i], edge[k], middle[k], edge[i], middle[k], middle[i]]) {
      positions.push(...corner);
      uvs.push(corner[0], corner[1]);
    }
  }
  return buildGeometry(positions, uvs);
}

/**
 * A star with five points and a ridge along every one, lying on a wall.
 *
 * @param {number} size - from the middle to a point, in metres
 * @param {number} high - how far its middle stands out
 */
export function carvedStar(size, high) {
  const [positions, uvs] = [[], []];
  const rim = Array.from({ length: 10 }, (_, i) => {
    const turn = Math.PI / 2 + (i * Math.PI) / 5;
    const reach = i % 2 ? size * 0.42 : size;
    return [reach * Math.cos(turn), reach * Math.sin(turn), 0];
  });
  rim.forEach((point, i) => {
    for (const corner of [[0, 0, high], point, rim[(i + 1) % 10]]) {
      positions.push(...corner);
      uvs.push(corner[0], corner[1]);
    }
  });
  return buildGeometry(positions, uvs);
}

/**
 * A figure with places in the texture, seen from its front, so that it can be of the same stone as what it stands on.
 *
 * @param {THREE.BufferGeometry} figure - from figureShape
 * @param {number} size - times the size it was made in
 */
export function withGrain(figure, size) {
  const shape = figure.clone().scale(size, size, size);
  const { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) + position.getZ(i) * 0.7, position.getY(i) + position.getZ(i) * 0.7);
  return shape;
}

/**
 * A carving with places in a texture that goes from its hollows to its highest points, for wood that is worn there.
 *
 * @param {THREE.BufferGeometry} figure - from figureShape
 */
export function withWear(figure) {
  const shape = figure.clone();
  const { position, uv } = shape.attributes;
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, 0.5, 0.02 + (0.96 * (position.getZ(i) - min.z)) / (max.z - min.z));
  return shape;
}

/**
 * Lets a builder be used from the front of a wall that looks west: to the right, up, and out from the wall.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - the face of the wall
 * @param {number} Z - what is the middle
 * @returns {{box: Function, add: Function}}
 */
export function fromTheWest(build, X, Z) {
  return {
    box: (wide, high, deep, material, right, low, out, lean = 0) =>
      build.box(wide, high, deep, material, X - out, low, Z + right, 0, -Math.PI / 2, lean),
    add: (geometry, material, right, up, out, turn = 0) =>
      build.add(geometry, material, X - out, up, Z + right, 0, turn - Math.PI / 2, 0),
  };
}
