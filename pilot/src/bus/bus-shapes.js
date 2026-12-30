/**
 * @file Shapes for the bus: sides with rounded windows, panels bent around the corners, and the vaulted roof.
 *
 * X is forward from the middle of the bus, Y is up from the road, and Z is to the right. The same functions shape the
 * buses in the factory at Tveiten, which have measures of their own.
 */
import { buildGeometry } from '../core/meshes.js';

/** Sizes in metres. The length and the width are estimated from photos of a Volvo B725. */
export const BUS = {
  half: 4.8,
  side: 1.25,
  corner: { front: 4.05, back: -4.2 },
  skirt: 0.42,
  belt: 1.5,
  eaves: 2.42,
  roof: 2.88,
  floor: 0.92,
  window: { sill: 1.6, top: 2.28 },
  door: { from: 1.1, to: 2.04, sill: 0.46, top: 2.28 },
  axles: { front: 2.85, back: -2.65 },
  wheel: 0.49,
  // how round the corners are: 1 is an ellipse, and less is more like a box
  roundness: 0.55,
};

/**
 * Half the width of the bus at a place along it.
 *
 * @param {number} X - metres forward from the middle
 * @param {Object} body - measures, as in BUS
 */
function halfWidthAt(X, { corner, half, side, roundness }) {
  const [start, end] = X > 0 ? [corner.front, half] : [corner.back, -half];
  const out = Math.max(0, Math.min(1, (X - start) / (end - start)));
  return side * (1 - out ** (2 / roundness)) ** (roundness / 2);
}

/**
 * Points around one end of the bus, seen from above.
 *
 * @param {number} end - 1 for the front, which goes from left to right, and -1 for the back, from right to left
 * @param {number} [out] - metres outside the body
 * @param {Object} [body] - measures, as in BUS
 * @returns {number[][]} X and Z
 */
export function endCurve(end, out = 0, { corner, half, side, roundness } = BUS) {
  const start = end > 0 ? corner.front : corner.back;
  return Array.from({ length: 29 }, (_, i) => {
    const angle = (i / 28 - 0.5) * Math.PI;
    const [cos, sin] = [Math.max(0, Math.cos(angle)), Math.sin(angle)];
    const X = start + end * (Math.abs(half - Math.abs(start)) + out) * cos ** roundness;
    return [X, end * Math.sign(sin) * (side + out) * Math.abs(sin) ** roundness];
  });
}

/**
 * A panel that follows a curve.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[][]} curve - X and Z, from endCurve
 * @param {number} y0 - lower edge
 * @param {number} y1 - upper edge
 * @param {THREE.Material} material - material
 */
export function bendPanel(build, curve, y0, y1, material) {
  const positions = curve.flatMap(([X, Z]) => [X, y0, Z, X, y1, Z]);
  const uvs = curve.flatMap((_, i) => [i / curve.length, 0, i / curve.length, 1]);
  const indices = curve.slice(1).flatMap((_, i) => {
    const a = 2 * i;
    return [a + 2, a, a + 1, a + 2, a + 1, a + 3];
  });
  build.add(buildGeometry(positions, uvs, indices), material, 0, 0, 0);
}

/**
 * The vaulted roof, which is lower and narrower at both ends.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} inset - metres inside the outer face
 * @param {THREE.Material} material - material
 * @param {Object} [body] - measures, as in BUS
 */
export function addVault(build, inset, material, body = BUS) {
  const { half, eaves, roof } = body;
  const [along, around] = [44, 14];
  const [positions, uvs, indices] = [[], [], []];
  for (let i = 0; i <= along; i++) {
    // the points are closer to each other at the ends
    const X = Math.sin((i / along - 0.5) * Math.PI) * (half - inset);
    const width = Math.max(0.01, halfWidthAt(X, body) - inset);
    const drop = Math.max(0, (Math.abs(X) - half + 0.9) / 0.9);
    const rise = (roof - eaves - inset) * Math.sqrt(1 - Math.min(1, drop ** 2.4));
    for (let k = 0; k <= around; k++) {
      const angle = (k / around) * Math.PI;
      positions.push(X, eaves + rise * Math.sin(angle) ** 0.62, -Math.cos(angle) * width);
      uvs.push(X, k / around);
      if (i == along || k == around) continue;
      const a = i * (around + 1) + k;
      const b = a + around + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  build.add(buildGeometry(positions, uvs, indices), material, 0, 0, 0);
}

/**
 * A flat panel in a side of the bus.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} edges - X from and to, and Y from and to
 * @param {number} Z - the face towards the middle
 * @param {THREE.Material} material - material
 * @param {Object} [cut] - `wheel`: X of a wheel arch in the lower edge; `windows`: X from and to of rounded windows;
 *   `body`: measures, as in BUS
 */
export function sidePanel(
  build,
  [x0, x1, y0, y1],
  Z,
  material,
  { wheel = null, windows = [], body = BUS } = {},
) {
  const shape = new THREE.Shape();
  shape.moveTo(x0, y0);
  if (wheel !== null) {
    const radius = body.wheel + 0.13;
    const reach = Math.sqrt(radius ** 2 - (body.wheel - y0) ** 2);
    const start = Math.PI + Math.asin((body.wheel - y0) / radius);
    shape.lineTo(wheel - reach, y0);
    shape.absarc(wheel, body.wheel, radius, start, 3 * Math.PI - start, true);
  }
  shape.lineTo(x1, y0);
  shape.lineTo(x1, y1);
  shape.lineTo(x0, y1);
  shape.closePath();
  const { sill, top } = body.window;
  const r = 0.09;
  for (const [a, b] of windows) {
    const hole = new THREE.Path();
    hole.moveTo(a + r, sill);
    hole.lineTo(b - r, sill);
    hole.quadraticCurveTo(b, sill, b, sill + r);
    hole.lineTo(b, top - r);
    hole.quadraticCurveTo(b, top, b - r, top);
    hole.lineTo(a + r, top);
    hole.quadraticCurveTo(a, top, a, top - r);
    hole.lineTo(a, sill + r);
    hole.quadraticCurveTo(a, sill, a + r, sill);
    shape.holes.push(hole);
  }
  const options = { depth: 0.03, bevelEnabled: false, curveSegments: 10 };
  build.add(new THREE.ExtrudeGeometry(shape, options), material, 0, 0, Z);
}
