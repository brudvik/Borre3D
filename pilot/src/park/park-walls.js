/**
 * @file The stone wall along Borreparken, laid in courses of field stones.
 *
 * The line follows the wall that still stands, seen in Kartverket's laser heights. The way it is built follows
 * Dagbladet's photos from the early 1960s and photos from 2021.
 */
import { SCENE } from '../core/helpers.js';
import { layDryWall } from '../outdoors/dry-wall.js';

/**
 * Builds the wall on both sides of the gate and down to the shore.
 */
export function buildParkWalls() {
  for (const line of SCENE.parkWalls) layDryWall(line, { high: 1, thick: 0.74 });
}
