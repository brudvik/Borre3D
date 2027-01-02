/**
 * @file The shore from Tveitan past Falkensten, Selvika and Apenes to Bankløkka: jetties, piers of stone, boats,
 * and the dam at the works.
 *
 * Where they stand is in `shore-places.js` and `apenes-bay-places.js`. The long pier at Sølvkronen
 * has a deck of concrete on a fill of stone, and the jetties are narrow, pale lines with shadows of piles. How high
 * they are is assumed.
 */
import { driveQuayPiles, layQuayDeck } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { walkAlong } from '../core/meshes.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { lineBetween } from '../horten/canal-moorings.js';
import { launchBoats, placeTrestles } from '../landmarks/harbour-boats.js';
import { tipStonePier } from '../landmarks/south-shore.js';
import { STONE } from '../shading/masonry.js';
import { BAY_BEACHED, BAY_BOATS, BAY_JETTIES, BAY_PIERS } from './apenes-bay-places.js';
import {
  BEACHED_BOATS,
  MILL_DAM,
  PLANK_JETTIES,
  SHORE_BOATS,
  SILVER_PIER,
  TIPPED_PIERS,
} from './shore-places.js';

/** Height of the jetties over the sea level of the map, in metres. */
const SHORE_JETTY_TOP = 1.15;

/** Concrete that has stood in salt water. */
const SEA_CONCRETE = paint('#b3aea1', { kind: STONE.concrete });

/**
 * Builds the jetties of planks.
 *
 * @param {Map} parts - geometries by material
 */
function buildPlankJetties(parts) {
  for (const [land, sea, wide] of [...PLANK_JETTIES, ...BAY_JETTIES]) {
    const { x, y, angle, long } = lineBetween([land, sea]);
    const build = createBuilder(x, y, 0, angle, parts);
    const area = [-long / 2, long / 2, -wide / 2, wide / 2];
    layQuayDeck(build, [x, y, angle], area, SHORE_JETTY_TOP);
    driveQuayPiles(build, area, SHORE_JETTY_TOP, 2);
  }
}

/**
 * Casts the outer part of the pier at Sølvkronen, on walls with openings for the sea.
 *
 * @param {Map} parts - geometries by material
 */
function castSilverPier(parts) {
  const { deck, wide, top } = SILVER_PIER;
  walkAlong(
    deck,
    (x, y, long, angle) => {
      const build = createBuilder(x, y, 0, angle, parts);
      build.box(long + 0.02, 0.45, wide, SEA_CONCRETE, 0, top - 0.45, 0);
      for (const side of [-1, 1])
        build.box(long + 0.02, 0.18, 0.3, SEA_CONCRETE, 0, top, side * (wide / 2 - 0.15));
      build.box(1.1, top + 4, wide - 0.5, SEA_CONCRETE, 0, -4.4, 0);
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.1, wide / 2], heights: [top, top], along: 'x' });
    },
    5,
  );
}

/**
 * Casts the dam, a low wall that the water of the pond stands behind.
 *
 * @param {Map} parts - geometries by material
 */
function castMillDam(parts) {
  const { x, y, angle, long } = lineBetween(MILL_DAM);
  const top = Math.max(...MILL_DAM.map((end) => groundHeight(...end))) + 0.1;
  const build = createBuilder(x, y, top, angle, parts);
  build.box(long, 3.4, 1.1, SEA_CONCRETE, 0, -3.4, 0);
  build.box(long, 0.3, 2.6, SEA_CONCRETE, 0, -0.3, 0);
  addFloor({ at: [x, y], angle, half: [long / 2, 1.3], heights: [top, top], along: 'x' });
}

/** Builds the jetties, the piers, the dam and the boats. */
export function buildFalkenstenShore() {
  const parts = new Map();
  buildPlankJetties(parts);
  castSilverPier(parts);
  castMillDam(parts);
  const ashore = [...BEACHED_BOATS, ...BAY_BEACHED];
  placeTrestles(ashore, parts);
  createBuilder(0, 0, 0, 0, parts).finish();
  for (const pier of [...TIPPED_PIERS, ...BAY_PIERS, SILVER_PIER.root]) tipStonePier(pier);
  launchBoats([...SHORE_BOATS, ...BAY_BOATS], ashore);
}
