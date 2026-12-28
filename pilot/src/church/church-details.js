/**
 * @file Timber framing, stained glass and porch details of the church.
 */
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { CHURCH_WINDOWS, paneOutline } from './rooms/church-plan.js';
import { paneGeometry } from './rooms/church-glass.js';
import { flatWall } from './rooms/church-shapes.js';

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
 * has none. This is how they look from outside.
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
    });
  vm.userData.isGlass = 1;
  CHURCH_WINDOWS.forEach((window, i) => {
    const { X, y, width, outer } = window;
    addPart(flatWall('l', outer + 0.03, paneOutline(window, 0.07), [paneOutline(window)]), wood);
    // sunlight goes through the glass
    addPart(paneGeometry(window, i), vm).castShadow = false;
    block(X, y - 0.1, 0.08 - outer, width + 0.24, 0.08, 0.22, paint('#8d8c86'));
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
