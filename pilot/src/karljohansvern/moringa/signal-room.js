/**
 * @file The room on top of kiln B: the teleprinters, the desks and the windows all around. The furniture is assumed.
 */
import { flatWall, rectangle } from '../../church/rooms/church-shapes.js';
import { paint } from '../../core/materials.js';
import { hangClock, hangLamp, placeChair, placeTable, standHere } from '../../indoors/furniture.js';
import { placeCabinet } from '../../indoors/office-furniture.js';

/** From the middle of the room to the middle of a side, half the length of a side, and the height. */
const SIGNAL_OCTAGON = { side: 3.46, half: 1.435, high: 2.6 };

/** A window in a side: half the width, and its heights above the floor. */
const LOOKOUT = { half: 0.72, low: 1, high: 1.95 };

/** The round hole in the floor where the stair comes up. */
const STAIR_HOLE = 1.78;

/**
 * Builds the eight walls, with a window in each except one.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - the materials outside, with the glass `clear`
 * @param {number} floor - height of the floor
 */
function buildOctagon(house, looks, floor) {
  const inside = house.paint('#cfc9b2', { kind: 1, side: 2 });
  const frame = house.paint('#e6e2d6');
  const { side, half, high } = SIGNAL_OCTAGON;
  const hole = rectangle(-LOOKOUT.half, LOOKOUT.half, floor + LOOKOUT.low, floor + LOOKOUT.high);
  for (let i = 0; i < 8; i++) {
    const turn = (i * Math.PI) / 4;
    const holes = i == 2 ? [] : [hole];
    const wall = (from, at, reach, top) => flatWall('l', at, rectangle(-reach, reach, from, top), holes);
    house.outer.add(wall(floor - 0.25, side, half, floor + high), looks.boards, 0, 0, 0, 0, turn);
    house.inner.add(wall(floor, side - 0.12, half - 0.03, floor + high), inside, 0, 0, 0, 0, turn);
    const [X, Z] = [Math.sin(turn), Math.cos(turn)];
    const bar = (build, material, w, h, d, u, y, out) =>
      build.add(new THREE.BoxGeometry(w, h, d).translate(u, 0, out), material, 0, floor + y, 0, 0, turn);
    bar(house.outer, looks.boards, 0.12, high + 0.25, 0.12, half, high / 2 - 0.12, side - 0.02);
    house.block(
      X * (side + 0.15),
      Z * (side + 0.15),
      i % 2 ? 0.55 : 0.3 + Math.abs(Z) * 1.1,
      i % 2 ? 0.55 : 0.3 + Math.abs(X) * 1.1,
      floor,
    );
    if (i == 2) continue;
    const middle = (LOOKOUT.low + LOOKOUT.high) / 2;
    const tall = LOOKOUT.high - LOOKOUT.low;
    house.outer.add(
      new THREE.PlaneGeometry(2 * LOOKOUT.half, tall).translate(0, 0, side - 0.06),
      looks.clear,
      ...[0, floor + middle, 0, 0, turn],
    );
    for (const y of [LOOKOUT.low - 0.05, LOOKOUT.high + 0.05]) {
      bar(house.outer, looks.white, 2 * LOOKOUT.half + 0.2, 0.1, 0.16, 0, y, side - 0.03);
      bar(house.inner, frame, 2 * LOOKOUT.half + 0.2, 0.1, 0.05, 0, y, side - 0.15);
    }
    for (const u of [-1, 1])
      bar(house.outer, looks.white, 0.1, tall + 0.2, 0.16, u * (LOOKOUT.half + 0.05), middle, side - 0.03);
    for (const u of [-0.24, 0.24])
      bar(house.outer, looks.white, u ? 0.045 : 0.03, tall, 0.06, u, middle, side - 0.05);
    bar(house.outer, looks.white, 2 * LOOKOUT.half, 0.035, 0.05, 0, middle, side - 0.05);
  }
}

/**
 * Lays the floor around the hole, the ceiling, and the rail that guards the hole.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} floor - height of the floor
 * @param {number} exit - the direction in which the stair ends, in radians
 */
function layRing(house, floor, exit) {
  const wood = house.paint('#8d6c46', { kind: 1, side: 2 });
  const white = house.paint('#dcd7c6', { kind: 1, side: 2 });
  const rail = house.paint('#4b5d55', { roughness: 0.6 });
  const corner = SIGNAL_OCTAGON.side / Math.cos(Math.PI / 8);
  const ring = new THREE.RingGeometry(STAIR_HOLE, corner - 0.05, 8 * 4, 1, 0, 2 * Math.PI).rotateX(
    -Math.PI / 2,
  );
  house.inner.add(ring, wood, 0, floor, 0);
  const lid = new THREE.CircleGeometry(corner, 8, Math.PI / 8).rotateX(Math.PI / 2);
  house.inner.add(lid, white, 0, floor + SIGNAL_OCTAGON.high - 0.16, 0);
  // the floor to stand on goes around the hole
  const [far, near] = [SIGNAL_OCTAGON.side + 0.1, STAIR_HOLE * 0.8];
  house.floor(-far, far, near, far, floor);
  house.floor(-far, far, -far, -near, floor);
  house.floor(near, far, -near, near, floor);
  house.floor(-far, -near, -near, near, floor);
  const posts = 22;
  for (let i = 0; i < posts; i++) {
    const turn = (i * 2 * Math.PI) / posts;
    const away = Math.abs(((turn - exit + 9 * Math.PI) % (2 * Math.PI)) - Math.PI);
    if (away < 0.5) continue;
    const [X, Z] = [Math.sin(turn) * (STAIR_HOLE + 0.06), Math.cos(turn) * (STAIR_HOLE + 0.06)];
    house.inner.box(0.04, 0.95, 0.04, rail, X, floor, Z, 0, turn);
    for (const y of [0.45, 0.93]) house.inner.box(0.52, 0.045, 0.045, rail, X, floor + y, Z, 0, turn);
    house.block(X, Z, 0.16, 0.16, floor, 1);
  }
}

/**
 * A teleprinter: a grey machine with its keys, and a roll of paper.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn in radians
 * @param {number} floor - height of the floor
 */
function placeTeleprinter(house, [X, Z, turn], floor) {
  const stand = standHere(house, X, Z, turn, floor);
  const grey = house.paint('#6f7671', { roughness: 0.5 });
  const dark = house.paint('#2d3030', { roughness: 0.5 });
  const paper = house.paint('#ebe6d4');
  stand.box(0.56, 0.24, 0.42, grey, 0, 0.75, -0.06);
  stand.box(0.5, 0.06, 0.2, grey, 0, 0.75, 0.24);
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 10; i++)
      stand.box(0.028, 0.02, 0.022, dark, -0.18 + i * 0.04, 0.81, 0.18 + row * 0.038);
  stand.add(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 16).rotateZ(Math.PI / 2), paper, 0, 1.05, -0.14);
  stand.box(0.22, 0.16, 0.006, paper, 0, 0.99, 0.02);
}

/**
 * Builds the room and puts what belongs to it in place.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} looks - the materials outside, with the glass `clear`
 * @param {number} floor - height of the floor
 * @param {number} exit - the direction in which the stair ends, in radians
 */
export function furnishSignalRoom(house, looks, floor, exit) {
  buildOctagon(house, looks, floor);
  layRing(house, floor, exit);
  for (const [X, Z, turn] of [
    [0, 2.95, Math.PI],
    [0, -2.95, 0],
  ]) {
    placeTable(house, X, Z, turn, [1.7, 0.6, 0.74], { colour: '#8a7350', floor });
    placeTeleprinter(house, [X - 0.4, Z, turn], floor);
    placeChair(house, X + (turn ? 0.4 : -0.4), Z + (turn ? -0.62 : 0.62), turn + Math.PI, { floor });
  }
  // the cabinet and the clock stand on the floor that the house has now
  house.look.floor = floor;
  placeCabinet(house, 3.3, 0.5, -Math.PI / 2);
  hangLamp(house, 2.3, 2, { drop: 0.3, ceiling: floor + SIGNAL_OCTAGON.high });
  hangLamp(house, -2.3, -2, { drop: 0.3, ceiling: floor + SIGNAL_OCTAGON.high });
  hangClock(house, SIGNAL_OCTAGON.side - 0.16, -0.55, -Math.PI / 2, 1.9);
  house.look.floor = 0;
  const black = paint('#242627', { roughness: 0.4 });
  house.inner.box(0.2, 0.12, 0.22, black, 0.45, floor + 0.75, 2.95);
}
