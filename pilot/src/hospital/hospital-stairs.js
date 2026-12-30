/**
 * @file The slabs, the stairs and the lift of Horten sykehus. That the stairs were in the middle, where the
 * three wings meet, is worked out from the house on the roof above them.
 */
import { indoorPaint } from '../core/indoor-light.js';
import {
  HOSPITAL_FLOORS,
  MAIN_BLOCK,
  NORTH_WING,
  WARD_CORRIDOR,
  ROOM_HEIGHT,
  SICK_TERRACE,
  STAIRWELL,
  WEST_WING,
} from './hospital-plan.js';

/** Steps in one flight. */
const FLIGHT_STEPS = 9;

/** The door of the lift, to the right of the stairs. */
const LIFT_DOOR = { at: 4.1, width: 1.3 };

/**
 * The areas of one floor: X0, X1, Z0 and Z1.
 *
 * @param {number} number - the floor
 * @param {boolean} hasHole - leave out the stairs?
 */
function slabs(number, hasHole) {
  const inset = 0.2;
  const main = MAIN_BLOCK;
  const [x1, z0] = [main.x1 - inset, main.z0 + inset];
  const areas = [
    [0, x1, STAIRWELL.z1 + 0.1, -inset],
    [STAIRWELL.x1, x1, z0, STAIRWELL.z1 + 0.1],
    [0, STAIRWELL.x1, z0, STAIRWELL.z0],
  ];
  if (!hasHole) areas.push([0, STAIRWELL.x1, STAIRWELL.z0, STAIRWELL.z1 + 0.1]);
  if (number == 4) return areas;
  const west = WEST_WING;
  const isWard = number > 1;
  areas.push([west.x0 + inset, 0, west.z0 + inset, isWard ? SICK_TERRACE.z0 : -inset]);
  if (isWard) areas.push([SICK_TERRACE.x1, 0, SICK_TERRACE.z0, -inset]);
  if (number) {
    const north = NORTH_WING;
    areas.push([north.x0 + inset, north.x1 - inset, north.z0 + inset, z0]);
    areas.push([north.x0 + inset, 0, z0, west.z0 + inset]);
  }
  return areas;
}

/**
 * Floors to stand on, with linoleum, and the ceilings.
 *
 * @param {Object[]} storeys - the open houses
 */
export function layHospitalFloors(storeys) {
  storeys.forEach((house, number) => {
    const floor = HOSPITAL_FLOORS[number];
    const linoleum = indoorPaint(house.name, number ? '#8d7f66' : '#8f8c84', { roughness: 0.5 });
    const white = indoorPaint(house.name, '#eeece3');
    for (const [X0, X1, Z0, Z1] of slabs(number, number > 0)) {
      house.inner.box(X1 - X0, 0.2, Z1 - Z0, linoleum, (X0 + X1) / 2, floor - 0.2, (Z0 + Z1) / 2);
      house.floor(X0, X1, Z0, Z1, floor);
    }
    for (const [X0, X1, Z0, Z1] of slabs(number, number < 4))
      house.inner.box(X1 - X0, 0.04, Z1 - Z0, white, (X0 + X1) / 2, floor + ROOM_HEIGHT, (Z0 + Z1) / 2);
  });
}

/**
 * One flight of stairs, with its railing towards the other flight.
 *
 * @param {Object} house - the floor it starts on
 * @param {number[]} sides - X of the wall and of the well
 * @param {number[]} run - Z where it starts and ends
 * @param {number[]} rise - height where it starts and ends
 */
function buildHospitalFlight(house, [wall, well], [from, to], [low, high]) {
  const terrazzo = indoorPaint(house.name, '#a7a297', { roughness: 0.45 });
  const steel = indoorPaint(house.name, '#e6e3d8', { metalness: 0.2 });
  const [step, up] = [(to - from) / FLIGHT_STEPS, (high - low) / FLIGHT_STEPS];
  const [middle, width] = [(wall + well) / 2, Math.abs(well - wall)];
  for (let i = 0; i < FLIGHT_STEPS; i++) {
    const [top, Z] = [low + (i + 1) * up, from + (i + 0.5) * step];
    house.inner.box(width, 0.3, Math.abs(step) + 0.02, terrazzo, middle, top - 0.3, Z);
    for (const q of [-0.25, 0.25]) house.inner.box(0.018, 0.88, 0.018, steel, well, top, Z + q * step);
  }
  const length = Math.hypot(to - from, high - low);
  const slope = -Math.atan2(high - low, to - from);
  const rail = indoorPaint(house.name, '#7b4e31', { roughness: 0.4 });
  house.inner.box(0.055, 0.045, length + 0.1, rail, well, (low + high) / 2 + 0.98, (from + to) / 2, slope);
  const ends = from < to ? [from, to, low, high] : [to, from, high, low];
  house.floor(Math.min(wall, well) - 0.1, Math.max(wall, well) + 0.05, ...ends, 'z');
}

/**
 * The stairs through all floors, with the landings.
 *
 * @param {Object[]} storeys - the open houses
 */
export function buildHospitalStairs(storeys) {
  const { x0, x1, middle, z1, turn, z0 } = STAIRWELL;
  storeys.slice(0, 4).forEach((house, number) => {
    const [low, high] = [HOSPITAL_FLOORS[number], HOSPITAL_FLOORS[number + 1]];
    const half = (low + high) / 2;
    buildHospitalFlight(house, [x1, middle + 0.08], [z1, turn], [low, half]);
    buildHospitalFlight(house, [x0, middle - 0.08], [turn, z1], [half, high]);
    const terrazzo = indoorPaint(house.name, '#a7a297', { roughness: 0.45 });
    house.inner.box(
      x1 - x0 + 0.1,
      0.2,
      turn - z0 + 0.1,
      terrazzo,
      (x0 + x1) / 2,
      half - 0.2,
      (turn + z0) / 2,
    );
    house.floor(x0 - 0.1, x1 + 0.1, z0, turn + 0.02, half);
    // the floors begin a little out from the first and the last step
    house.floor(middle, x1 + 0.1, z1 - 0.02, z1 + 0.14, low);
    house.floor(x0 - 0.1, middle, z1 - 0.02, z1 + 0.14, high);
    // nobody steps from one flight to the other
    const [Z, reach] = [(z1 + turn) / 2 - 0.1, (z1 - turn) / 2 - 0.1];
    for (const floor of [half - 1.5, half + 0.7]) house.block(middle, Z, 0.09, reach, floor);
  });
  // the railing around the hole on the top floor
  const top = storeys[4];
  const steel = indoorPaint(top.name, '#e6e3d8', { metalness: 0.2 });
  const floor = HOSPITAL_FLOORS[4];
  for (let X = middle; X < x1; X += 0.13) top.inner.box(0.018, 0.92, 0.018, steel, X, floor, z1 + 0.05);
  const rail = indoorPaint(top.name, '#7b4e31', { roughness: 0.4 });
  top.inner.box(x1 - middle, 0.045, 0.055, rail, (x1 + middle) / 2, floor + 0.92, z1 + 0.05);
  top.block((x1 + middle) / 2 + 0.1, z1 + 0.12, (x1 - middle) / 2, 0.2, floor);
}

/**
 * The door of the lift on every floor. It does not run.
 *
 * @param {Object} house - the floor
 */
export function hangLiftDoor(house) {
  const { at, width } = LIFT_DOOR;
  const { floor } = house.look;
  const Z = WARD_CORRIDOR.z0 + 0.085;
  const steel = indoorPaint(house.name, '#9fa8a3', { metalness: 0.35, roughness: 0.45 });
  const dark = indoorPaint(house.name, '#4b5450', { metalness: 0.3 });
  house.inner.box(width + 0.24, 2.22, 0.03, dark, at, floor, Z);
  for (const e of [-1, 1])
    house.inner.box(width / 2 - 0.01, 2.08, 0.03, steel, at + (e * width) / 4, floor + 0.02, Z + 0.02);
  // the small pane, and the button beside it
  const pane = indoorPaint(house.name, '#26302f', { roughness: 0.1 });
  for (const e of [-1, 1]) house.inner.box(0.12, 0.5, 0.012, pane, at + e * 0.2, floor + 1.3, Z + 0.04);
  house.inner.box(0.1, 0.2, 0.025, dark, at + width / 2 - 1.5, floor + 1.15, Z);
  house.inner.box(
    0.03,
    0.03,
    0.02,
    indoorPaint(house.name, '#c2432e'),
    at + width / 2 - 1.5,
    floor + 1.25,
    Z + 0.02,
  );
}
