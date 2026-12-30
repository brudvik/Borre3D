/**
 * @file Round stair towers on the backs of the town houses in Horten, with narrow windows and a roof like a cone.
 * They are seen in Widerøe's colour photos of 1960 and 1964.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';

/**
 * Builds a tower that stands half out of the wall.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} tower - middle along the front, radius, height of the wall, and colour of the roof
 */
export function raiseStairTower({ house, box, point }, [at, radius, high, colour]) {
  const { build, wallMat, deep = 0.5 } = house;
  const out = 0.35;
  const [X, , Z] = point(at, 0, out);
  const wall = new THREE.CylinderGeometry(radius, radius, high + deep, 22);
  build.add(wall, wallMat, X, (high - deep) / 2, Z);
  const roof = new THREE.ConeGeometry(radius + 0.25, radius * 0.95, 22);
  build.add(roof, paint(colour, { roughness: 0.6 }), X, high + radius * 0.475, Z);
  const front = out + radius;
  for (let low = 0.9; low < high - 1.6; low += 2.7) {
    box(at - 0.5, at + 0.5, low - 0.07, low + 1.6, 0.16, house.trim, front - 0.05);
    box(at - 0.4, at + 0.4, low, low + 1.5, 0.05, windowMaterial(), front + 0.05);
    box(at - 0.03, at + 0.03, low, low + 1.5, 0.05, house.trim, front + 0.08);
  }
}
