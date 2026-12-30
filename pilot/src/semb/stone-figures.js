/**
 * @file Figures carved in stone: the lions by the front door at Semb, and simple bodies that the statues share.
 */

/**
 * Makes shapes in the coordinates of one figure, with u to its left, y up and v forward.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is carved in
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} turn - radians around the vertical axis; without a turn it looks along +Z
 */
export function carveHere(build, stone, [X, Y, Z], turn) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const put = (geometry, u, y, v) =>
    build.add(geometry, stone, X + cos * u + sin * v, Y + y, Z - sin * u + cos * v, 0, turn);
  /** A ball that is stretched, and leans forward by an angle. */
  const ball = ([u, y, v], [wide, high, deep], lean = 0, tilt = 0) => {
    const geometry = new THREE.SphereGeometry(1, 14, 10);
    geometry.applyMatrix4(new THREE.Matrix4().makeScale(wide, high, deep));
    if (lean) geometry.applyMatrix4(new THREE.Matrix4().makeRotationX(lean));
    if (tilt) geometry.applyMatrix4(new THREE.Matrix4().makeRotationZ(tilt));
    put(geometry, u, y, v);
  };
  /** An arm or a leg from one point to another. */
  const limb = (from, to, thick, thin = thick * 0.8) => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const along = b.clone().sub(a);
    const geometry = new THREE.CylinderGeometry(thin, thick, along.length(), 9);
    const lean = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize());
    geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(lean));
    put(geometry, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  };
  const box = (width, height, depth, u, y, v) =>
    put(new THREE.BoxGeometry(width, height, depth), u, y + height / 2, v);
  return { put, ball, limb, box };
}

/**
 * A pedestal with a foot and a cap.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is made of
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number[]} size - width, height and depth of the block
 */
export function carvePedestal(build, stone, [X, Y, Z], [width, height, depth]) {
  build.box(width + 0.1, 0.1, depth + 0.1, stone, X, Y, Z);
  build.box(width, height - 0.18, depth, stone, X, Y + 0.1, Z);
  build.box(width + 0.12, 0.08, depth + 0.12, stone, X, Y + height - 0.08, Z);
}

/**
 * A lion that sits and holds a shield, as on the photo by K. Teigen.
 *
 * @param {Object} build - builder
 * @param {THREE.Material} stone - what it is carved in
 * @param {number[]} place - X, Y and Z of its foot
 * @param {number} turn - radians; without a turn it looks along +Z
 * @param {number} side - 1 or -1: the side of the shield
 */
export function carveLion(build, stone, place, turn, side) {
  const { ball, limb, box } = carveHere(build, stone, place, turn);
  box(0.36, 0.06, 0.52, 0, 0, 0);
  ball([0, 0.27, -0.1], [0.17, 0.23, 0.2]);
  ball([0, 0.44, 0.02], [0.145, 0.27, 0.15], -0.28);
  for (const e of [-1, 1]) {
    ball([e * 0.13, 0.17, 0], [0.085, 0.13, 0.17]);
    ball([e * 0.14, 0.09, 0.17], [0.055, 0.04, 0.09]);
    limb([e * 0.09, 0.08, 0.19], [e * 0.1, 0.5, 0.1], 0.045, 0.06);
    ball([e * 0.09, 0.09, 0.22], [0.055, 0.04, 0.08]);
    ball([e * 0.075, 0.87, 0.06], [0.03, 0.035, 0.02]);
  }
  // the mane, the head and the muzzle
  ball([0, 0.63, 0.05], [0.185, 0.22, 0.17], -0.15);
  ball([0, 0.76, 0.05], [0.16, 0.15, 0.13]);
  ball([0, 0.77, 0.13], [0.105, 0.115, 0.12]);
  ball([0, 0.725, 0.235], [0.06, 0.05, 0.06]);
  limb([0.1, 0.1, -0.22], [0.2, 0.3, -0.16], 0.022);
  ball([0.21, 0.33, -0.15], [0.04, 0.06, 0.04]);
  // the shield under one paw
  ball([side * 0.13, 0.32, 0.22], [0.12, 0.2, 0.03], 0.12);
}
