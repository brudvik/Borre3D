/**
 * @file Borreparken and Steinbrygga: builds the park in a fixed order.
 */
import { buildNoticeBoard } from '../crossroads/road-furniture.js';
import { buildLogHouse } from './log-house.js';
import { addCottage } from './park-buildings.js';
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

  addCottage('sb_hytte1', '#e6e2d4', '#7d5145', 3.6);
  addCottage('sb_hytte2', '#ece9df', '#6b6a66', 2.6);
  addCottage('sb_hytte3', '#8c4437', '#5f5c59', 2.3);
  addCottage('sb_hytte4', '#d9cfae', '#6b6a66', 2.1);
  addCottage('sb_gaard', '#eceae2', '#7d5145', 4.3);
  buildPier();
  buildNoticeBoard();
}
