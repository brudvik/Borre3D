/**
 * @file Round stair towers on the backs of the town houses in Horten, with narrow windows and a roof like a cone, and
 * round bays with a balcony on top. They are seen in Widerøe's colour photos of 1960 and 1964.
 */
import { paint } from '../core/materials.js';
import { windowMaterial } from '../core/window-glass.js';

/**
 * Builds a tower that stands half out of the wall.
 *
 * @param {Object} board - from drawingBoard
 * @param {Array} tower - middle along the front, radius, height of the wall, and colour of the roof. Without a colour,
 *   it is a bay with windows all the way round, and a balcony on top
 */
export function raiseStairTower(board, [at, radius, high, colour]) {
  const { house, box, point } = board;
  const { build, wallMat, deep = 0.5 } = house;
  const out = 0.35;
  const [X, , Z] = point(at, 0, out);
  const wall = new THREE.CylinderGeometry(radius, radius, high + deep, 22);
  build.add(wall, wallMat, X, (high - deep) / 2, Z);
  if (!colour) {
    finishBay(board, [X, Z], [radius, high]);
    return;
  }
  const roof = new THREE.ConeGeometry(radius + 0.25, radius * 0.95, 22);
  build.add(roof, paint(colour, { roughness: 0.6 }), X, high + radius * 0.475, Z);
  const front = out + radius;
  for (let low = 0.9; low < high - 1.6; low += 2.7) {
    box(at - 0.5, at + 0.5, low - 0.07, low + 1.6, 0.16, house.trim, front - 0.05);
    box(at - 0.4, at + 0.4, low, low + 1.5, 0.05, windowMaterial(), front + 0.05);
    box(at - 0.03, at + 0.03, low, low + 1.5, 0.05, house.trim, front + 0.08);
  }
}

/**
 * Gives a round bay its floor on top, its parapet and its row of windows.
 *
 * @param {Object} board - from drawingBoard
 * @param {number[]} middle - the middle of the bay, in the house
 * @param {number[]} size - radius and height
 */
function finishBay({ house, turn }, [X, Z], [radius, high]) {
  const { build, trim, wallMat } = house;
  const ring = (wide, tall, mat, y, open = true) =>
    build.add(new THREE.CylinderGeometry(wide, wide, tall, 28, 1, open), mat, X, y, Z);
  ring(radius + 0.12, 0.14, trim, high, false);
  ring(radius, 0.8, wallMat, high + 0.45);
  ring(radius + 0.03, 0.08, trim, high + 0.88);
  for (const step of [-1.05, -0.35, 0.35, 1.05]) {
    const way = turn + step;
    const plate = (wide, tall, thick, mat, out) => {
      const from = radius + out;
      const shape = new THREE.BoxGeometry(wide, tall, thick);
      build.add(shape, mat, X + Math.sin(way) * from, 1.95, Z + Math.cos(way) * from, 0, way);
    };
    plate(1.06, 1.44, 0.14, trim, -0.03);
    plate(0.88, 1.26, 0.05, windowMaterial(), 0.04);
    plate(0.06, 1.26, 0.05, trim, 0.06);
  }
}
