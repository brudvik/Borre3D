/**
 * @file Builder for hand-drawn buildings. All parts that share a material are merged into one mesh.
 */
import { placedBox } from './box-shape.js';
import { vec3 } from './helpers.js';
import { paint } from './materials.js';
import { addMesh, buildGeometry, mergeGeometries, obstacles } from './meshes.js';
import { mergeByPaint } from './mixed-paint.js';
import { keepStill } from './still-things.js';
import { windowMaterial } from './window-glass.js';

/** Whether the builders only tell what is in the way, and make no shapes. */
const measuring = { isOn: false };

/**
 * Builds without making any shapes, for what will only be drawn when somebody comes near. What is in the way, and
 * where the chimneys are, is known at once.
 *
 * @param {Function} build - builds with the builders in this file
 */
export function withoutShapes(build) {
  measuring.isOn = true;
  try {
    build();
  } finally {
    measuring.isOn = false;
  }
}

/**
 * Buildings drawn one by one: all boxes that share a material are merged into one mesh.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} z - height above sea level in metres
 * @param {number} angle - direction in radians
 * @param {Map} shared - material map shared with other houses
 */
export function createBuilder(x, y, z, angle, shared) {
  const K = shared || new Map(),
    E = new THREE.Euler(),
    Q = new THREE.Quaternion(),
    e1 = vec3(1, 1, 1),
    placement = shared ? new THREE.Matrix4().makeRotationY(angle).setPosition(x, z, -y) : null;
  const whereabouts = new THREE.Matrix4();
  /** Turns and moves a part inside the building, and then puts it where the building is. */
  const place = (X, Y, Z, rx, rotY, rz) => {
    whereabouts.compose(vec3(X, Y, Z), Q.setFromEuler(E.set(rx, rotY, rz)), e1);
    return placement ? whereabouts.premultiply(placement) : whereabouts;
  };
  const collect = (geometry, mat) => {
    if (!K.has(mat)) K.set(mat, []);
    K.get(mat).push(geometry);
  };
  const add = (geometry, mat, X, Y, Z, rx = 0, rotY = 0, rz = 0) => {
    if (measuring.isOn) return;
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    collect(g.applyMatrix4(place(X, Y, Z, rx, rotY, rz)), mat);
  };
  // Y is the underside
  const box = (w, h, d, mat, X, Y, Z, rx = 0, rotY = 0, rz = 0) => {
    if (measuring.isOn) return;
    collect(placedBox([w, h, d], place(X, Y + h / 2, Z, rx, rotY, rz), !mat.userData.isGlass), mat);
  };
  const face = (mat, ...p) => {
    if (measuring.isOn) return;
    const positions = [],
      uvs = [],
      a = vec3(...p[1]).sub(vec3(...p[0])),
      n = a.clone().cross(vec3(...p[2]).sub(vec3(...p[0])));
    for (let i = 1; i < p.length - 1; i++)
      for (const k of [0, i, i + 1]) {
        positions.push(...p[k]);
        uvs.push(
          Math.abs(n.x) > Math.abs(n.z) && Math.abs(n.x) > Math.abs(n.y) * 0.5 ? p[k][2] : p[k][0],
          Math.abs(n.y) > 0.01
            ? Math.hypot(p[k][1], Math.abs(n.x) > Math.abs(n.z) ? p[k][0] : p[k][2])
            : p[k][1],
        );
      }
    add(buildGeometry(positions, uvs), mat, 0, 0, 0);
  };
  // window: side 'l' = long wall (a runs along X, offset is Z), 'g' = gable (a runs along Z, offset is X)
  const windowPane = (
    side,
    a,
    y0,
    y1,
    w,
    pos,
    {
      trim = paint('#f1efe6'),
      glass = windowMaterial(),
      bars: sp = trim,
      columns = 2,
      crossBars = 0,
      sill = true,
    } = {},
  ) => {
    const H = y1 - y0,
      s = Math.sign(pos),
      b = (W, h, d, mat, o, Y, u) =>
        side == 'l' ? box(W, h, d, mat, a + u, Y, pos + s * o) : box(d, h, W, mat, pos + s * o, Y, a + u);
    b(w + 0.22, H + 0.22, 0.06, trim, 0.02, y0 - 0.11, 0);
    b(w, H, 0.06, glass, 0.035, y0, 0);
    for (let i = 1; i < columns; i++) b(0.07, H, 0.07, sp, 0.045, y0, -w / 2 + (w * i) / columns);
    for (let i = 1; i <= crossBars; i++) b(w, 0.045, 0.07, sp, 0.045, y0 + (H * i) / (crossBars + 1), 0);
    if (sill) b(w + 0.32, 0.05, 0.14, trim, 0.05, y0 - 0.16, 0);
  };
  const gableRoof = (mat, x0, x1, centreZ, w, eaves, ridge, o = 0.45, out = 0.45) => {
    const slope = (ridge - eaves) / w;
    for (const e of [-1, 1])
      face(
        mat,
        [x0 - out, eaves - o * slope + 0.1, centreZ + e * (w + o)],
        [x1 + out, eaves - o * slope + 0.1, centreZ + e * (w + o)],
        [x1 + out, ridge + 0.1, centreZ],
        [x0 - out, ridge + 0.1, centreZ],
      );
  };
  const bargeboards = (mat, X, centreZ, w, eaves, ridge, o = 0.45, slope = (ridge - eaves) / w) => {
    for (const e of [-1, 1]) {
      const l = Math.hypot(w + o, (w + o) * slope);
      box(
        0.07,
        0.2,
        l + 0.06,
        mat,
        X,
        (ridge + eaves - o * slope) / 2 - 0.12,
        centreZ + (e * (w + o)) / 2,
        e * Math.atan(slope),
      );
    }
  };
  // with a group, the parts follow the group instead of the place given above
  const finish = (group) => {
    // what moves may change its colours and lamps, so there the materials are kept apart
    if (group) for (const [mat, l] of K) group.add(addMesh(mergeGeometries(l), mat));
    for (const [shape, mat] of group ? [] : mergeByPaint(K)) {
      const o = addMesh(shape, mat);
      o.position.set(x, z, -y);
      o.rotation.y = angle;
      keepStill(o);
    }
    // the parts are in the merged meshes now, and many builders live on for their measures
    K.clear();
  };
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    obstruct = (X, Z, l, b, ...heights) =>
      obstacles.push([x + cos * X + sin * Z, y + sin * X - cos * Z, angle, l, b, ...heights]);
  return { add, box, face, window: windowPane, gableRoof, bargeboards, finish, obstruct };
}
