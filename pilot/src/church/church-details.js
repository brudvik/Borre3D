/**
 * @file Timber framing, stained glass and porch details of the church.
 */
import { linearColour, paint, standardMaterial } from '../core/materials.js';

/**
 * Timber framing in the gables.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {THREE.Material} beamMat - material of the beams
 */
export function addTimberFraming(addPart, beamMat) {
  const beam = (a0, h0, a1, h1, b, gx) => {
    const d = Math.hypot(a1 - a0, h1 - h0),
      o = addPart(new THREE.BoxGeometry(0.12, b, d), beamMat);
    o.position.set(gx, (h0 + h1) / 2, -(a0 + a1) / 2);
    o.rotation.x = Math.atan2(h1 - h0, a1 - a0);
  };
  for (const [gx, m0, w, eaves, ridge, n, dh] of [
    [-9.56, 0, 7, 7.2, 13.8, 5, 1.5],
    [10.26, 0, 7, 7.2, 13.8, 5, 1.5],
    [20.46, -0.4, 4.6, 5.2, 10.4, 4, 1.4],
    [27.06, -0.7, 3.3, 2.8, 6.3, 3, 1.2],
  ]) {
    for (let h = eaves; h < ridge - 0.9; h += dh) {
      const q = ((ridge - h) / (ridge - eaves)) * w - 0.1;
      beam(m0 - q, h, m0 + q, h, 0.22, gx);
    }
    for (let i = 1 - n; i < n; i++) {
      const a = (i / n) * w;
      beam(m0 + a, eaves, m0 + a + 0.001, eaves + (1 - Math.abs(a) / w) * (ridge - eaves) - 0.1, 0.2, gx);
    }
    beam(m0 - w, eaves, m0, ridge, 0.26, gx);
    beam(m0 + w, eaves, m0, ridge, 0.26, gx);
  }
}

/**
 * The three windows face south and hold Sverre Pettersen's stained glass from 1927; the north wall
 * has none.
 *
 * @param {THREE.Texture} churchGlassMap - picture of the stained glass
 * @param {Function} addPart - adds a part to the church
 * @param {THREE.Material} wood - dark wood
 * @param {Function} block - adds a box to the church
 */
export function addStainedGlass(churchGlassMap, addPart, wood, block) {
  const gv = churchGlassMap,
    vm = standardMaterial({
      map: gv,
      color: 0x5a6066,
      roughness: 0.16,
      envMapIntensity: 0.9,
      emissive: linearColour('#ffd9a0'),
      emissiveIntensity: 0.8,
      emissiveMap: gv,
      side: 2,
    });
  vm.userData.isGlass = 1;
  [
    [-0.05, -7, 1.35, 1.3, 3.45, 0],
    [5.5, -7, 1.35, 1.3, 3.45, 1],
    [15.5, -5, 1.3, 1.25, 2.85, 2],
  ].forEach(([x, b, h, w, hh, i]) => {
    const arch = (e, d) => {
      const q = new THREE.Shape();
      q.moveTo(-w / 2 - e, -e);
      q.lineTo(w / 2 + e, -e);
      q.lineTo(w / 2 + e, hh - 0.12 + e);
      q.quadraticCurveTo(0, hh + 0.14 + e, -w / 2 - e, hh - 0.12 + e);
      const g0 = new THREE.ShapeGeometry(q, 10),
        u = g0.attributes.uv,
        p = g0.attributes.position;
      for (let k = 0; k < p.count; k++)
        u.setXY(
          k,
          (i + Math.min(0.999, Math.max(0.001, p.getX(k) / w + 0.5))) / 3,
          Math.min(1, Math.max(0, p.getY(k) / (hh + 0.02))),
        );
      const o = addPart(g0, e ? wood : vm);
      o.position.set(x, h, -b + d);
      return o;
    };
    arch(0.07, 0.03);
    arch(0, 0.06);
    block(x, h - 0.1, b - 0.08, w + 0.24, 0.08, 0.22, paint('#8d8c86'));
  });
}

/**
 * Round window and peephole in the porch, and the trace of the bricked-up door.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {THREE.Material} wallMat - wall material
 * @param {THREE.Material} darkMat - dark material
 * @param {Function} block - adds a box to the church
 */
export function addPorchDetails(addPart, wallMat, darkMat, block) {
  const r = addPart(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 28), wallMat),
    v = addPart(new THREE.CylinderGeometry(0.44, 0.44, 0.08, 28), darkMat);
  for (const o of [r, v]) {
    o.rotation.x = Math.PI / 2;
    o.position.set(-11, 2.75, 3.72);
  }
  for (const d of [-0.15, 0.15]) {
    block(-11 + d, 2.75, -3.77, 0.03, 0.82, 0.02, paint('#8a8c88'));
    block(-11, 2.75 + d, -3.77, 0.82, 0.03, 0.02, paint('#8a8c88'));
  }
  block(-15, 1.5, -3.72, 0.4, 0.45, 0.06, darkMat);
  const q = new THREE.Shape();
  q.moveTo(-1.1, -1);
  q.lineTo(1.1, -1);
  q.lineTo(1.1, 2.3);
  q.absarc(0, 2.3, 1.1, 0, Math.PI, false);
  const o = addPart(
    new THREE.ExtrudeGeometry(q, { depth: 0.05, bevelEnabled: false }),
    standardMaterial({ color: linearColour('#dcd9ce'), kind: 5, roughness: 0.95 }),
  );
  o.position.set(-3.1, 0, 6.99);
}
