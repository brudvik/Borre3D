/**
 * @file The brewhouse of Horten Bryggeri: the brick house that was built again after the fire of 1904, its chimney,
 * the boiler house and the tower for cooling in front of it. In the upper floor of the tall part lay malt and hops.
 */
import { createBuilder } from '../core/builder.js';
import { BREWERY_CHIMNEY, BREWHOUSE, BREWHOUSE_PLACE, LEAN_PARTS } from './brewery-plan.js';
import { BELOW_FLOOR, capGable, copeGable, fireGable, roofSlope, sideWall } from './parapet-house.js';

/** A window with a flat arch and small panes of iron. */
const archedWindow = (at, low, wide, high, rows = 3) => ({
  ...{ at, half: wide / 2, low, spring: low + high - 0.2, top: low + high, deep: 0.16 },
  ...{ columns: 3, rows, isPlain: true, steps: 6 },
});

/** An opening with a wall of boards or slats in it. */
const boarded = (at, low, wide, high, back, rise = 0.16) => ({
  ...{ at, half: wide / 2, low, spring: low + high - rise, top: low + high, deep: 0.14 },
  ...{ kind: 'niche', back, steps: 6 },
});

/**
 * The walls and roofs of the tall west part and the lower east part.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from breweryLooks, with iron window frames
 */
function raiseBrewhouse(build, looks) {
  const { tall, low } = BREWHOUSE;
  const southOf = {
    tall: [boarded(1.36, 8.3, 0.95, 1, looks.hatch), boarded(1.5, 2.8, 1.1, 2.1, looks.hatch)],
    low: [archedWindow(13.5, 5.65, 1.5, 1.4, 2), boarded(22.15, 4.2, 1.95, 2.7, looks.slats, 0.35)],
  };
  const northOf = {
    tall: [8.9, 9.6].map((X) => boarded(X, 6.9, 0.5, 1.2, looks.hatch)),
    low: [13, 17, 21].flatMap((X) => [archedWindow(X, 1.3, 1.4, 2), archedWindow(X, 5, 1.4, 1.9)]),
  };
  for (const [name, part] of Object.entries(BREWHOUSE)) {
    const { from, to, half, eaves, ridge } = part;
    for (const [side, openings] of [
      [1, southOf],
      [-1, northOf],
    ]) {
      sideWall(build, side, { from, to, at: side * half, high: eaves }, openings[name], looks);
      roofSlope(build, side, { from, to, half, eaves, ridge }, looks.oldTiles, looks);
    }
  }
  const west = [-3.2, 0, 3.2].flatMap((Z) => [
    archedWindow(Z, 1.5, 1.2, 1.7),
    archedWindow(Z, 5.4, 1.2, 1.7),
    boarded(Z, 8.6, 0.9, 1.3, looks.hatch),
  ]);
  const ends = ({ half, eaves, ridge }) => ({ half, eaves: [eaves, eaves], ridge });
  fireGable(build, -1, { ...ends(tall), X: tall.from }, west, looks);
  fireGable(build, 1, { ...ends(tall), X: tall.to, low: 5 }, [], looks);
  fireGable(build, 1, { ...ends(low), X: low.to }, [boarded(0.6, 9.4, 0.7, 0.9, looks.hatch)], looks);
  copeGable(build, { ...ends(tall), X: tall.from, inward: 1 }, looks);
  copeGable(build, { ...ends(tall), X: tall.to, inward: -1 }, looks);
  copeGable(build, { ...ends(low), X: low.to, inward: -1 }, looks);
  for (const X of [tall.from + 0.18, tall.to - 0.18]) capGable(build, X, tall.ridge, false, looks);
  capGable(build, low.to - 0.18, low.ridge, false, looks);
}

/**
 * A part under a roof that falls away from the brewhouse.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} part - from LEAN_PARTS
 * @param {Object[]} openings - in its front, with `at` along X
 * @param {THREE.Material} cover - of its roof
 * @param {Object} looks - from breweryLooks
 */
function raiseLeanPart(build, { from, to, back, front, high, low }, openings, cover, looks) {
  sideWall(build, 1, { from, to, at: front, high: low }, openings, looks);
  const [rise, deep] = [high - low, front - back];
  for (const [X, turn] of [
    [from, 1],
    [to, -1],
  ]) {
    const corners = [
      [X, BELOW_FLOOR, back],
      [X, BELOW_FLOOR, front],
      [X, low + 0.3, front],
      [X, high + 0.3, back],
    ];
    build.face(looks.brick, ...(turn > 0 ? corners : corners.reverse()));
    const long = Math.hypot(rise, deep);
    const tilt = Math.atan2(rise, deep);
    const middle = [X + turn * 0.14, (high + low) / 2, (front + back) / 2];
    build.box(0.28, 0.4, long, looks.brick, middle[0], middle[1] - 0.1, middle[2], tilt);
    build.box(0.4, 0.09, long + 0.1, looks.coping, middle[0], middle[1] + 0.3, middle[2], tilt);
  }
  build.face(
    cover,
    [from, low - 0.05, front + 0.25],
    [to, low - 0.05, front + 0.25],
    [to, high, back],
    [from, high, back],
  );
  build.box(to - from, 0.12, 0.14, looks.gutter, (from + to) / 2, low - 0.16, front + 0.28);
}

/**
 * The chimney: a square foot on the wall of the brewhouse, and a round shaft that gets narrower, with a dark head.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from breweryLooks
 */
function raiseBreweryChimney(build, looks) {
  const { X, Z, foot, shoulder, top } = BREWERY_CHIMNEY;
  build.box(foot, shoulder + 1, foot, looks.brick, X, -1, Z);
  build.box(foot + 0.16, 0.22, foot + 0.16, looks.edge, X, shoulder - 0.2, Z);
  const shaft = top - shoulder - 0.9;
  build.add(new THREE.CylinderGeometry(0.72, 0.92, shaft, 14), looks.brick, X, shoulder + shaft / 2, Z);
  build.add(new THREE.CylinderGeometry(0.84, 0.74, 0.35, 14), looks.soot, X, top - 0.72, Z);
  build.add(new THREE.CylinderGeometry(0.8, 0.84, 0.55, 14), looks.soot, X, top - 0.27, Z);
}

/**
 * A ladder of wood or iron against a wall that faces south.
 *
 * @param {Object} build - builder from createBuilder
 * @param {{X: number, foot: number, top: number, out: number, lean: number}} ladder - where it stands, its heights,
 *   how far its foot is from the wall, and how far its top is to the west
 * @param {THREE.Material} material - of the ladder
 */
function leanLadder(build, { X, Z, foot, top, out, lean }, material) {
  const long = Math.hypot(top - foot, out);
  const [tilt, aside] = [-Math.atan2(out, top - foot), Math.atan2(lean, top - foot)];
  const middle = (foot + top) / 2;
  for (const s of [-0.24, 0.24])
    build.box(0.07, long, 0.07, material, X + s - lean / 2, middle - long / 2, Z + out / 2, tilt, 0, aside);
  for (let y = foot + 0.3; y < top; y += 0.32) {
    const share = (y - foot) / (top - foot);
    build.box(0.5, 0.04, 0.05, material, X - lean * share, y, Z + out * (1 - share));
  }
}

/**
 * The platform in the corner by the tower, with its screen of slats, where crates were lifted up and down.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from breweryLooks
 */
function addPlatform(build, looks) {
  const { tall } = BREWHOUSE;
  const { tower } = LEAN_PARTS;
  const [west, south, floor] = [-0.9, 11.6, 2.7];
  const [wide, deep] = [tower.from - west, south - tall.half];
  const [X, Z] = [(west + tower.from) / 2, (south + tall.half) / 2];
  build.box(wide, 0.16, deep, looks.boards, X, floor - 0.16, Z);
  for (const [x, z] of [
    [west + 0.1, south - 0.1],
    [tower.from - 0.1, south - 0.1],
    [west + 0.1, Z],
  ])
    build.box(0.16, floor + 1.6, 0.16, looks.boards, x, -1.6, z);
  // the white wall under the back half, and the screen along the front
  build.box(wide, floor + 1.4, 0.2, looks.plaster, X, -1.56, Z - 0.6);
  for (let i = 0; i < 9; i++)
    build.box(wide, 0.13, 0.04, looks.slats, X, floor + 0.15 + i * 0.2, south - 0.02);
  for (const x of [west + 0.1, X, tower.from - 0.1])
    build.box(0.1, 1.95, 0.1, looks.boards, x, floor, south - 0.1);
  for (const y of [0.45, 0.95]) build.box(0.06, 0.08, deep, looks.boards, west + 0.06, floor + y, Z);
}

/**
 * Builds the brewhouse with its chimney and the lower parts in front.
 *
 * @param {Object} looks - from breweryLooks
 */
export function buildBrewhouse(looks) {
  const build = createBuilder(...BREWHOUSE_PLACE);
  const bars = { ...looks, frame: looks.iron };
  raiseBrewhouse(build, bars);
  const { tower, boilers } = LEAN_PARTS;
  const cooling = [
    boarded(4.04, 5.55, 0.5, 0.6, looks.hatch, 0.08),
    archedWindow(4.54, 0.95, 1, 0.9, 2),
    archedWindow(7.24, 0.7, 1, 1.1, 2),
  ];
  raiseLeanPart(build, tower, cooling, looks.oldTiles, bars);
  const furnace = [
    boarded(9.9, -0.2, 0.6, 0.9, looks.hatch, 0.06),
    archedWindow(12.7, 1.2, 0.95, 1.2),
    boarded(14.9, -0.35, 0.95, 2.4, looks.hatch, 0.08),
    boarded(18.4, -0.35, 1.5, 2.5, looks.hatch, 0.1),
    archedWindow(20.4, 1.2, 0.95, 1.2),
  ];
  raiseLeanPart(build, boilers, furnace, looks.felt, bars);
  raiseBreweryChimney(build, bars);
  // the iron pipe from the boiler house, and the ladders up to the roofs
  build.add(new THREE.CylinderGeometry(0.13, 0.13, 3.6, 10), looks.iron, 19.5, 6, 7.6);
  build.add(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 10), looks.iron, 19.5, 7.85, 7.6);
  leanLadder(build, { X: 24.9, Z: 6.4, foot: 0, top: 9.3, out: 1.9, lean: 0.9 }, looks.boards);
  leanLadder(build, { X: 9.6, Z: 6.3, foot: 5, top: 8.6, out: 0.5, lean: 0.3 }, looks.boards);
  addPlatform(build, looks);
  const { tall, low } = BREWHOUSE;
  build.obstruct(low.to / 2, 0, low.to / 2, tall.half);
  for (const { from, to, back, front } of [tower, boilers])
    build.obstruct((from + to) / 2, (back + front) / 2, (to - from) / 2, (front - back) / 2);
  build.finish();
}
