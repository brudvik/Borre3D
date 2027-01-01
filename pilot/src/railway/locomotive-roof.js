/**
 * @file What stands on the roof of the locomotive: two current collectors on ribbed insulators, one raised and one
 * lowered, and the box for the air to the transformer. From photos of El 1 no. 2001.
 */
import { paint } from '../core/materials.js';

/** Height of the contact wire above the rails in metres. */
const CONTACT_WIRE = 5.58;

/** Middle of the raised collector and of the lowered one, along the locomotive. */
const COLLECTORS = { raised: 1.45, lowered: -1.75 };

/** Half the length and half the width of the frame below a collector. */
const COLLECTOR_FRAME = { length: 0.8, width: 0.62 };

/**
 * Makes a function that puts up a tube between two points.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} material - of the tube
 * @param {number} radius - of the tube
 */
export function tubeMaker(build, material, radius) {
  const up = new THREE.Vector3(0, 1, 0);
  return (from, to, thick = radius) => {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const way = b.clone().sub(a);
    const tube = new THREE.CylinderGeometry(thick, thick, way.length(), 7);
    const turn = new THREE.Quaternion().setFromUnitVectors(up, way.normalize());
    tube.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(turn));
    const middle = a.add(b).multiplyScalar(0.5);
    build.add(tube, material, middle.x, middle.y, middle.z);
  };
}

/**
 * An insulator with ribs.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, height of the foot, and Z
 * @param {THREE.Material} porcelain - of the ribs
 * @param {THREE.Material} iron - of the foot and the cap
 */
function addInsulator(build, [X, Y, Z], porcelain, iron) {
  build.add(new THREE.CylinderGeometry(0.075, 0.09, 0.07, 10), iron, X, Y + 0.02, Z);
  build.add(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 10), porcelain, X, Y + 0.14, Z);
  for (const [k, radius] of [0.095, 0.088, 0.08, 0.07].entries())
    build.add(
      new THREE.CylinderGeometry(radius * 0.8, radius, 0.022, 12),
      porcelain,
      X,
      Y + 0.075 + k * 0.045,
      Z,
    );
  build.add(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8), iron, X, Y + 0.27, Z);
}

/**
 * One collector: a frame with springs, two pairs of arms with braces, and a bow with horns that slides on the wire.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 * @param {number} foot - height of the roof where the insulators stand
 * @param {boolean} isRaised - does it touch the wire?
 * @param {Object} materials - blackMat, metalMat and insulatorMat
 */
export function addCollector(build, X, foot, isRaised, { blackMat, metalMat, insulatorMat }) {
  const { length, width } = COLLECTOR_FRAME;
  const tube = tubeMaker(build, blackMat, 0.02);
  const base = foot + 0.33;
  for (const x of [-length, length])
    for (const z of [-width, width]) addInsulator(build, [X + x, foot, z], insulatorMat, blackMat);
  for (const z of [-width, width]) build.box(2 * length + 0.2, 0.06, 0.05, blackMat, X, base - 0.03, z);
  for (const x of [-length, -0.32, 0.32, length])
    build.box(0.05, 0.05, 2 * width, blackMat, X + x, base - 0.02, 0);
  // the springs that lift it, along the frame
  for (const z of [-0.2, 0.2])
    build.add(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 9), metalMat, X, base + 0.05, z, 0, 0, Math.PI / 2);
  const top = isRaised ? CONTACT_WIRE - 0.05 : base + 0.34;
  const knee = { x: isRaised ? 1.02 : 1.2, y: base + (top - base) * (isRaised ? 0.47 : 0.45) };
  const narrow = 0.42;
  for (const side of [-1, 1]) {
    const [low, bent, high] = [
      [X + side * 0.32, base + 0.02],
      [X + side * knee.x, knee.y],
      [X + side * 0.1, top],
    ];
    for (const z of [-1, 1]) {
      tube([...low, z * width], [...bent, z * width], 0.024);
      tube([...bent, z * width], [...high, z * narrow]);
    }
    tube([...bent, -width - 0.05], [...bent, width + 0.05], 0.024);
    tube([...low, -width], [...low, width]);
    // braces across the arms
    tube([...bent, -width], [...high, narrow], 0.011);
    tube([...bent, width], [...high, -narrow], 0.011);
    if (isRaised) tube([...low, -width], [...bent, width], 0.011);
  }
  for (const x of [-0.13, 0.13]) {
    build.box(0.05, 0.035, 1.3, metalMat, X + x, top + 0.02, 0);
    for (const z of [-1, 1]) {
      // the horns bend down, so that the wire cannot get under them
      tube([X + x, top + 0.035, z * 0.64], [X + x, top - 0.02, z * 0.82], 0.018);
      tube([X + x, top - 0.02, z * 0.82], [X + x, top - 0.17, z * 0.93], 0.018);
    }
  }
  for (const z of [-0.93, -narrow, narrow, 0.93]) {
    const y = top - (Math.abs(z) > 0.9 ? 0.17 : 0);
    tube([X - 0.13, y, z], [X + 0.13, y, z], 0.016);
  }
}

/**
 * Builds everything on the roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} crown - height of the middle of the roof above the rails
 * @param {Object} materials - blackMat, metalMat and insulatorMat
 */
export function addLocomotiveRoof(build, crown, materials) {
  const { blackMat, insulatorMat } = materials;
  const foot = crown - 0.07;
  addCollector(build, COLLECTORS.raised, foot, true, materials);
  addCollector(build, COLLECTORS.lowered, foot, false, materials);
  // the air box between them, with slats on its slanting ends
  const silver = paint('#a3a6a2', { roughness: 0.7 });
  const box = new THREE.Shape(
    [
      [-0.46, 0],
      [0.46, 0],
      [0.26, 0.5],
      [-0.26, 0.5],
    ].map((p) => new THREE.Vector2(...p)),
  );
  build.add(
    new THREE.ExtrudeGeometry(box, { depth: 0.8, bevelEnabled: false }),
    silver,
    -0.18,
    crown - 0.06,
    -0.4,
  );
  const dark = paint('#2e302d');
  for (const side of [-1, 1]) {
    build.box(0.5, 0.36, 0.02, dark, -0.18, crown + 0.02, side * 0.405);
    for (let i = 0; i < 6; i++)
      build.box(0.5, 0.02, 0.05, silver, -0.18, crown + 0.04 + i * 0.06, side * 0.42, side * 0.5);
  }
  // the bar that joins the collectors, and the wire down through the roof
  const tube = tubeMaker(build, blackMat, 0.018);
  tube(
    [COLLECTORS.lowered + COLLECTOR_FRAME.length, foot + 0.33, 0.3],
    [COLLECTORS.raised - COLLECTOR_FRAME.length, foot + 0.33, 0.3],
  );
  addInsulator(build, [-0.18, crown + 0.42, 0], insulatorMat, blackMat);
  tube([-0.18, crown + 0.7, 0], [-0.18, foot + 0.36, 0.3], 0.012);
}
