/**
 * @file The cars parked in the village.
 */
import { createBuilder } from '../core/builder.js';
import { SCENE } from '../core/helpers.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { buildCar } from './car-model.js';

/**
 * Parks the cars. The first one in the list was driving when the photo was taken; see traffic.js.
 */
export function parkCars() {
  const shared = new Map();
  for (const [x, y, type, colour, degrees] of SCENE.cars.slice(1)) {
    const angle = (degrees * Math.PI) / 180;
    buildCar(type, colour, null, createBuilder(x, y, groundHeight(x, y), angle, shared));
    obstacles.push([x, y, angle, 2.4, 1.1]);
  }
  createBuilder(0, 0, 0, 0, shared).finish();
}
