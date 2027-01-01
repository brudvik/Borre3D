/**
 * @file The store of Horten Bryggeri, the big brick house by the railway from 1905: bottling, pasteurising, mineral
 * water and the beer cellars below. By 1960 the north part had got a light office floor towards the sea.
 */
import { createBuilder } from '../core/builder.js';
import { flatWall, rectangle } from '../church/rooms/church-shapes.js';
import { alongWall } from '../karljohansvern/gothic-walls.js';
import { STORE, STORE_PLACE } from './brewery-plan.js';
import { capGable, copeGable, fireGable, roofSlope, sideWall } from './parapet-house.js';

/** A window of the store with a flat arch and iron bars: its middle along the wall, and its lower edge. */
const ironWindow = (at, low, high = 1.38) => ({
  ...{ at, half: 0.5, low, spring: low + high - 0.16, top: low + high, deep: 0.16 },
  ...{ columns: 2, rows: 3, isPlain: true, steps: 5 },
});

/** An opening that is closed with a hatch of wood. */
const hatchAt = (at, low, high, wide, back) => ({
  ...{ at, half: wide / 2, low, spring: low + high - 0.14, top: low + high, deep: 0.12 },
  ...{ kind: 'niche', back, steps: 5 },
});

/** The windows in the south gable, measured in the photo of 1955: metres from the middle, and lower edge. */
const SOUTH_WINDOWS = [
  [-2.05, 6],
  [2.25, 6.25],
  [-6.19, 3.38],
  [-2.05, 3.43],
  [2.06, 3.7],
  [6.12, 3.85],
  [1.67, 1.2],
];

/** The twin windows of the office floor: metres from the south end of the house. */
const OFFICE_WINDOWS = [24.9, 27.7, 30.3, 32.7, 35.1];

/** The openings below them, and those in the south part: metres from the south end, and what fills them. */
const EAST_OPENINGS = [
  [2.87, 1.3, 1.9, 'hatch'],
  [7.48, 1.6, 1.7, 'whiteHatch'],
  [11.48, 1.3, 1.9, 'hatch'],
  [15.58, 1.5, 1.7, 'whiteHatch'],
  [20.1, 1.7, 1.7, 'hatch'],
  [24.9, 2, 1.65, 'hatch'],
  [27.9, 2, 1.65, 'hatch'],
  [31.1, 2, 1.65, 'hatch'],
  [34.7, 2, 1.65, null],
];

/** The chimneys and the vent on the roof: X, Z, width, height of the foot and of the top, and the material. */
const STORE_CHIMNEYS = [
  [12.25, -4.5, 0.85, 7.6, 11.2, 'brick'],
  [11.65, 4.2, 0.8, 8.9, 12, 'brick'],
  [-9.3, -6.2, 0.34, 6.6, 9.1, 'cap'],
];

/**
 * The office floor: a light wall above the old brick wall, with five twin windows between green boards.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from breweryLooks
 */
function addOfficeFloor(build, looks) {
  const { fireWall, north, half, eaves, office, ridge, south } = STORE;
  const long = north - fireWall;
  const along = alongWall(build, [fireWall, half], [north, half]);
  along.add(flatWall('l', 0.04, rectangle(0, long, eaves - 0.05, office)), looks.office);
  for (const from of OFFICE_WINDOWS) {
    const at = south + from;
    for (const aside of [-0.44, 0.44])
      build.window('l', at + aside, 5.75, 7.05, 0.66, half + 0.05, {
        trim: looks.frame,
        columns: 1,
        sill: false,
      });
    for (const aside of [-0.97, 0.97])
      build.box(0.12, office - eaves, 0.05, looks.trim, at + aside, eaves, half + 0.06);
  }
  build.box(long, 0.16, 0.14, looks.trim, (fireWall + north) / 2, eaves - 0.1, half + 0.08);
  // where the higher roof meets the old fire wall
  build.face(
    looks.office,
    [fireWall + 0.02, eaves, half],
    [fireWall + 0.02, office, half],
    [fireWall + 0.02, ridge, 0],
  );
}

/**
 * The walls with their windows and hatches.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from breweryLooks
 */
function raiseStoreWalls(build, looks) {
  const { south, north, half, eaves, ridge, office } = STORE;
  const wall = { from: south, to: north, high: eaves };
  const bars = { ...looks, frame: looks.iron };
  const east = EAST_OPENINGS.map(([from, low, high, fill]) =>
    fill ? hatchAt(south + from, low, high, 0.9, looks[fill]) : ironWindow(south + from, low, high),
  );
  sideWall(build, 1, { ...wall, at: half }, east, bars);
  const west = [-14.5, 1, 9.5].map((X) => hatchAt(X, 0.95, 2.3, 1.7, looks.hatch));
  const lights = [-9, -5.5, 5.5, 14].map((X) => ironWindow(X, 1.9));
  sideWall(build, -1, { ...wall, at: -half }, [...west, ...lights], bars);
  fireGable(
    build,
    -1,
    { X: south, half, eaves: [eaves, eaves], ridge },
    SOUTH_WINDOWS.map(([Z, low]) => ironWindow(Z, low, low < 2 ? 1.2 : 1.38)),
    bars,
  );
  const northern = [-6, -2, 2, 6].flatMap((Z) => [ironWindow(Z, 1.5), ironWindow(Z, 4.4)]);
  fireGable(build, 1, { X: north, half, eaves: [eaves, office], ridge }, northern, bars);
}

/**
 * The loading ramp of concrete in the lane by the brewhouse, the small shelter on it, and the pipes across the lane.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from breweryLooks
 */
function layRamp(build, looks) {
  const { south, half } = STORE;
  const [long, wide, edge] = [18.3, 2.9, -half];
  build.box(long, 1.9, wide, looks.concrete, south + long / 2, -0.95, edge - wide / 2);
  build.box(long, 0.12, 0.1, looks.iron, south + long / 2, 0.86, edge - wide - 0.03);
  build.box(2.2, 1.35, 1.7, looks.boards, -3.9, 0.95, edge - 1.3);
  build.box(2.5, 0.08, 2, looks.cap, -3.9, 2.3, edge - 1.3, 0.1);
  for (const [X, high] of [
    [-8.6, 3.5],
    [-9.8, 3.1],
    [-11.1, 3.3],
  ])
    build.box(0.13, 0.13, 5.6, looks.iron, X, high, edge - 2.7);
  // the wheel of the hoist by the door
  const wheel = new THREE.TorusGeometry(0.34, 0.05, 6, 16);
  build.add(wheel, looks.iron, -10.6, 2.6, edge - 0.35);
  build.box(0.1, 0.1, 0.9, looks.iron, -10.6, 2.95, edge - 0.4);
  // the hatch down to the cellar by the south gable
  build.box(1.4, 1.1, 1.8, looks.hatch, south - 0.75, -0.3, -6.6, 0, 0, 0.35);
  build.obstruct(south + long / 2, edge - wide / 2, long / 2, wide / 2);
}

/**
 * Builds the store.
 *
 * @param {Object} looks - from breweryLooks
 */
export function buildBreweryStore(looks) {
  const build = createBuilder(...STORE_PLACE);
  const { south, fireWall, north, half, eaves, ridge, office } = STORE;
  raiseStoreWalls(build, looks);
  const roof = { half, eaves, ridge };
  for (const side of [-1, 1])
    roofSlope(build, side, { ...roof, from: south, to: fireWall }, looks.newTiles, looks);
  roofSlope(build, -1, { ...roof, from: fireWall, to: north }, looks.newTiles, looks);
  roofSlope(build, 1, { ...roof, eaves: office, from: fireWall, to: north }, looks.newTiles, looks);
  addOfficeFloor(build, looks);
  const low = [eaves, eaves];
  copeGable(build, { X: south, half, eaves: low, ridge, inward: 1 }, looks);
  copeGable(build, { X: fireWall, half, eaves: low, ridge, inward: -1 }, looks);
  copeGable(build, { X: north, half, eaves: [eaves, office], ridge, inward: -1 }, looks);
  for (const X of [south + 0.18, north - 0.18]) capGable(build, X, ridge, true, looks);
  for (const [X, Z, wide, foot, top, material] of STORE_CHIMNEYS) {
    build.box(wide, top - foot, wide, looks[material], X, foot, Z);
    build.box(wide + 0.14, 0.14, wide + 0.14, looks[material], X, top, Z);
  }
  layRamp(build, looks);
  build.obstruct(0, 0, (north - south) / 2, half);
  build.finish();
}
