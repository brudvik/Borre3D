/**
 * @file Borreparken and Steinbrygga: builds the park in a fixed order.
 */
import { buildNoticeBoard } from '../crossroads/road-furniture.js';
import { buildLogHouse } from './log-house.js';
import { buildNarrowOpening, buildParkGate } from './park-gate.js';
import { buildParkFlagpoles } from './park-flagpoles.js';
import { buildFieldHut, buildShoreShed } from './park-sheds.js';
import { buildParkWalls } from './park-walls.js';
import { buildToilets } from './park-toilets.js';
import { plantLakeForest, plantParkForest } from './park-forest.js';
import { buildPier } from './pier.js';

/**
 * Borreparken, Steinbrygga and the forest.
 *
 * @param {Object} treeModels - geometries and materials per species
 * @param {Object} simpleTrees - simple tree models
 */
export function buildPark(treeModels, simpleTrees) {
  plantParkForest(treeModels, simpleTrees);
  plantLakeForest(simpleTrees);

  buildParkWalls();
  buildParkGate();
  buildNarrowOpening();
  buildParkFlagpoles();

  buildLogHouse();
  buildToilets();
  buildFieldHut();
  buildShoreShed();
  buildPier();
  buildNoticeBoard();
}
