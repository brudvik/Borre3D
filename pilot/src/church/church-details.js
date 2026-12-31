/**
 * @file Stained glass, the bricked-up door and the chimneys of the church.
 */
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { CHURCH_WINDOWS, paneOutline } from './rooms/church-plan.js';
import { paneGeometry } from './rooms/church-glass.js';
import { flatWall } from './rooms/church-shapes.js';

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
 * The trace of the bricked-up door in the south wall.
 *
 * @param {Function} addPart - adds a part to the church
 */
export function addBrickedDoor(addPart) {
  const q = new THREE.Shape();
  q.moveTo(-1.1, -1);
  q.lineTo(1.1, -1);
  q.lineTo(1.1, 2.3);
  q.absarc(0, 2.3, 1.1, 0, Math.PI, false);
  const o = addPart(
    new THREE.ExtrudeGeometry(q, { depth: 0.05, bevelEnabled: false }),
    standardMaterial({ color: linearColour('#dcd9ce'), kind: 5, roughness: 0.95 }),
  );
  o.position.set(-3.45, 0, 6.99);
}

/**
 * The two white chimneys: on the ridge of the nave, and on the sacristy. Placed from Widerøe 128832 (1959).
 *
 * @param {Function} block - adds a box to the church
 */
export function addChurchChimneys(block) {
  const white = paint('#dedbd1', { kind: 5 }),
    dark = paint('#1b1d20');
  for (const [x, low, high, b, size] of [
    [9.2, 13, 14.65, 0.2, 0.85],
    [25.6, 5.3, 7.15, -0.9, 0.75],
  ]) {
    block(x, (low + high) / 2, b, size, high - low, size, white);
    block(x, high + 0.04, b, size + 0.12, 0.09, size + 0.12, white);
    block(x, high + 0.1, b, size - 0.3, 0.04, size - 0.3, dark);
  }
}

/**
 * The rougher plaster low on the west part of the south wall, as in photos from the 1950s.
 *
 * @param {Function} addPart - adds a part to the church
 */
export function addRoughPlaster(addPart) {
  const patch = [
    [-9.45, -1],
    [-0.6, -1],
    [-1.3, 1.2],
    [-3.6, 2.6],
    [-6.2, 4.6],
    [-9.45, 6.1],
  ];
  addPart(
    flatWall('l', 7.02, patch),
    standardMaterial({ color: linearColour('#c9c6bb'), kind: 4, roughness: 1 }),
  );
}
