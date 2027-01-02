/**
 * @file A moped of the 1960s on its stand.
 *
 * Drawn from a postcard of the fountain on Torget from about 1964 in Nasjonalbiblioteket.
 */
import { paint } from '../core/materials.js';
import { PLAIN_PANE } from './phone-boxes.js';

/**
 * Puts a moped on its stand.
 *
 * @param {Object} build - builder on the ground where it stands, with the front wheel along X
 * @param {string} colour - of the frame and the tank
 * @param {boolean} [isPacked] - with a tall windscreen, a cover for the legs and bags at the back
 */
export function parkMoped(build, colour, isPacked = false) {
  const rubber = paint('#1b1b1b', { roughness: 0.8 });
  const frame = paint(colour, { roughness: 0.35 });
  const steel = paint('#b9bcbd', { roughness: 0.3, metalness: 0.6 });
  const canvas = paint('#4f5148', { roughness: 0.9, side: 2 });
  const rod = (from, to, radius, material) => {
    const [a, b] = [from, to].map((point) => new THREE.Vector3(...point));
    const along = b.clone().sub(a);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      along.clone().normalize(),
    );
    const shape = new THREE.CylinderGeometry(radius, radius, along.length(), 8);
    const [X, Y, Z] = a.add(b).multiplyScalar(0.5).toArray();
    build.add(shape.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn)), material, X, Y, Z);
  };
  for (const X of [-0.58, 0.58]) {
    build.add(new THREE.TorusGeometry(0.26, 0.035, 8, 24), rubber, X, 0.3, 0);
    build.add(new THREE.TorusGeometry(0.225, 0.012, 6, 24), steel, X, 0.3, 0);
    build.add(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 12).rotateX(Math.PI / 2), steel, X, 0.3, 0);
    for (let i = 0; i < 6; i++) build.box(0.006, 0.44, 0.006, steel, X, 0.08, 0, 0, 0, (i * Math.PI) / 6);
    build.add(new THREE.TorusGeometry(0.31, 0.03, 5, 14, Math.PI * 0.75).rotateZ(0.4), frame, X, 0.3, 0);
  }
  for (const side of [-0.055, 0.055]) {
    rod([0.58, 0.3, side], [0.4, 0.86, side], 0.018, steel);
    rod([-0.58, 0.3, side], [-0.2, 0.42, side], 0.018, frame);
    rod([-0.58, 0.3, side], [-0.34, 0.7, side], 0.014, frame);
  }
  rod([0.41, 0.8, 0], [-0.02, 0.4, 0], 0.035, frame);
  rod([-0.02, 0.4, 0], [-0.3, 0.72, 0], 0.03, frame);
  rod([0.4, 0.84, 0], [0.34, 1, 0], 0.02, steel);
  rod([0.3, 1, -0.3], [0.3, 1, 0.3], 0.014, steel);
  build.add(new THREE.SphereGeometry(0.14, 14, 10).scale(1.5, 0.75, 0.75), frame, 0.14, 0.72, 0);
  build.add(new THREE.SphereGeometry(0.075, 12, 8), steel, 0.47, 0.88, 0);
  build.box(0.2, 0.2, 0.17, steel, -0.05, 0.24, 0);
  build.add(new THREE.SphereGeometry(0.13, 12, 8).scale(1.25, 0.45, 1), rubber, -0.3, 0.8, 0);
  build.box(0.36, 0.02, 0.2, steel, -0.62, 0.66, 0);
  for (const side of [-1, 1]) {
    const grip = new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8).rotateX(Math.PI / 2);
    build.add(grip, rubber, 0.3, 1, side * 0.3);
    if (!isPacked) continue;
    build.box(0.38, 0.3, 0.13, canvas, -0.62, 0.38, side * 0.18);
    build.box(0.4, 0.09, 0.15, paint('#5f6156'), -0.62, 0.62, side * 0.18);
    // the cover for the legs
    build.box(0.02, 0.46, 0.3, canvas, 0.41, 0.52, side * 0.2, 0, side * 0.35, 0.22);
  }
  if (isPacked) {
    // the windscreen, clear above and canvas below
    build.box(0.014, 0.42, 0.56, PLAIN_PANE, 0.33, 1.1, 0, 0, 0, 0.16);
    build.box(0.02, 0.24, 0.6, canvas, 0.39, 0.88, 0, 0, 0, 0.16);
  }
  rod([0.1, 0.26, 0.08], [0, 0.01, 0.24], 0.012, steel);
  build.obstruct(0, 0, 0.95, 0.4);
}
