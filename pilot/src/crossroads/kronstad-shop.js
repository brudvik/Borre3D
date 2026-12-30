/**
 * @file The shop front of Borre Elektriske (BORRE-009): three display windows, the last of them around the corner, two
 * deep doorways with steps, a slab along the front and a globe lamp over each door.
 *
 * The front is measured in Borreminne 2018, p. 173. The room behind is assumed.
 */
import { paint } from '../core/materials.js';
import { oneWayPane } from '../core/open-walls.js';
import { hangLamp, layFloorAndCeiling } from '../indoors/furniture.js';
import { fillShopRoom, fillShopWindows } from './electrical-shop.js';
import { DISPLAYS, KRONSTAD_CONCRETE, KRONSTAD_HALF, KRONSTAD_PLASTER } from './kronstad-parts.js';

/** Lower and upper edge of the glass. */
const GLASS = [0.52, 2.28];

/** The window in the corner: how far it reaches along the road, and along the gable. */
const CORNER_WINDOW = { road: -5.96, gable: -1.85 };

/** The doorways: from and to. The doors stand back in them. */
const DOORWAYS = [
  [-0.73, 0.64],
  [-5.75, -4.4],
];

/** Metres from the front to the doors. */
const DOOR_DEPTH = 0.75;

/** The room behind the windows: its ends, and its rear wall. */
const SHOP_ROOM = { south: -6.77, north: 4.7, rear: 0.7 };

/** Light bulbs in white globes outside. */
const OUTDOOR_GLOBE = paint('#f4efe0', { emissive: '#6b5c3c', roughness: 0.35 });

/**
 * The frame of a display window, its glass, and the thick sill below it.
 *
 * @param {Object} house - from createOpenHouse
 * @param {string} side - `l` for the front, and `g` for the gable
 * @param {number[]} opening - from, to, and where the glass is divided
 * @param {number} at - the outer face of the wall
 */
function frameDisplay({ outer, look }, side, [from, to, ...dividers], at) {
  const [low, high] = GLASS;
  const middle = (from + to) / 2;
  const put = (w, h, d, u, y, out) =>
    side == 'l'
      ? outer.box(w, h, d, look.frame, u, y, at - out)
      : outer.box(d, h, w, look.frame, at - out, y, u);
  for (const u of [from + 0.03, to - 0.03, ...dividers]) put(0.06, high - low, 0.1, u, low, -0.06);
  for (const y of [low, high - 0.06]) put(to - from, 0.06, 0.1, middle, y, -0.06);
  oneWayPane(outer, side, middle, low, [to - from, high - low], at + 0.05, -1, look.glass);
}

/**
 * The walls of the ground floor, with holes for the display windows and the doorways.
 *
 * @param {Object} house - from createOpenHouse
 */
function raiseShopStorey(house) {
  const [low, high] = GLASS;
  const [X, Z] = [KRONSTAD_HALF.long - 0.11, KRONSTAD_HALF.wide - 0.11];
  const hole = ([a, b], y0 = low, y1 = high) => ({
    at: (a + b) / 2,
    width: b - a,
    y0,
    y1,
    kind: 'pane',
  });
  const front = { side: 'l', at: -Z, out: -1 };
  const south = { side: 'g', at: -X, out: -1 };
  house.walls([
    {
      ...front,
      from: CORNER_WINDOW.road + 0.11,
      to: X,
      openings: [
        ...DISPLAYS.map((display) => hole(display)),
        ...DOORWAYS.map((doorway) => hole(doorway, 0, 2.35)),
      ],
    },
    { ...south, from: CORNER_WINDOW.gable + 0.11, to: Z },
    // below and above the window in the corner
    { ...front, from: -X, to: CORNER_WINDOW.road, top: low },
    { ...south, from: -Z, to: CORNER_WINDOW.gable, top: low },
    { ...front, from: -X, to: CORNER_WINDOW.road, bottom: high },
    { ...south, from: -Z, to: CORNER_WINDOW.gable, bottom: high },
    { side: 'l', at: Z, from: -X, to: X, out: 1 },
    { side: 'g', at: X, from: -Z, to: Z, out: 1 },
  ]);
}

/**
 * A doorway: its sides, its floor, the door with glass, and the steps in front.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} doorway - from and to
 */
function buildDoorway({ outer, look }, [from, to]) {
  const front = -KRONSTAD_HALF.wide;
  const [middle, wide, door] = [(from + to) / 2, to - from, front + DOOR_DEPTH];
  const oak = paint(look.door, { kind: 1 });
  for (const X of [from + 0.02, to - 0.02])
    outer.box(0.04, 2.35, DOOR_DEPTH, KRONSTAD_PLASTER, X, 0, front + DOOR_DEPTH / 2);
  outer.box(wide, 0.05, DOOR_DEPTH, KRONSTAD_PLASTER, middle, 2.33, front + DOOR_DEPTH / 2);
  outer.box(wide, 0.05, DOOR_DEPTH + 0.02, KRONSTAD_CONCRETE, middle, -0.015, front + DOOR_DEPTH / 2);
  // a door with a pane, and a narrow window beside it
  const leaf = 0.92;
  const [post, beside] = [from + 0.04 + leaf, wide - leaf - 0.08];
  for (const X of [from + 0.1, post - 0.06]) outer.box(0.12, 2.3, 0.06, oak, X, 0.02, door);
  for (const [y, h] of [
    [0.02, 0.62],
    [2.16, 0.16],
  ])
    outer.box(leaf, h, 0.05, oak, from + 0.04 + leaf / 2, y, door);
  outer.box(0.07, 2.32, 0.08, oak, post + 0.03, 0, door);
  outer.box(beside, 0.6, 0.05, oak, post + beside / 2, 0.02, door);
  outer.box(wide, 0.1, 0.08, oak, middle, 2.24, door);
  oneWayPane(outer, 'l', middle, 0.6, [wide - 0.1, 1.66], door + 0.01, -1, look.glass);
  const brass = paint('#a98f56', { metalness: 0.6, roughness: 0.4 });
  outer.box(0.025, 0.42, 0.03, brass, post - 0.08, 0.85, door - 0.06);
  // two steps of concrete, and a pale slab where one treads first
  outer.box(wide + 0.38, 0.9, 0.42, KRONSTAD_CONCRETE, middle, -0.93, front - 0.2);
  outer.box(wide + 0.46, 0.7, 0.4, KRONSTAD_CONCRETE, middle, -0.9, front - 0.6);
  outer.box(wide + 0.4, 0.6, 0.45, paint('#b9b5aa', { kind: 5 }), middle, -0.955, front - 1.02);
  outer.add(new THREE.SphereGeometry(0.1, 14, 10), OUTDOOR_GLOBE, middle, 2.2, front - 0.02);
  outer.box(0.05, 0.08, 0.05, paint('#3a3835'), middle, 2.27, front - 0.02);
}

/**
 * What runs along the front: the white band under the red storey, the slab below it, sills, vents and the round window.
 *
 * @param {Object} build - builder of the house
 */
function dressKronstadFront(build) {
  const { long, wide } = KRONSTAD_HALF;
  const front = -wide;
  const white = paint('#eeebe0', { kind: 5 });
  build.box(2 * long, 0.66, 0.1, white, 0, 2.35, front - 0.03);
  build.box(2 * long + 0.24, 0.16, 0.44, white, 0, 2.35, front - 0.14);
  // the wall under each display window stands a little out, and carries a sill
  for (const [from, to] of [
    [DISPLAYS[0][0] - 0.2, DISPLAYS[0][1] + 0.15],
    [DISPLAYS[1][0] - 0.12, DISPLAYS[1][1] + 0.18],
    [-long - 0.06, CORNER_WINDOW.road + 0.14],
  ]) {
    build.box(to - from, 0.15, 0.3, white, (from + to) / 2, 0.34, front - 0.06);
    build.box(to - from - 0.1, 0.42, 0.08, KRONSTAD_PLASTER, (from + to) / 2, -0.07, front - 0.04);
  }
  const gable = CORNER_WINDOW.gable + 0.12;
  build.box(0.28, 0.15, gable - front, white, -long - 0.06, 0.34, (gable + front) / 2);
  // openings to the cellar
  const dark = paint('#24211f');
  for (const [X, w] of [
    [6.0, 0.7],
    [3.6, 0.7],
    [1.75, 0.78],
    [-3.45, 0.38],
  ])
    build.box(w, 0.2, 0.05, dark, X, -0.36, front - 0.02);
  const round = new THREE.CylinderGeometry(0.37, 0.37, 0.06, 28).rotateX(Math.PI / 2);
  build.add(round, paint('#2f3a3e', { roughness: 0.1, envMapIntensity: 1 }), 6.04, 1.42, front - 0.02);
  build.add(new THREE.TorusGeometry(0.39, 0.05, 8, 28), white, 6.04, 1.42, front - 0.05);
  for (const turned of [0, Math.PI / 2])
    build.add(new THREE.BoxGeometry(0.74, 0.035, 0.03), white, 6.04, 1.42, front - 0.06, 0, 0, turned);
  // a rail of iron pipe beside the southern steps
  const iron = paint('#6d6f6e', { roughness: 0.5, metalness: 0.4 });
  for (const X of [-5.95, -7.15]) build.box(0.04, 1.2, 0.04, iron, X, -0.7, front - 0.95);
  build.box(1.24, 0.04, 0.04, iron, -6.55, 0.48, front - 0.95);
  build.box(0.04, 0.04, 0.9, iron, -5.95, 0.48, front - 0.5);
}

/**
 * Builds the ground floor with the shop.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildKronstadShop(house) {
  const front = -KRONSTAD_HALF.wide;
  const { south, north, rear } = SHOP_ROOM;
  raiseShopStorey(house);
  dressKronstadFront(house.outer);
  for (const display of DISPLAYS) frameDisplay(house, 'l', display, front);
  frameDisplay(house, 'l', [-KRONSTAD_HALF.long, CORNER_WINDOW.road], front);
  frameDisplay(house, 'g', [front, CORNER_WINDOW.gable], -KRONSTAD_HALF.long);
  for (const doorway of DOORWAYS) buildDoorway(house, doorway);
  layFloorAndCeiling(house, [south, north, front + 0.2, rear], { colour: '#8d7a63' }, { colour: '#efeadb' });
  const wall = house.paint(house.look.paint);
  house.inner.box(north - south, house.look.height, 0.08, wall, (north + south) / 2, 0, rear);
  house.inner.box(0.08, house.look.height, rear - front - 0.2, wall, north, 0, (rear + front) / 2 + 0.1);
  fillShopWindows(house, front + 0.22);
  fillShopRoom(house, SHOP_ROOM);
  for (const X of [-5.2, -2.2, 0.8, 3.4]) hangLamp(house, X, -1.1, { drop: 0.55, radius: 0.15 });
}
