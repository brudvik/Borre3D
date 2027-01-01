/**
 * @file The wheels of the train, with tyres, flanges and spokes. They turn, so they are drawn apart from the carriages.
 */
import { createBuilder } from '../core/builder.js';
import { TAU } from '../core/helpers.js';
import { paint } from '../core/materials.js';
import { scene } from '../core/stage.js';

/** Half the distance between the middles of the two tyres on an axle. */
const HALF_GAUGE = 0.755;

/**
 * A ring around the axle.
 *
 * @param {number[][]} profile - distance from the axle and place along it, outwards, of each corner
 * @param {number} side - 1 for the right wheel and -1 for the left one
 */
function ring(profile, side) {
  const points = [...profile, profile[0]].map(([r, z]) => new THREE.Vector2(r, z));
  return new THREE.LatheGeometry(
    side > 0 ? points : points.map((p) => p.set(p.x, -p.y)).reverse(),
    40,
  ).rotateX(Math.PI / 2);
}

/**
 * Builds one pair of wheels with a radius of 1, and its axle.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {Object} look - number of spokes, the materials tyre, disc and steel, and isDriven when rods drive the wheels
 */
function buildPair(group, { spokes, tyre, disc, steel, isDriven }) {
  const build = createBuilder(0, 0, 0, 0);
  for (const e of [-1, 1]) {
    const Z = e * HALF_GAUGE;
    // the tread shines, and the flange is on the inner side
    build.add(
      ring(
        [
          [0.9, -0.065],
          [1.04, -0.065],
          [1.045, -0.04],
          [1, -0.02],
          [0.992, 0.065],
          [0.9, 0.065],
        ],
        e,
      ),
      steel,
      0,
      0,
      Z,
    );
    build.add(
      ring(
        [
          [0.905, 0.066],
          [0.985, 0.066],
          [0.985, 0.072],
          [0.905, 0.072],
        ],
        e,
      ),
      tyre,
      0,
      0,
      Z,
    );
    build.add(
      ring(
        [
          [0.8, -0.045],
          [0.91, -0.045],
          [0.91, 0.045],
          [0.8, 0.045],
        ],
        e,
      ),
      disc,
      0,
      0,
      Z,
    );
    for (let i = 0; i < spokes; i++) {
      const angle = ((i + 0.5) * TAU) / spokes;
      const spoke = new THREE.CylinderGeometry(0.034, 0.055, 0.68, 6);
      spoke.applyMatrix4(new THREE.Matrix4().makeRotationZ(angle - Math.PI / 2));
      build.add(spoke, disc, 0.48 * Math.cos(angle), 0.48 * Math.sin(angle), Z);
    }
    build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.17, 20), disc, 0, 0, Z + e * 0.02, Math.PI / 2);
    build.add(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), steel, 0, 0, Z + e * 0.115, Math.PI / 2);
    if (isDriven) {
      // the pin of the rod, and the counterweight on the other side of the axle
      const angle = e > 0 ? 0 : Math.PI / 2;
      build.add(
        new THREE.CylinderGeometry(0.12, 0.14, 0.12, 14),
        disc,
        0.417 * Math.cos(angle),
        0.417 * Math.sin(angle),
        Z + e * 0.04,
        Math.PI / 2,
      );
      build.add(
        new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12),
        steel,
        0.417 * Math.cos(angle),
        0.417 * Math.sin(angle),
        Z + e * 0.14,
        Math.PI / 2,
      );
      const weight = new THREE.Shape();
      weight.absarc(0, 0, 0.84, angle + Math.PI - 0.62, angle + Math.PI + 0.62, false);
      build.add(
        new THREE.ExtrudeGeometry(weight, { depth: 0.05, bevelEnabled: false }),
        disc,
        0,
        0,
        Z + (e > 0 ? 0.01 : -0.06),
      );
    }
  }
  build.add(new THREE.CylinderGeometry(0.11, 0.11, 1.5, 12), steel, 0, 0, 0, Math.PI / 2);
  build.finish(group);
}

/**
 * The shaft of the motor, with a crank for the rod on each side.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {THREE.Material} disc - of the cranks
 * @param {THREE.Material} steel - of the shaft
 */
function buildShaft(group, disc, steel) {
  const build = createBuilder(0, 0, 0, 0);
  for (const e of [-1, 1]) {
    const [Z, angle] = [e * (HALF_GAUGE + 0.03), e > 0 ? 0 : Math.PI / 2];
    build.add(new THREE.CylinderGeometry(0.56, 0.56, 0.09, 30), disc, 0, 0, Z, Math.PI / 2);
    build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), steel, 0, 0, Z + e * 0.06, Math.PI / 2);
    build.add(
      new THREE.CylinderGeometry(0.06, 0.06, 0.2, 12),
      steel,
      0.417 * Math.cos(angle),
      0.417 * Math.sin(angle),
      Z + e * 0.11,
      Math.PI / 2,
    );
  }
  build.add(new THREE.CylinderGeometry(0.12, 0.12, 1.5, 12), steel, 0, 0, 0, Math.PI / 2);
  build.finish(group);
}

/**
 * Makes one copy of a pair of wheels for every axle.
 *
 * @param {Object[]} axles - number and group of the vehicle, distance along it, radius and kind of each axle: `driven`,
 *   `shaft` or `rolling`
 * @returns {function(number[]): void} turns the wheels: takes metres rolled towards Horten by each vehicle
 */
export function buildWheels(axles) {
  const steel = paint('#7d7b74', { metalness: 0.7, roughness: 0.35 });
  const disc = paint('#262521', { roughness: 0.6 });
  const red = paint('#a33b2a', { roughness: 0.6 });
  const look = { tyre: disc, disc, steel };
  const kinds = {
    driven: (group) => buildPair(group, { ...look, tyre: red, spokes: 14, isDriven: true }),
    shaft: (group) => buildShaft(group, disc, steel),
    rolling: (group) => buildPair(group, { ...look, spokes: 10, isDriven: false }),
  };
  const isUsed = ([kind]) => axles.some((axle) => axle.kind == kind);
  const sets = Object.entries(kinds)
    .filter(isUsed)
    .map(([kind, make]) => {
      const list = axles.filter((axle) => axle.kind == kind);
      const pair = new THREE.Group();
      make(pair);
      const copies = pair.children.map((part) => {
        const mesh = new THREE.InstancedMesh(part.geometry, part.material, list.length);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        scene.add(mesh);
        return mesh;
      });
      return { list, copies };
    });
  const wheel = new THREE.Object3D();
  wheel.rotation.order = 'YXZ';
  return (rolled) => {
    for (const { list, copies } of sets) {
      list.forEach(({ vehicle, group, X, R }, i) => {
        wheel.position.set(X, R, 0);
        wheel.rotation.z = -rolled[vehicle] / R;
        wheel.scale.set(R, R, 1);
        wheel.updateMatrix();
        group.updateMatrixWorld();
        wheel.matrix.premultiply(group.matrixWorld);
        for (const mesh of copies) mesh.setMatrixAt(i, wheel.matrix);
      });
      for (const mesh of copies) mesh.instanceMatrix.needsUpdate = true;
    }
  };
}
