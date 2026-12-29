/**
 * @file Finds the house under the pointer, and marks it.
 */
import { vec3 } from '../core/helpers.js';
import { buildGeometry } from '../core/meshes.js';
import { camera, scene, view } from '../core/stage.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';
import { HOUSES } from '../visitor/collision.js';

/**
 * Finds a house by its number, or by the number it had before Horten got numbers of its own.
 *
 * @param {string} id - id
 */
export function findHouse(id) {
  const number = String(id).toUpperCase();
  return HOUSES.find((house) => house.id == number || house.formerId == number);
}

/**
 * Finds the house at a point on the screen, or null.
 *
 * @param {number} px - horizontal screen position
 * @param {number} py - vertical screen position
 */
export function pickHouse(px, py) {
  const r = view.getBoundingClientRect(),
    o = camera.position,
    n = vec3(((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2, 0.5)
      .unproject(camera)
      .sub(o)
      .normalize();
  let best = null,
    bt = state.orbiting || state.hover ? 3000 : 500;
  for (const h of HOUSES)
    for (const [x, y, angle, length, width, base, height] of h.boxes) {
      const cos = Math.cos(angle),
        sin = Math.sin(angle),
        dx = o.x - x,
        dy = -o.z - y;
      let a = -1e9,
        b = 1e9;
      for (const [p, u, m0, m1] of [
        [dx * cos + dy * sin, n.x * cos - n.z * sin, -length / 2 - 0.3, length / 2 + 0.3],
        [-dx * sin + dy * cos, -n.x * sin - n.z * cos, -width / 2 - 0.3, width / 2 + 0.3],
        [o.y - base, n.y, -0.8, height],
      ]) {
        if (Math.abs(u) < 1e-7) {
          if (p < m0 || p > m1) {
            a = 1e9;
            break;
          }
          continue;
        }
        const q = (m0 - p) / u,
          w = (m1 - p) / u;
        a = Math.max(a, Math.min(q, w));
        b = Math.min(b, Math.max(q, w));
      }
      if (a < b && a > 0.2 && a < bt) {
        bt = a;
        best = h;
      }
    }
  if (best)
    for (let d = 2; d < bt - 1; d += Math.max(2, d * 0.03))
      if (o.y + n.y * d < groundHeight(o.x + n.x * d, -(o.z + n.z * d)) - 0.4) {
        const q = best.boxes[0];
        return best.basis == 'lidar' && Math.hypot(o.x + n.x * d - q[0], -(o.z + n.z * d) - q[1]) < q[3] * 0.8
          ? best
          : null;
      }
  return best;
}

/** Frame around the selected house. */
export const selectionFrame = new THREE.LineSegments(
  new THREE.BufferGeometry(),
  new THREE.LineBasicMaterial({
    color: '#ffd23f',
    depthTest: false,
    transparent: true,
    opacity: 0.95,
    fog: false,
  }),
);

selectionFrame.renderOrder = 9;

selectionFrame.frustumCulled = false;

selectionFrame.visible = false;

scene.add(selectionFrame);

/**
 * Draws a frame around a house.
 *
 * @param {?Object} record - record from the data files
 */
export function outlineHouse(record) {
  const positions = [];
  for (const [x, y, angle, length, width, base, height] of record.boxes) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      P = (i, j, k) => {
        const a = i * (length / 2 + 0.35),
          b = j * (width / 2 + 0.35);
        return [
          x + cos * a - sin * b,
          k
            ? base + height + 0.25
            : Math.max(base - 0.2, groundHeight(x + cos * a - sin * b, y + sin * a + cos * b) + 0.06),
          -(y + sin * a + cos * b),
        ];
      };
    for (const k of [0, 1])
      for (const [a, b] of [
        [
          [-1, -1],
          [1, -1],
        ],
        [
          [1, -1],
          [1, 1],
        ],
        [
          [1, 1],
          [-1, 1],
        ],
        [
          [-1, 1],
          [-1, -1],
        ],
      ])
        positions.push(...P(...a, k), ...P(...b, k));
    for (const i of [-1, 1]) for (const j of [-1, 1]) positions.push(...P(i, j, 0), ...P(i, j, 1));
  }
  selectionFrame.geometry.dispose();
  selectionFrame.geometry = buildGeometry(positions);
}
