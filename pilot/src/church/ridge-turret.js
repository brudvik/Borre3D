/**
 * @file The ridge turret with its bell, shutters and spire.
 */
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';

/**
 * The ridge turret with openings, shutters and bell.
 *
 * @param {number} tx - position of the turret along the nave
 * @param {Function} addPart - adds a part to the church
 * @param {Function} block - adds a box to the church
 */
export function addRidgeTurret(tx, addPart, block) {
  const pa = standardMaterial({ color: linearColour('#eceae2'), kind: 2, side: 2 }),
    shutterMat = paint('#1f2225', { kind: 1, side: 2 }),
    beamMat = paint('#5a4636'),
    iron = paint('#2b2b2b'),
    br = 0.425,
    y0 = 14,
    rh = 0.98,
    Mx = (f, x, y, z, a, sp) => {
      const q = new THREE.Matrix4()
        .makeTranslation(tx, 0, 0)
        .multiply(new THREE.Matrix4().makeRotationY(f))
        .multiply(new THREE.Matrix4().makeTranslation(x, y, z));
      if (sp) q.multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
      return q.multiply(new THREE.Matrix4().makeRotationY(a || 0));
    };
  const wall = new THREE.Shape();
  wall.moveTo(-1.95, 11.3);
  wall.lineTo(1.95, 11.3);
  wall.lineTo(1.95, 15.9);
  wall.lineTo(-1.95, 15.9);
  const hu = new THREE.Path();
  hu.moveTo(-br, y0);
  hu.lineTo(-br, y0 + rh);
  hu.absarc(0, y0 + rh, br, Math.PI, 0, true);
  hu.lineTo(br, y0);
  wall.holes.push(hu);
  // every opening has two shutters, hinged at either edge. They stand open to the sides, a little off the wall
  const foliageMaterial = new THREE.Shape();
  foliageMaterial.moveTo(0.01, 0);
  foliageMaterial.lineTo(br - 0.01, 0);
  foliageMaterial.lineTo(br - 0.01, rh + br - 0.01);
  foliageMaterial.absarc(br - 0.01, rh, br - 0.02, Math.PI / 2, Math.PI, false);
  const g = (q, d, mx, mat) => {
      const e = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 14 });
      e.applyMatrix4(mx);
      e.computeVertexNormals();
      return addPart(e, mat);
    },
    OPEN_ANGLE = -2.55;
  for (let k = 0; k < 4; k++) {
    const f = (k * Math.PI) / 2;
    g(wall, 0.1, Mx(f, 0, 0, 1.85), pa);
    for (const sp of [0, 1]) {
      const sx = sp ? br : -br;
      g(foliageMaterial, 0.035, Mx(f, sx, y0, 1.97, OPEN_ANGLE, sp), shutterMat);
      for (const h of [0.2, 0.85]) {
        const e = new THREE.BoxGeometry(0.3, 0.05, 0.055);
        e.translate(0.16, h, 0.018);
        e.applyMatrix4(Mx(f, sx, y0, 1.97, OPEN_ANGLE, sp));
        addPart(e, iron);
      }
      const hook = new THREE.BoxGeometry(0.02, 0.02, 0.26);
      hook.applyMatrix4(Mx(f, sx + (sp ? 1 : -1) * 0.27, y0 + 0.08, 2.07));
      addPart(hook, iron);
    }
    const frame = new THREE.BoxGeometry(2 * br + 0.16, 0.07, 0.2);
    frame.applyMatrix4(Mx(f, 0, y0 - 0.035, 1.94));
    addPart(frame, standardMaterial({ color: linearColour('#e4e1d8') }));
  }
  block(tx, 13.95, 0, 3.7, 0.08, 3.7, beamMat);
  block(tx, 15.86, 0, 3.7, 0.06, 3.7, beamMat);
  // the bell from Olsen Nauen, 1846, about 100 kg: roughly 55 cm across. Its mounting is assumed
  const kb = 14.42,
    pr = [
      [0.0, 0.0],
      [0.225, 0.0],
      [0.275, 0.0],
      [0.279, 0.03],
      [0.262, 0.075],
      [0.228, 0.15],
      [0.2, 0.25],
      [0.183, 0.35],
      [0.176, 0.41],
      [0.15, 0.45],
      [0.08, 0.468],
      [0, 0.47],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    bronze = paint('#b08a4c', { metalness: 0.35, roughness: 0.45, envMapIntensity: 1, side: 2 });
  const bell = addPart(new THREE.LatheGeometry(pr.slice(2), 40), bronze);
  bell.position.set(tx, kb, 0);
  for (const [y, r] of [
    [0.1, 0.256],
    [0.36, 0.186],
    [0.385, 0.183],
  ]) {
    const o = addPart(new THREE.TorusGeometry(r, 0.006, 6, 40), bronze);
    o.rotation.x = Math.PI / 2;
    o.position.set(tx, kb + y, 0);
  }
  block(tx, kb + 0.52, 0, 0.1, 0.12, 0.2, bronze);
  block(tx, kb + 0.66, 0, 0.2, 0.2, 3.7, beamMat);
  for (const z of [-0.13, 0.13]) block(tx, kb + 0.6, z, 0.23, 0.34, 0.035, iron);
  const knob = addPart(new THREE.CylinderGeometry(0.012, 0.018, 0.4, 8), iron);
  knob.position.set(tx, kb + 0.2, 0);
  const ball = addPart(new THREE.SphereGeometry(0.045, 12, 10), iron);
  ball.position.set(tx, kb - 0.005, 0);
}

/**
 * The spire: goes from square to octagon, with ball and vane.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {number} tx - position of the turret along the nave
 * @param {Function} block - adds a box to the church
 */
export function addSpire(addPart, tx, block) {
  {
    const R = [
        [2.5, 0, 1],
        [1.95, 0.75, 0.85],
        [1.4, 1.9, 0.35],
        [1, 3.9, 0.05],
        [0.55, 6.3, 0],
        [0.05, 8.5, 0],
      ],
      positions = [],
      uvs = [],
      pt = (j, k) => {
        const [r, y, f] = R[j],
          h = k % 2,
          q = ((k + 0.0) * Math.PI) / 4,
          l = h ? r * (1 + f * 0.414) : r;
        return [Math.cos(q) * l, y, Math.sin(q) * l];
      };
    for (let j = 0; j < R.length - 1; j++)
      for (let k = 0; k < 8; k++) {
        const a = pt(j, k),
          b = pt(j, k + 1),
          c = pt(j + 1, k + 1),
          d = pt(j + 1, k);
        positions.push(...a, ...c, ...b, ...a, ...d, ...c);
        uvs.push(
          k,
          R[j][1],
          k + 1,
          R[j + 1][1],
          k + 1,
          R[j][1],
          k,
          R[j][1],
          k,
          R[j + 1][1],
          k + 1,
          R[j + 1][1],
        );
      }
    const o = addPart(buildGeometry(positions, uvs), paint('#3a4149', { flatShading: true, side: 2 }));
    o.position.set(tx, 15.85, 0);
  }
  const st = addPart(new THREE.CylinderGeometry(0.04, 0.05, 3.4, 6), paint('#2a2a2a'));
  st.position.set(tx, 26, 0);
  for (const [y, r] of [
    [24.6, 0.2],
    [27.1, 0.12],
  ]) {
    const ball = addPart(new THREE.SphereGeometry(r, 10, 8), paint('#b89a4a'));
    ball.position.set(tx, y, 0);
  }
  block(tx + 0.2, 27.6, 0, 0.55, 0.28, 0.03, paint('#b89a4a'));
}
