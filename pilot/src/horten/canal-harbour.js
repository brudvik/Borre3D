/**
 * @file The boat harbour where the canal meets the sea in Horten, HORTEN-344: long jetties on piles, stakes and lines,
 * low walls along the shore, and all the boats.
 *
 * Every jetty is measured in the aerial photo of 18 May 1964. How they were built is from photos by Mittet, 2069 and
 * 2083, Normann P-2-C-3 of 1958, and Widerøe 138805 of April 1961 (National Library of Norway, public domain).
 */
import { ISLAND_PLANKS, driveQuayPiles, layQuayDeck, tipStones } from '../bastoy/quay-decks.js';
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addMesh, mergeGeometries } from '../core/meshes.js';
import { state } from '../core/state.js';
import { addFloor } from '../core/storeys.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { launchBoats, placeTrestles } from '../landmarks/harbour-boats.js';
import { DRIFTWOOD, TARRED, TARRED_POST } from '../landmarks/harbour-quay.js';
import { STONE } from '../shading/masonry.js';
import { JETTIES, JETTY_TOP, STAKE_TOPS, lineBetween, tieBetween } from './canal-moorings.js';
import { CANAL_AFLOAT, CANAL_ASHORE } from './canal-berths.js';

/** The platform with the little fuel house at the end of the cross jetty. */
const FUEL_STAGE = { at: [2374, 3710.8, -1.05], half: [4.6, 3.2] };

/** Walls of concrete along the shore, and their thickness and top. */
const SHORE_WALLS = [
  {
    line: [
      [2318.4, 3771.6],
      [2332, 3735],
      [2346.8, 3695.6],
    ],
    thick: 1.7,
    top: 1.62,
  },
  {
    line: [
      [2338.4, 3820],
      [2344, 3813.6],
      [2351, 3810.8],
      [2362, 3807.8],
      [2372.6, 3801.4],
      [2421.4, 3762.8],
      [2463.6, 3731.4],
    ],
    ...{ thick: 0.6, top: 1.55 },
  },
];

/** Concrete, iron, the pale walls of the fuel house, and stakes. */
const [SHORE_CONCRETE, MOORING_IRON, FUEL_WALL, FUEL_ROOF] = [
  paint('#aaa598', { kind: STONE.concrete }),
  paint('#3a3a38', { metalness: 0.3, roughness: 0.6 }),
  paint('#cfcabb', { kind: 1 }),
  paint('#77736a', { kind: 3 }),
];

/** The boats, which are not drawn when they are far away. */
const berthed = [];

/** Nobody sees the boats from farther away than this, in metres. */
const BERTH_SIGHT = 900;

/**
 * A jetty of planks on piles, with irons for the ropes, and stakes in the water on both sides.
 *
 * @param {Object} jetty - from JETTIES
 */
function buildJetty({ ends, wide, stakes }) {
  const { x, y, angle, long } = lineBetween(ends);
  const build = createBuilder(x, y, 0, angle);
  const area = [-long / 2, long / 2, -wide / 2, wide / 2];
  layQuayDeck(build, [x, y, angle], area, JETTY_TOP);
  driveQuayPiles(build, area, JETTY_TOP, 2);
  for (const side of [-1, 1]) {
    const Z = (side * wide) / 2;
    if (!stakes) continue;
    // boards that keep the boats off the piles, and irons for the ropes
    for (let X = -long / 2 + 0.6; X < long / 2; X += 1.3)
      build.box(
        0.16,
        1.5,
        0.05,
        X % 2.6 > 1.3 ? TARRED : DRIFTWOOD,
        X,
        JETTY_TOP - 1.35,
        Z + side * 0.1,
        side * 0.08,
      );
    for (let X = -long / 2 + 1.5; X < long / 2; X += 3.1) {
      build.add(
        new THREE.CylinderGeometry(0.035, 0.045, 0.34, 8),
        MOORING_IRON,
        X,
        JETTY_TOP + 0.17,
        Z - side * 0.16,
      );
      build.add(new THREE.SphereGeometry(0.06, 8, 6), MOORING_IRON, X, JETTY_TOP + 0.35, Z - side * 0.16);
    }
    const out = side * stakes[side < 0 ? 0 : 1];
    for (let i = 0; i * 7.4 < long - 4; i++) {
      const [X, away] = [-long / 2 + 3 + i * 7.4 + Math.sin(i * 5.3) * 0.7, out + Math.sin(i * 3.7) * 0.5];
      const top = SEA_LEVEL + 1.35 + 0.4 * Math.sin(i * 2.9) ** 2;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const stake = new THREE.CylinderGeometry(0.12, 0.15, top + 3, 9);
      build.add(
        stake,
        TARRED_POST,
        X,
        (top - 3) / 2,
        away,
        Math.sin(i * 7) * 0.03,
        0,
        Math.sin(i * 11) * 0.03,
      );
      STAKE_TOPS.push([x + cos * X + sin * away, y + sin * X - cos * away, top - 0.35]);
    }
  }
  build.finish();
}

/**
 * The platform with the fuel house.
 */
function buildFuelStage() {
  const { at, half } = FUEL_STAGE;
  const build = createBuilder(at[0], at[1], 0, at[2]);
  const area = [-half[0], half[0], -half[1], half[1]];
  layQuayDeck(build, at, area, JETTY_TOP);
  driveQuayPiles(build, area, JETTY_TOP, 3);
  build.box(3, 2.35, 2.6, FUEL_WALL, -2.6, JETTY_TOP, 0.6);
  build.box(3.6, 0.12, 3.2, FUEL_ROOF, -2.6, JETTY_TOP + 2.35, 0.6, 0.05);
  build.window('g', 0.6, JETTY_TOP + 1, JETTY_TOP + 1.9, 1.1, -1.1);
  build.window('l', -2.6, JETTY_TOP + 1, JETTY_TOP + 1.9, 1, 1.9);
  // the pump
  build.box(0.42, 1.45, 0.36, paint('#b0342b'), 0.6, JETTY_TOP, 1.9);
  build.box(0.36, 0.3, 0.38, FUEL_WALL, 0.6, JETTY_TOP + 1.05, 1.9);
  build.obstruct(-2.6, 0.6, 1.6, 1.4, JETTY_TOP - 0.5, JETTY_TOP + 2);
  build.finish();
}

/**
 * The walls along the shore, where one can walk close to the boats.
 */
function buildShoreWalls() {
  for (const { line, thick, top } of SHORE_WALLS)
    for (let i = 1; i < line.length; i++) {
      const { x, y, angle, long } = lineBetween([line[i - 1], line[i]]);
      const build = createBuilder(x, y, 0, angle);
      build.box(long + thick * 0.4, top + 2, thick, SHORE_CONCRETE, 0, -2, 0);
      build.finish();
      addFloor({ at: [x, y], angle, half: [long / 2 + 0.2, thick / 2], heights: [top, top], along: 'x' });
    }
}

/**
 * Builds the harbour and moors the boats.
 */
export function buildCanalHarbour() {
  JETTIES.forEach(buildJetty);
  buildFuelStage();
  buildShoreWalls();
  // below the road in the south the shore is tipped stone
  tipStones(
    [
      [2348, 3692],
      [2356, 3668],
      [2368, 3634],
      [2380, 3602],
      [2388, 3589],
    ],
    2.6,
    1.3,
    1.1,
  );
  const trestles = new Map();
  berthed.push(launchBoats(CANAL_AFLOAT, CANAL_ASHORE, tieBetween));
  placeTrestles(CANAL_ASHORE, trestles);
  for (const [wood, pieces] of trestles) berthed.push(addMesh(mergeGeometries(pieces), wood));
  const build = createBuilder(2334, 3726, 0, 0);
  // spare planks on the quay, beside the row of boats
  for (let i = 0; i < 7; i++)
    build.box(4.2, 0.05, 0.2, ISLAND_PLANKS[i % 4], -8, 1.6 + i * 0.05, (i % 3) * 0.22, 0, 1.2);
  build.finish();
}

/**
 * Hides the boats when the visitor is far away.
 */
export function updateCanalHarbour() {
  const isNear = Math.hypot(state.x - 2370, state.y - 3700) < BERTH_SIGHT;
  for (const mesh of berthed) mesh.visible = isNear;
}
