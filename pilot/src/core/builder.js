/**
 * @file Builder for hand-drawn buildings. All parts that share a material are merged into one mesh.
 */
import { vec3 } from './helpers.js';
import { paint } from './materials.js';
import { addMesh, buildGeometry, obstacles } from './meshes.js';
import { windowMaterial } from './window-glass.js';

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
  const add = (geometry, mat, X, Y, Z, rx = 0, rotY = 0, rz = 0) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.applyMatrix4(new THREE.Matrix4().compose(vec3(X, Y, Z), Q.setFromEuler(E.set(rx, rotY, rz)), e1));
    if (placement) g.applyMatrix4(placement);
    if (!K.has(mat)) K.set(mat, []);
    K.get(mat).push(g);
  };
  const box = (w, h, d, mat, X, Y, Z, rx, rotY, rz) => {
    const g = new THREE.BoxGeometry(w, h, d),
      u = g.attributes.uv;
    if (!mat.userData.isGlass)
      for (let i = 0; i < 24; i++) {
        const s = i < 8 ? [d, h] : i < 16 ? [w, d] : [w, h];
        u.setXY(i, u.getX(i) * s[0], u.getY(i) * s[1]);
      }
    add(g, mat, X, Y + h / 2, Z, rx, rotY, rz);
  }; // Y is the underside
  const face = (mat, ...p) => {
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
    for (const [mat, l] of K) {
      let n = 0;
      for (const g of l) n += g.attributes.position.count;
      const p = new Float32Array(n * 3),
        q = new Float32Array(n * 3),
        u = new Float32Array(n * 2);
      let i = 0;
      for (const g of l) {
        p.set(g.attributes.position.array, i * 3);
        q.set(g.attributes.normal.array, i * 3);
        if (g.attributes.uv) u.set(g.attributes.uv.array, i * 2);
        i += g.attributes.position.count;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(q, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      const o = addMesh(g, mat);
      if (group) {
        group.add(o);
        continue;
      }
      o.position.set(x, z, -y);
      o.rotation.y = angle;
    }
  };
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    obstruct = (X, Z, l, b) => obstacles.push([x + cos * X + sin * Z, y + sin * X - cos * Z, angle, l, b]);
  return { add, box, face, window: windowPane, gableRoof, bargeboards, finish, obstruct };
}
