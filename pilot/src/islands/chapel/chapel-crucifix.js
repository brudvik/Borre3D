/**
 * @file The crucifix of bare wood that hung over the altar in Løvøy kapell from 1950 to 1970. The cross is 129 cm high.
 */

/** The parts of the figure: from and to, as height and distance to the side, and the thickness at both ends. */
const LIMBS = [
  [[0.72, 0], [0.5, 0], 0.075, 0.06],
  [[0.5, 0], [0.38, 0.01], 0.062, 0.07],
  [[0.38, 0.035], [0.2, 0.05], 0.042, 0.034],
  [[0.38, -0.035], [0.21, -0.02], 0.042, 0.034],
  [[0.2, 0.05], [0.03, 0.012], 0.032, 0.02],
  [[0.21, -0.02], [0.03, -0.01], 0.032, 0.02],
  [[0.74, 0.07], [0.79, 0.21], 0.028, 0.023],
  [[0.74, -0.07], [0.79, -0.21], 0.028, 0.023],
  [[0.79, 0.21], [0.88, 0.37], 0.023, 0.015],
  [[0.79, -0.21], [0.88, -0.37], 0.023, 0.015],
  [[0.74, 0], [0.82, 0.01], 0.028, 0.024],
];

/**
 * Hangs it on the wall behind the altar.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X of the wall, height of the foot of the cross, and Z
 */
export function hangCarvedCrucifix(house, [X, low, Z]) {
  const build = house.inner;
  const [cross, figure] = [
    house.paint('#6f4d2e', { roughness: 0.8 }),
    house.paint('#a57d50', { roughness: 0.7 }),
  ];
  build.box(0.05, 1.29, 0.1, cross, X, low, Z);
  build.box(0.05, 0.1, 0.92, cross, X, low + 0.99, Z);
  const front = X - 0.075;
  const at = ([y, z], out = 0) => new THREE.Vector3(front - out, low + 0.14 + y, Z + z);
  for (const [from, to, thick, thin] of LIMBS) {
    const [a, b] = [at(from), at(to)];
    const limb = new THREE.CylinderGeometry(thin, thick, a.distanceTo(b), 10);
    const turn = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      b.clone().sub(a).normalize(),
    );
    limb.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    const { x, y, z } = a.add(b).multiplyScalar(0.5);
    build.add(limb, figure, x, y, z);
    const joint = at(to);
    build.add(new THREE.SphereGeometry(thin, 8, 6), figure, joint.x, joint.y, joint.z);
  }
  // the head leans to one side, and a cloth lies around the hips
  const head = at([0.88, 0.03], 0.02);
  const skull = new THREE.SphereGeometry(0.052, 12, 10).scale(0.95, 1.3, 0.85);
  build.add(skull, figure, head.x, head.y, head.z, 0.25);
  const cloth = new THREE.CylinderGeometry(0.073, 0.082, 0.15, 12);
  const hips = at([0.37, 0]);
  build.add(cloth, house.paint('#b89464', { roughness: 0.8 }), hips.x, hips.y, hips.z);
}
