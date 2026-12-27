/**
 * @file The Start memorial to the flight of 1912.
 */
import { paint, standardMaterial } from '../core/materials.js';
import { addBox, addMesh, obstacles } from '../core/meshes.js';
import { state } from '../core/state.js';
import { groundHeight } from '../core/terrain.js';

/**
 * The Start memorial to Lieutenant Dons' flight in 1912: rough granite with a panel for the
 * inscription. The front is a straightened close-up. The position is read from its shadow in the
 * 1964 map.
 */
export function buildStartMemorial() {
  const mx = -226.2,
    my = -273,
    mz = groundHeight(mx, my),
    W = 0.6,
    D = 0.52,
    height = 2.5,
    g = new THREE.BoxGeometry(W, height, D, 8, 34, 7),
    P = g.attributes.position,
    U = g.attributes.uv,
    N = g.attributes.normal,
    roughen = (a, b, c) =>
      Math.sin(a * 31 + b * 17.3) * 0.4 +
      Math.sin(b * 41 - c * 23 + a * 9) * 0.35 +
      Math.sin(a * 77 + b * 63 + c * 51) * 0.25;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      isFront = N.getZ(i) > 0.5,
      u = U.getX(i),
      v = U.getY(i),
      isTop = Math.abs(N.getY(i)) > 0.5;
    if (isTop) U.setXY(i, 0.62 + u * 0.34, 0.02 + v * 0.1);
    else if (isFront) U.setXY(i, 0.002 + u * 0.578, v);
    else U.setXY(i, 0.592 + u * 0.4, v);
    const k = 0.017 * roughen(x * 2, y * 2, z * 2),
      sm = 1 - 0.02 * (y / height + 0.5);
    P.setXYZ(
      i,
      x * sm + (Math.abs(x) > W / 2 - 0.01 ? Math.sign(x) * k : 0),
      y + (y > height / 2 - 0.01 ? k * 1.6 : 0),
      z * sm + (Math.abs(z) > D / 2 - 0.01 ? (z > 0 ? Math.min(0, k) * 0.5 : -k * 1.5) : 0),
    );
  }
  g.computeVertexNormals();
  const st = addMesh(
    g,
    standardMaterial({
      map: state.startMemorialMap,
      bumpMap: state.startMemorialMap,
      bumpScale: 0.012,
      roughness: 0.95,
    }),
  );
  st.position.set(mx, mz + 0.2 + height / 2, -my);
  st.rotation.y = 0.46;
  obstacles.push([mx, my, 0.46, 0.6, 0.55]);
  addBox(mx, my, mz - 0.12, 0.98, 0.32, 0.88, 0.46, paint('#a9a59b', { kind: 4 }));
}
