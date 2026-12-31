/**
 * @file Stained glass, the bricked-up door and the chimneys of the church.
 */
import { linearColour, paint, standardMaterial } from '../core/materials.js';
import { CHURCH_WINDOWS, paneOutline } from './rooms/church-plan.js';
import { paneGeometry } from './rooms/church-glass.js';
import { flatWall, tube } from './rooms/church-shapes.js';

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
 * The trace of the bricked-up door in the south wall. In 1952 and 1964 only a thin line of its arch showed through the
 * whitewash: from the top and down the east side, and hardly at all in the west.
 *
 * @param {Function} addPart - adds a part to the church
 * @param {THREE.Material} plaster - of the walls
 */
export function addBrickedDoor(addPart, plaster) {
  const points = [];
  for (let turn = -0.15; turn < 2.3; turn += 0.15)
    points.push([-3.45 + Math.cos(turn) * 1.1, 2.3 + Math.sin(turn) * 1.1, 6.995]);
  addPart(
    tube(points, (share) => 0.032 * Math.sin(Math.PI * share) ** 0.5 + 0.002, 6, 36),
    plaster,
  );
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
