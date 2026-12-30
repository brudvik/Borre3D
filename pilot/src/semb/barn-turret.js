/**
 * @file What stands on the ridge of the great barn at Semb: the bell turret with its dome, and the ventilators.
 */

/** Half the width of the turret, and heights above the ridge: the floor, the arches and the dome. */
const TURRET = { half: 1.08, floor: 0.35, spring: 1.75, top: 2.5 };

/**
 * A wall of the turret with an open arch.
 *
 * @returns {THREE.BufferGeometry} standing on the floor, with its middle at 0
 */
function turretArch() {
  const { half, floor, spring, top } = TURRET;
  const [open, high] = [half - 0.36, top - floor];
  const shape = new THREE.Shape();
  shape.moveTo(-half, 0);
  shape.lineTo(-open, 0);
  shape.lineTo(-open, spring - floor);
  shape.absarc(0, spring - floor, open, Math.PI, 0, true);
  shape.lineTo(open, 0);
  shape.lineTo(half, 0);
  shape.lineTo(half, high + 0.32);
  shape.lineTo(-half, high + 0.32);
  const wall = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false, curveSegments: 10 });
  wall.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, half - 0.2));
  return wall;
}

/**
 * The turret with a bell below its dome.
 *
 * @param {Object} build - builder of the barn
 * @param {Object} colours - paint of the barn
 * @param {number} ridge - height of the ridge
 */
export function raiseBarnTurret(build, { white, zinc, dark }, ridge) {
  const { half, floor, top } = TURRET;
  build.box(2 * half + 0.35, 1.7, 2 * half + 0.35, zinc, 0, ridge + floor - 1.7, 0);
  for (let i = 0; i < 4; i++) build.add(turretArch(), white, 0, ridge + floor, 0, 0, (i * Math.PI) / 2);
  const roof = ridge + top + 0.3;
  build.box(2 * half + 0.75, 0.14, 2 * half + 0.75, white, 0, roof, 0);
  build.box(2 * half + 0.4, 0.14, 2 * half + 0.4, zinc, 0, roof + 0.14, 0);
  const dome = new THREE.SphereGeometry(0.98, 20, 10, 0, 7, 0, Math.PI / 2);
  dome.applyMatrix4(new THREE.Matrix4().makeScale(1, 1.15, 1));
  build.add(dome, zinc, 0, roof + 0.26, 0);
  build.add(new THREE.CylinderGeometry(0.03, 0.06, 1.3, 8), dark, 0, roof + 1.95, 0);
  build.add(new THREE.SphereGeometry(0.13, 12, 10), zinc, 0, roof + 1.72, 0);
  const outline = [
    [0, 0.6],
    [0.16, 0.58],
    [0.22, 0.46],
    [0.26, 0.2],
    [0.4, 0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  build.add(new THREE.LatheGeometry(outline.reverse(), 18), dark, 0, ridge + 1.1, 0);
  build.box(2 * half - 0.2, 0.12, 0.12, dark, 0, ridge + 1.72, 0);
}

/**
 * A round ventilator with a hood.
 *
 * @param {Object} build - builder of the barn
 * @param {Object} colours - paint of the barn
 * @param {number} X - along the ridge
 * @param {number} ridge - height of the ridge
 */
export function raiseVentilator(build, { zinc }, X, ridge) {
  build.add(new THREE.CylinderGeometry(0.3, 0.36, 1.3, 14), zinc, X, ridge + 0.45, 0);
  build.add(new THREE.CylinderGeometry(0.46, 0.46, 0.3, 14), zinc, X, ridge + 1.05, 0);
  build.add(new THREE.CylinderGeometry(0.1, 0.52, 0.2, 14), zinc, X, ridge + 1.36, 0);
}
