/**
 * @file What was fixed to an old station of NSB, or stood on its platform: gutters, lamps, plank gates, doors with
 * glass, slatted benches, and trolleys for luggage and goods.
 *
 * The shapes follow a photo of the platform at Skoppum from about 1960 (DigitaltMuseum), and photos of the station by
 * Peter Fiskerstrand (CC BY-SA 4.0). In all functions X, Y and Z are metres in the builder of the house.
 */
import { whitePaint } from '../core/building-parts.js';
import { linearColour, paint } from '../core/materials.js';

/** Zinc of gutters and pipes, painted like the woodwork. */
const GUTTER_ZINC = paint('#d9d6cb', { side: 2 });

/** Dark iron. */
const LAMP_IRON = paint('#2b2c2e');

/** Rubber of the wheels. */
const TROLLEY_RUBBER = paint('#1d1d1e');

/** Boards that have been out in all weathers. */
const WORN_WOOD = paint('#6e5b47', { kind: 1 });

/** Lamp glass that is lit. */
const LAMP_GLASS = paint('#f6edd3', { emissive: linearColour('#ffcf8a'), emissiveIntensity: 0.7 });

/**
 * A round bar or pipe between two points.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - what it is made of
 * @param {number[]} from - X, Y and Z of one end
 * @param {number[]} to - X, Y and Z of the other end
 * @param {number} radius - in metres
 */
export function addPipe(build, material, from, to, radius) {
  const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
  const way = b.clone().sub(a);
  const pipe = new THREE.CylinderGeometry(radius, radius, way.length() + radius, 7);
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize());
  pipe.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
  const middle = a.add(b).multiplyScalar(0.5);
  build.add(pipe, material, middle.x, middle.y, middle.z);
}

/**
 * A gutter along the eaves, and pipes from it down to the ground.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} span - from and to along X
 * @param {number} Y - height of the gutter
 * @param {number} Z - of the gutter
 * @param {number[][]} pipes - `[X, Z of the wall or post, height of the lower end]`
 */
export function addGutter(build, [x0, x1], Y, Z, pipes) {
  const gutter = new THREE.CylinderGeometry(0.075, 0.075, x1 - x0, 8, 1, true, 0, Math.PI);
  build.add(gutter, GUTTER_ZINC, (x0 + x1) / 2, Y, Z, 0, 0, Math.PI / 2);
  for (const [X, wall, foot] of pipes) {
    const out = Math.sign(Z - wall) * 0.09;
    const elbow = [X, Y - 0.45, wall + out];
    addPipe(build, GUTTER_ZINC, [X, Y - 0.05, Z], elbow, 0.045);
    addPipe(build, GUTTER_ZINC, elbow, [X, foot + 0.12, wall + out], 0.045);
    addPipe(build, GUTTER_ZINC, [X, foot + 0.12, wall + out], [X, foot, wall + 3 * out], 0.045);
  }
}

/**
 * A lamp on an iron arm that bends like the neck of a goose.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - of the wall
 * @param {number} Y - where the arm is fixed
 * @param {number} Z - of the wall
 * @param {number[]} out - direction away from the wall, along X and Z
 */
export function addGooseneck(build, X, Y, Z, [dx, dz]) {
  const at = (far, up) => [X + dx * far, Y + up, Z + dz * far];
  const bends = [at(0, 0), at(0.1, 0.32), at(0.32, 0.46), at(0.52, 0.34), at(0.56, 0.12)];
  bends.slice(1).forEach((bend, i) => addPipe(build, LAMP_IRON, bends[i], bend, 0.018));
  const [x, y, z] = bends[4];
  build.add(new THREE.CylinderGeometry(0.05, 0.2, 0.2, 14, 1, true), LAMP_IRON, x, y - 0.08, z);
  build.add(new THREE.SphereGeometry(0.075, 10, 8), LAMP_GLASS, x, y - 0.15, z);
}

/**
 * A lamp with a glass, hanging under a roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - of the lamp
 * @param {number} top - height where the wire is fixed
 * @param {number} Z - of the lamp
 */
export function addHangingLamp(build, X, top, Z) {
  addPipe(build, LAMP_IRON, [X, top, Z], [X, top - 0.22, Z], 0.012);
  build.add(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 12), LAMP_IRON, X, top - 0.27, Z);
  build.add(new THREE.CylinderGeometry(0.075, 0.055, 0.2, 12), LAMP_GLASS, X, top - 0.42, Z);
}

/**
 * A gate in two halves, with boards that slope up to the middle, under a small cornice.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{side: string, at: number, wall: number, out: number, width: number, height: number}} gate - `side` is `g`
 *   in a gable and `l` in a long wall; `out` is the way out of the house
 * @param {THREE.Material} material - of the boards
 */
export function addPlankGate(build, { side, at, wall, out, width, height }, material) {
  const box = (along, y, w, h, deep, mat, tilt = 0) =>
    side == 'l'
      ? build.box(w, h, 0.05, mat, at + along, y, wall + out * deep, 0, 0, tilt)
      : build.box(0.05, h, w, mat, wall + out * deep, y, at + along, tilt, 0, 0);
  box(0, 0, width + 0.3, height + 0.16, 0.01, whitePaint);
  box(0, height + 0.16, width + 0.6, 0.09, 0.08, whitePaint);
  box(0, 0.02, width, height, 0.03, material);
  const groove = paint('#6c6e67');
  const lean = side == 'l' ? 1 : -1;
  for (const half of [-1, 1])
    for (let y = 0.35; y < height + width / 4 - 0.1; y += 0.2) {
      // the boards end at the frame: a groove that would reach above it is left out
      if (y + width / 4 > height || y - width / 4 < 0.05) continue;
      const slope = -half * lean * (Math.PI / 4);
      box((half * width) / 4, y, (width / 2) * Math.SQRT2 * 0.94, 0.018, 0.04, groove, slope);
    }
  box(0, 0.02, 0.05, height, 0.05, groove);
}

/**
 * A double door with glass above and panels below, in a gable.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} wall - X of the gable
 * @param {number} Z - middle of the door
 * @param {number} out - 1 or -1, the way out of the house
 * @param {{leaf: THREE.Material, glass: THREE.Material}} look - paint of the door, and the glass
 */
export function addGlazedDoor(build, wall, Z, out, { leaf, glass }) {
  const box = (z, y, w, h, deep, mat) => build.box(0.05, h, w, mat, wall + out * deep, y, Z + z);
  box(0, 0, 1.5, 2.75, 0.01, whitePaint);
  box(0, 0.02, 1.2, 2.55, 0.03, leaf);
  box(0, 2.2, 1.08, 0.28, 0.045, glass);
  for (const half of [-1, 1]) {
    box(half * 0.3, 0.95, 0.4, 1.12, 0.045, glass);
    for (const y of [1.3, 1.67]) box(half * 0.3, y, 0.4, 0.035, 0.055, leaf);
    box(half * 0.3, 0.95, 0.035, 1.12, 0.055, leaf);
    box(half * 0.3, 0.2, 0.36, 0.6, 0.045, paint('#9b9d93'));
  }
  box(0, 0.02, 0.04, 2.1, 0.055, LAMP_IRON);
  build.add(new THREE.SphereGeometry(0.035, 8, 6), LAMP_IRON, wall + out * 0.11, 1.05, Z + 0.09);
}

/**
 * A bench of slats on iron legs, with a back that leans.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - middle of the bench
 * @param {number} Z - middle of the bench
 * @param {number} turn - radians; at 0 one sits looking towards greater Z
 * @param {number} length - in metres
 * @param {number} foot - height of the ground
 */
export function addSlattedBench(build, X, Z, turn, length, foot) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (u, v) => [X + cos * u + sin * v, Z - sin * u + cos * v];
  const slat = (v, y, rx, high = 0.03, deep = 0.075) => {
    const [x, z] = at(0, v);
    const board = new THREE.BoxGeometry(length, high, deep).rotateX(rx).rotateY(turn);
    build.add(board, WORN_WOOD, x, foot + y, z);
  };
  for (const v of [0.22, 0.13, 0.04, -0.05, -0.14]) slat(v, 0.45 - v * -0.08, 0);
  for (const [v, y] of [
    [-0.22, 0.58],
    [-0.25, 0.69],
    [-0.28, 0.8],
    [-0.31, 0.91],
  ])
    slat(v, y, -0.26, 0.085, 0.025);
  for (const u of [-length / 2 + 0.25, 0, length / 2 - 0.25]) {
    const point = (v, y) => {
      const [x, z] = at(u, v);
      return [x, foot + y, z];
    };
    addPipe(build, LAMP_IRON, point(0.26, 0), point(0.2, 0.42), 0.018);
    addPipe(build, LAMP_IRON, point(-0.3, 0), point(-0.16, 0.43), 0.018);
    addPipe(build, LAMP_IRON, point(0.24, 0.43), point(-0.18, 0.43), 0.018);
    addPipe(build, LAMP_IRON, point(-0.18, 0.43), point(-0.34, 0.97), 0.018);
  }
}

/**
 * A low trolley with four rubber wheels and a bow to push it by.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - middle of the trolley
 * @param {number} Z - middle of the trolley
 * @param {number} turn - radians
 * @param {number} foot - height of the ground
 * @param {number} [length] - of the platform in metres
 */
export function addTrolley(build, X, Z, turn, foot, length = 2.1) {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const at = (u, y, v) => [X + cos * u + sin * v, foot + y, Z - sin * u + cos * v];
  for (let v = -0.4; v < 0.45; v += 0.2) {
    const board = new THREE.BoxGeometry(length, 0.045, 0.19).rotateY(turn);
    build.add(board, WORN_WOOD, ...at(0, 0.5, v));
  }
  for (const v of [-0.5, 0.5])
    addPipe(build, LAMP_IRON, at(-length / 2, 0.47, v), at(length / 2, 0.47, v), 0.025);
  for (const u of [-length / 2 + 0.32, length / 2 - 0.32]) {
    addPipe(build, LAMP_IRON, at(u, 0.21, -0.42), at(u, 0.21, 0.42), 0.02);
    for (const v of [-0.42, 0.42]) {
      const wheel = new THREE.CylinderGeometry(0.21, 0.21, 0.09, 16).rotateX(Math.PI / 2).rotateY(turn);
      build.add(wheel, TROLLEY_RUBBER, ...at(u, 0.21, v));
      const hub = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10).rotateX(Math.PI / 2).rotateY(turn);
      build.add(hub, GUTTER_ZINC, ...at(u, 0.21, v));
      addPipe(build, LAMP_IRON, at(u, 0.21, v), at(u, 0.47, v), 0.02);
    }
  }
  const bow = [at(length / 2, 0.47, -0.4), at(length / 2 + 0.1, 1, -0.36)];
  const other = [at(length / 2 + 0.1, 1, 0.36), at(length / 2, 0.47, 0.4)];
  for (const [from, to] of [bow, [bow[1], other[0]], other]) addPipe(build, LAMP_IRON, from, to, 0.018);
  build.obstruct(X, Z, Math.abs(cos) * (length / 2) + 0.4, Math.abs(sin) * (length / 2) + 0.4);
}
