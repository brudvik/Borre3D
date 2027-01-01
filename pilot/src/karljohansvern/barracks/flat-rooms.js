/**
 * @file What stands in the flat in barracks C and on its loft. All of it is assumed, and is what a family of the Navy
 * could have had about 1960. Only the sink, the closet, the bed on the loft and its small window are told of.
 */
import { placeKitchenMachine, hangShade, standCooker, standLamp } from '../../crossroads/electrical-goods.js';
import { placeArmchair } from '../../hospital/ward-furniture.js';
import { hangLamp, hangPicture, placeChair, placeTable, standHere } from '../../indoors/furniture.js';
import { hangCurtains, placeSofa, placeToilet } from '../../indoors/office-furniture.js';
import { placeManorBed, placeManorCupboard } from '../../semb/manor-furniture.js';
import { layKnottedCarpet } from '../../semb/manor-pictures.js';
import { seaPicture } from '../magazines/museum-pictures.js';
import { layBar } from '../ships/ship-hull.js';
import { FLAT_HALL, FLAT_LEVELS, FLAT_ROOMS, FLAT_WALLS, LOFT_ROOM } from './flat-plan.js';

/** Directions that a thing can look: the street, the yard, south and north. */
const [TO_STREET, TO_YARD, TO_SOUTH, TO_NORTH] = [0, Math.PI, Math.PI / 2, -Math.PI / 2];

/** The inner face of the back wall, and of the wall between the two rooms. */
const [BACK, KITCHEN_SIDE] = [FLAT_HALL.back - 0.07, FLAT_ROOMS.middle - 0.07];

/** Teak and painted wood. */
const FLAT_TEAK = '#8a5c38';

/**
 * The kitchen: a bench with a sink and cupboards, the cooker, a table for two and the pegs by the door.
 *
 * @param {Object} house - the first floor
 */
function furnishFlatKitchen(house) {
  const front = house.paint('#d5dccb', { roughness: 0.5 });
  const top = house.paint('#8a4b3d', { roughness: 0.4 });
  const steel = house.paint('#b9bdbd', { metalness: 0.6, roughness: 0.3 });
  const bench = standHere(house, KITCHEN_SIDE, -1.2, TO_NORTH);
  const long = 1.9;
  bench.box(long, 0.1, 0.5, house.paint('#3f3d38'), 0, 0, 0.25);
  bench.box(long, 0.76, 0.55, front, 0, 0.1, 0.28);
  bench.box(long + 0.02, 0.04, 0.6, top, 0, 0.86, 0.3);
  for (let i = 0; i < 4; i++) {
    const u = -long / 2 + (i + 0.5) * (long / 4);
    bench.box(long / 4 - 0.03, 0.7, 0.02, front, u, 0.13, 0.56);
    bench.box(0.1, 0.02, 0.03, steel, u, 0.76, 0.58);
  }
  // the sink with its taps
  bench.box(0.8, 0.012, 0.52, steel, -0.45, 0.9, 0.3);
  bench.box(0.36, 0.02, 0.34, house.paint('#70777a', { metalness: 0.5, roughness: 0.4 }), -0.6, 0.9, 0.31);
  for (const u of [-0.68, -0.52]) bench.box(0.03, 0.03, 0.1, steel, u, 1.14, 0.06);
  bench.box(0.02, 0.02, 0.2, steel, -0.6, 1.1, 0.12);
  bench.block(long / 2, 0.3, 0, 0.3);
  const wall = standHere(house, KITCHEN_SIDE, -1, TO_NORTH);
  wall.box(1.5, 0.62, 0.3, front, 0, 1.55, 0.15);
  for (const u of [-0.5, 0, 0.5]) {
    wall.box(0.46, 0.56, 0.02, front, u, 1.58, 0.31);
    wall.box(0.02, 0.09, 0.03, steel, u + 0.17, 1.62, 0.33);
  }
  const shelf = standHere(house, KITCHEN_SIDE - 0.3, -0.75, TO_NORTH, house.look.floor + 0.9);
  placeKitchenMachine(house, shelf);
  const cooker = standHere(house, KITCHEN_SIDE - 0.31, 0.1, TO_NORTH);
  standCooker(house, cooker);
  cooker.block(0.32, 0.32);
  // a kettle on the plate
  const kettle = new THREE.SphereGeometry(0.1, 16, 10, 0, 7, 0, 1.9);
  cooker.add(kettle, steel, 0.12, 0.98, -0.12);
  const west = FLAT_HALL.east + 0.07;
  placeTable(house, west + 0.3, -0.9, TO_SOUTH, [0.95, 0.58, 0.74], { colour: '#c9b98f' });
  const chair = { colour: '#b8ab8a', seat: '#7f9a86' };
  placeChair(house, west + 0.32, -1.72, TO_STREET, chair);
  placeChair(house, west + 0.32, -0.1, TO_YARD, chair);
  const cloth = standHere(house, west + 0.3, -0.9, TO_SOUTH);
  cloth.box(0.6, 0.006, 0.45, house.paint('#b94f42'), 0, 0.752, 0);
  for (const u of [-0.18, 0.16])
    cloth.add(
      new THREE.CylinderGeometry(0.04, 0.03, 0.07, 14),
      house.paint('#eef0ea', { roughness: 0.3 }),
      u,
      0.79,
      0.05,
    );
  hangUniform(house, [west, -2.55]);
}

/**
 * Pegs with a dark blue coat and the white cap of a petty officer.
 *
 * @param {Object} house - the first floor
 * @param {number[]} place - X and Z on the wall
 */
function hangUniform(house, [X, Z]) {
  const rack = standHere(house, X, Z, TO_SOUTH);
  const wood = house.paint(FLAT_TEAK, { roughness: 0.6 });
  rack.box(0.8, 0.1, 0.025, wood, 0, 1.72, 0.02);
  rack.box(0.8, 0.02, 0.24, wood, 0, 1.9, 0.12);
  for (const u of [-0.3, -0.1, 0.1, 0.3]) rack.box(0.02, 0.02, 0.1, wood, u, 1.74, 0.07);
  const wool = house.paint('#1e2531', { roughness: 1 });
  rack.box(0.42, 0.3, 0.13, wool, -0.2, 1.4, 0.1);
  rack.box(0.46, 0.75, 0.15, wool, -0.2, 0.68, 0.1);
  for (const u of [-0.25, 0.25]) rack.box(0.1, 0.56, 0.11, wool, -0.2 + u, 1.08, 0.1);
  const brass = house.paint('#b79a4f', { metalness: 0.6, roughness: 0.35 });
  for (let i = 0; i < 4; i++)
    rack.add(new THREE.SphereGeometry(0.013, 8, 6), brass, -0.15, 0.95 + i * 0.13, 0.185);
  const white = house.paint('#eeeee6', { roughness: 0.7 });
  rack.add(new THREE.CylinderGeometry(0.13, 0.1, 0.05, 20), white, 0.15, 2, 0.12);
  rack.add(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 20), wool, 0.15, 1.95, 0.12);
  rack.box(0.03, 0.03, 0.01, brass, 0.15, 1.96, 0.225);
}

/**
 * The living room: a dining table by the window, a group with a sofa, the stove and the radio.
 *
 * @param {Object} house - the first floor
 */
function furnishFlatLivingRoom(house) {
  const { middle, end } = FLAT_ROOMS;
  layKnottedCarpet(house, [27.3, -0.9], [2.7, 1.9], ['#8f4438', '#3b3a38', '#cdb98a']);
  placeSofa(house, 27.4, BACK - 0.05, TO_YARD, 1.9, '#5f7466');
  placeTable(house, 27.4, -0.75, TO_STREET, [1.15, 0.5, 0.5], { colour: FLAT_TEAK });
  placeArmchair(house, 26.2, -1.55, TO_STREET + 0.35, '#b58a3e');
  placeArmchair(house, 28.35, -1.6, TO_STREET - 0.35, '#b58a3e');
  const paper = standHere(house, 27.4, -0.75, TO_STREET);
  paper.box(0.3, 0.012, 0.42, house.paint('#e3dfd0'), -0.25, 0.505, 0.02);
  paper.add(
    new THREE.CylinderGeometry(0.07, 0.05, 0.05, 16),
    house.paint('#3f6f73', { roughness: 0.3 }),
    0.3,
    0.53,
    0,
  );
  placeTable(house, 26.75, -3.75, TO_STREET, [1.15, 0.75, 0.75], { colour: FLAT_TEAK });
  for (const u of [-0.85, 0.85])
    placeChair(house, 26.75 + u, -3.75, u < 0 ? TO_SOUTH : TO_NORTH, WALNUT_CHAIR);
  placeChair(house, 26.75, -3.05, TO_YARD, WALNUT_CHAIR);
  // a round iron stove by the chimney
  const iron = house.paint('#2c2b2a', { roughness: 0.6, metalness: 0.3 });
  const stove = standHere(house, middle + 0.5, 0.5, TO_YARD);
  stove.box(0.46, 0.05, 0.42, iron, 0, 0.1, 0);
  stove.box(0.4, 0.82, 0.36, iron, 0, 0.14, 0);
  stove.box(0.46, 0.04, 0.42, iron, 0, 0.96, 0);
  for (const y of [0.28, 0.62]) stove.box(0.24, 0.2, 0.03, iron, 0, y, 0.19);
  for (const u of [-0.17, 0.17]) for (const v of [-0.14, 0.14]) stove.box(0.04, 0.12, 0.04, iron, u, 0, v);
  stove.box(0.11, 1.35, 0.11, iron, 0, 0.95, 0);
  layBar(
    house.inner,
    iron,
    ...onStorey(house, [
      [middle + 0.5, 2.25, 0.5],
      [middle + 0.05, 2.25, 0.5],
    ]),
    0.11,
  );
  house.inner.box(
    0.75,
    0.01,
    0.75,
    house.paint('#7b7f80', { metalness: 0.4 }),
    middle + 0.48,
    house.look.floor,
    0.5,
  );
  stove.block(0.3, 0.3);
  // the sideboard with the radio, and a lamp
  const side = standHere(house, end - 0.07, -1.9, TO_NORTH);
  const teak = house.paint(FLAT_TEAK, { roughness: 0.5 });
  side.box(1.4, 0.5, 0.42, teak, 0, 0.22, 0.22);
  for (const u of [-0.6, 0.6]) for (const v of [0.06, 0.38]) side.box(0.035, 0.22, 0.035, teak, u, 0, v);
  for (const u of [-0.35, 0.35]) side.box(0.66, 0.44, 0.015, house.paint('#9a6a42'), u, 0.25, 0.435);
  side.block(0.7, 0.22, 0, 0.22);
  side.box(0.56, 0.32, 0.24, teak, -0.25, 0.72, 0.2);
  side.box(0.5, 0.19, 0.01, house.paint('#c8b98f', { roughness: 1 }), -0.25, 0.81, 0.325);
  side.box(0.5, 0.06, 0.012, house.paint('#2d2a22', { roughness: 0.3 }), -0.25, 0.74, 0.325);
  const knob = new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12).rotateX(Math.PI / 2);
  for (const u of [-0.47, -0.03]) side.add(knob.clone(), house.paint('#e3d9bd'), u, 0.77, 0.335);
  standLamp(house, standHere(house, end - 0.3, -1.45, 0, house.look.floor + 0.72), '#d9c08a', 0.45);
  standLamp(house, standHere(house, 28.75, 0.55, 0), '#d8b982', 1.5);
  const size = { width: 0.9, height: 0.6, y: 1.35, frame: '#a58544' };
  hangPicture(house, 27.4, BACK - 0.01, TO_YARD, seaPicture(2), size);
  hangPicture(house, middle + 0.08, -1.6, TO_SOUTH, seaPicture(3), { ...size, width: 0.6, height: 0.42 });
  hangShade(house, [26.75, house.look.floor + 1.6, -3.75], '#c9a24e', house.look.height);
}

/** The chairs around the table. */
const WALNUT_CHAIR = { colour: FLAT_TEAK, seat: '#a3573f' };

/**
 * Lifts two points from the floor of a storey to heights in the house.
 *
 * @param {Object} house - the storey
 * @param {number[][]} points - X, height above the floor and Z
 */
function onStorey(house, points) {
  return points.map(([X, y, Z]) => [X, house.look.floor + y, Z]);
}

/**
 * The flat on the first floor, with its closet off the stairs.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishFlat(house) {
  furnishFlatKitchen(house);
  furnishFlatLivingRoom(house);
  for (const wall of FLAT_WALLS.upper)
    for (const opening of wall.openings ?? [])
      if (opening.kind == 'window' && wall.thickness)
        hangCurtains(house, wall, opening, opening.at < FLAT_ROOMS.middle ? '#d9d0b0' : '#a8794a');
  hangLamp(house, 20.7, -3.5, { drop: 0.5, radius: 0.13 });
  hangLamp(house, 23.5, -1.6, { drop: 0.5, radius: 0.13 });
  placeToilet(house, 22.74, -5.5, TO_NORTH);
  const white = house.paint('#efede4', { roughness: 0.25 });
  const basin = standHere(house, 21.01, -5.6, TO_SOUTH);
  basin.box(0.46, 0.14, 0.34, white, 0, 0.74, 0.18);
  basin.box(0.02, 0.02, 0.12, house.paint('#b9bdbd', { metalness: 0.6, roughness: 0.3 }), 0, 0.98, 0.07);
  basin.block(0.25, 0.2, 0, 0.18);
}

/**
 * The bedroom far in on the loft, and what the families kept outside it.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishLoft(house) {
  const { west, east, low, slope, back, ceiling } = LOFT_ROOM;
  const { loft } = FLAT_LEVELS;
  const paper = house.paint('#c9d2cf', { side: 2 });
  const white = house.paint('#dedacb', { side: 2 });
  const [foot, top] = [loft + 1.45, loft + ceiling];
  // the ceiling, flat and then down along the roof, and the walls beside the slope
  house.inner.box(east - west, 0.05, back - slope, white, (west + east) / 2, top, (back + slope) / 2);
  house.inner.face(white, [west, foot, low], [east, foot, low], [east, top, slope], [west, top, slope]);
  for (const X of [west, east]) {
    house.inner.face(paper, [X, loft, low], [X, loft, slope], [X, top, slope], [X, foot, low]);
    house.block(X, (low + slope) / 2, 0.3, (slope - low) / 2, loft);
  }
  // the small window in the roof
  const X = 26.5;
  const at = (t, out) => [foot + (top - foot) * t - out, low + (slope - low) * t];
  const tilt = -Math.atan2(top - foot, slope - low);
  const sky = house.paint('#e4eef2', { roughness: 0.2, side: 2 });
  const [y, Z] = at(0.55, 0.03);
  const frame = new THREE.BoxGeometry(0.62, 0.05, 0.72).applyMatrix4(new THREE.Matrix4().makeRotationX(tilt));
  const pane = new THREE.BoxGeometry(0.5, 0.06, 0.6).applyMatrix4(new THREE.Matrix4().makeRotationX(tilt));
  house.inner.add(frame, white, X, y, Z);
  house.inner.add(pane, sky, X, y - 0.012, Z);
  placeManorBed(house, 27, back - 0.1, TO_YARD, { wide: 1.45, cover: '#8d9fae' });
  placeManorBed(house, east - 0.1, low + 0.42, TO_NORTH, { wide: 0.7, cover: '#c9a3a0', isPainted: true });
  placeManorCupboard(house, east - 0.08, -1.05, TO_NORTH, { wide: 1.1, high: 1.85, colour: FLAT_TEAK });
  hangShade(house, [26.2, loft + 1.95, -0.9], '#d8c79a', top);
  storeOnLoft(house);
}

/**
 * Trunks, boxes and clothes lines on the open loft.
 *
 * @param {Object} house - from createOpenHouse
 */
function storeOnLoft(house) {
  const rope = house.paint('#c9c0a4');
  const { loft } = FLAT_LEVELS;
  for (const Z of [2.6, 3.3, 4]) layBar(house.inner, rope, [17, loft + 1.75, Z], [26, loft + 1.75, Z], 0.008);
  for (const [X, Z, long, wide, high, colour] of [
    [17.1, -1.6, 1, 0.55, 0.5, '#4d5a48'],
    [17.1, -0.7, 0.8, 0.5, 0.42, '#7b5a3c'],
    [17, 0.3, 0.6, 0.6, 0.55, '#8f7a58'],
    [29.6, 0.2, 1.1, 0.6, 0.5, '#2f3b4a'],
    [29.7, 1.3, 0.7, 0.5, 0.35, '#8a6a46'],
  ]) {
    const trunk = standHere(house, X, Z, TO_SOUTH);
    const body = house.paint(colour, { roughness: 0.8 });
    const iron = house.paint('#3a3733', { roughness: 0.6 });
    trunk.box(long, high, wide, body, 0, 0.02, 0);
    trunk.box(long + 0.02, 0.03, wide + 0.02, iron, 0, high * 0.72, 0);
    for (const u of [-0.3, 0.3]) trunk.box(0.04, high + 0.01, wide + 0.02, iron, u * long, 0.02, 0);
    trunk.block(long / 2, wide / 2);
  }
  const bulb = new THREE.SphereGeometry(0.045, 12, 8);
  for (const [X, Z] of [
    [23.8, 2.3],
    [18, 2.3],
  ]) {
    house.inner.add(bulb.clone(), house.paint('#f3e6bd'), X, loft + 2.25, Z);
    house.inner.box(0.01, 1.6, 0.01, house.paint('#2b2926'), X, loft + 2.28, Z);
  }
}
