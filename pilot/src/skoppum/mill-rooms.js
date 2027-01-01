/**
 * @file The two storeys of Sande mølle (SKOPPUM-091) that are open: the milling floor, which one enters from the
 * loading platform, and the loft above it, with the stairs between them.
 *
 * Gjengangeren described the mill on 18 September 1953: three stones for feed side by side along one wall, two double
 * roller mills below large hoppers that came down from the floor above, a mill stone that leaned on the wall, and the
 * sieve in the loft. Which wall it was, the doors, the stairs and the colours are assumed.
 */
import { lampGlobe } from '../core/indoor-light.js';
import { furnishMillLoft } from './mill-loft.js';
import { raiseMillMachines } from './mill-machines.js';
import { MILL_DOORS, MILL_FLIGHT, MILL_HALF, MILL_LOFT, MILL_PANES, millRoofAt } from './mill-plan.js';
import { layMillThings } from './mill-things.js';

/** Half the thickness of an outer wall. */
const MILL_WALL_HALF = 0.11;

/** The hole in the floor of the loft where the stairs come up: from and to across the house. */
const LOFT_HOLE = [MILL_FLIGHT.z1, 1.7];

/** The walls of the milling floor and of the loft. */
export function millWalls() {
  const [a, b] = [MILL_HALF.long - MILL_WALL_HALF, MILL_HALF.wide - MILL_WALL_HALF];
  const { across, width, middle, loft } = MILL_PANES;
  const pane = (at, [y0, y1]) => ({ at, width, y0, y1, kind: 'window', look: { columns: 3, crossBars: 4 } });
  const { open, shut } = MILL_DOORS;
  const door = ({ at, width: wide, high }, kind) => ({ at, width: wide, y0: 0, y1: high, kind });
  const low = { bottom: 0, top: MILL_LOFT };
  const high = { bottom: MILL_LOFT, top: 8 };
  const knee = { bottom: MILL_LOFT, top: MILL_HALF.eaves };
  const toTower = { width: 1, kind: 'shut' };
  return [
    {
      ...{ ...low, side: 'l', at: b, from: -a, to: a, out: 1 },
      openings: [door(open, 'door'), { ...pane(-0.6, [1.25, 2.75]), width: 1 }, door(shut, 'shut')],
    },
    {
      ...low,
      side: 'l',
      at: -b,
      from: -a,
      to: a,
      out: -1,
      openings: [-4.6, 0, 4.6].map((X) => pane(X, middle)),
    },
    { ...low, side: 'g', at: a, from: -b, to: b, out: 1, openings: across.map((Z) => pane(Z, middle)) },
    {
      ...low,
      side: 'g',
      at: -a,
      from: -b,
      to: b,
      out: -1,
      openings: [{ ...toTower, at: -4.9, y0: 0, y1: 2.1 }],
    },
    { ...high, side: 'g', at: a, from: -3.5, to: 3.5, out: 1, openings: across.map((Z) => pane(Z, loft)) },
    {
      ...{ ...high, side: 'g', at: -a, from: -3.5, to: 3.5, out: -1 },
      openings: [{ ...toTower, at: -2.6, y0: MILL_LOFT, y1: MILL_LOFT + 2 }],
    },
    { ...knee, side: 'l', at: b, from: -a, to: a, out: 1 },
    { ...knee, side: 'l', at: -b, from: -a, to: a, out: -1 },
  ];
}

/**
 * The floors, with boards that are worn and white with flour, and the heavy beams below the loft.
 *
 * @param {Object} house - from createOpenHouse
 */
function layMillFloors(house) {
  const [a, b] = [MILL_HALF.long - 0.2, MILL_HALF.wide - 0.2];
  const planks = house.paint('#a7987c', { kind: 1, roughness: 0.85 });
  const beam = house.paint('#7d6c52', { kind: 1 });
  const { inner } = house;
  inner.box(2 * a, 0.06, 2 * b, planks, 0, -0.06, 0);
  house.floor(-a, a, -b, b);
  const door = MILL_DOORS.open;
  house.floor(door.at - door.width / 2, door.at + door.width / 2, b, MILL_HALF.wide + 0.15);
  const { x1 } = MILL_FLIGHT;
  for (const [X0, X1, Z0, Z1] of [
    [x1, a, -b, b],
    [-a, x1, -b, LOFT_HOLE[0]],
    [-a, x1, LOFT_HOLE[1], b],
  ]) {
    inner.box(X1 - X0, 0.1, Z1 - Z0, planks, (X0 + X1) / 2, MILL_LOFT - 0.1, (Z0 + Z1) / 2);
    house.floor(X0 - 0.1, X1 + 0.1, Z0 - 0.02, Z1 + 0.1, MILL_LOFT);
  }
  for (const X of [-5.75, -3.9, -2.05, -0.2, 1.65, 3.5, 5.35])
    inner.box(0.17, 0.2, 2 * b, beam, X, MILL_LOFT - 0.29, 0);
  for (const Z of [-2, 2.2]) {
    inner.box(x1 + a < 0 ? 0 : a - x1, 0.26, 0.24, beam, (x1 + a) / 2, MILL_LOFT - 0.55, Z);
    for (const X of [-4.7, -0.2, 4.4]) {
      inner.box(0.22, MILL_LOFT - 0.5, 0.22, beam, X, 0, Z);
      house.block(X, Z, 0.3, 0.3);
    }
  }
}

/**
 * The steep stairs up to the loft, with a rail.
 *
 * @param {Object} house - from createOpenHouse
 */
function raiseMillStairs(house) {
  const { x0, x1, z0, z1 } = MILL_FLIGHT;
  const wood = house.paint('#9a8a6e', { kind: 1 });
  const dark = house.paint('#6f5f48', { kind: 1 });
  const { inner } = house;
  const [count, run, middle] = [20, z0 - z1, (x0 + x1) / 2];
  for (let i = 0; i < count; i++)
    inner.box(
      x1 - x0 - 0.06,
      0.05,
      run / count + 0.04,
      wood,
      middle,
      (MILL_LOFT * (i + 1)) / count - 0.05,
      z0 - (run * (i + 0.5)) / count,
    );
  const [long, tilt] = [Math.hypot(run, MILL_LOFT), Math.atan2(MILL_LOFT, run)];
  const [Y, Z] = [MILL_LOFT / 2, (z0 + z1) / 2];
  for (const X of [x0 + 0.03, x1 - 0.03]) inner.box(0.05, 0.28, long, dark, X, Y - 0.2, Z, tilt);
  inner.box(0.06, 0.07, long - 2.4, dark, x1 - 0.03, Y + 0.9 - 0.95, Z + 0.95 * (run / MILL_LOFT), tilt);
  for (const v of [0.02, 0.2, 0.38])
    inner.box(0.06, 0.92, 0.06, dark, x1 - 0.03, MILL_LOFT * v, z0 - run * v);
  house.floor(x0 - 0.05, x1 + 0.04, z1, z0, MILL_LOFT, 0, 'z');
  // one cannot step off the open side, or walk in below the stairs
  house.block(x1 + 0.1, (z1 + 3.1) / 2, 0.1, (3.1 - z1) / 2, 0, MILL_LOFT - 0.3);
  house.block(middle, (z1 + 0.9) / 2, 0.8, (0.9 - z1) / 2, 0, 1.6);
  // the rail around the hole in the loft
  const [from, to] = LOFT_HOLE;
  for (const y of [0.5, 0.95]) {
    inner.box(0.05, 0.08, to - from, dark, x1 + 0.03, MILL_LOFT + y, (from + to) / 2);
    inner.box(x1 - x0, 0.08, 0.05, dark, middle, MILL_LOFT + y, to);
  }
  for (const at of [from, (from + to) / 2, to]) inner.box(0.07, 1, 0.07, dark, x1 + 0.03, MILL_LOFT, at);
  house.block(x1 + 0.05, (from + to) / 2, 0.14, (to - from) / 2, MILL_LOFT);
  house.block(middle, to + 0.05, 0.85, 0.14, MILL_LOFT);
}

/**
 * The inside of the roof: boards on rafters, and the gables above the walls.
 *
 * @param {Object} house - from createOpenHouse
 */
function lineMillRoof(house) {
  const { inner } = house;
  const { wide, bend, ridge, eaves } = MILL_HALF;
  const a = MILL_HALF.long - 0.2;
  const boards = house.paint('#8f8068', { kind: 1, side: 2 });
  const rafter = house.paint('#77674e', { kind: 1 });
  const line = [[0, ridge], bend, [wide, eaves]].map(([Z, y]) => [Z, y - 0.05]);
  for (const e of [-1, 1])
    for (const [i, [Z, y]] of line.slice(1).entries()) {
      const [above, high] = line[i];
      inner.face(boards, [-a, y, e * Z], [a, y, e * Z], [a, high, e * above], [-a, high, e * above]);
      const tilt = e * Math.atan((high - y) / (Z - above));
      for (let X = -6.3; X < 6.6; X += 1.05)
        inner.box(
          0.1,
          0.14,
          Math.hypot(Z - above, high - y),
          rafter,
          X,
          (high + y) / 2 - 0.19,
          (e * (Z + above)) / 2,
          tilt,
        );
    }
  for (const X of [-a, a]) {
    const [side, top] = [3.5, 8];
    inner.face(
      boards,
      [X, top, side],
      [X, top, -side],
      [X, bend[1], -bend[0]],
      [X, ridge, 0],
      [X, bend[1], bend[0]],
    );
    for (const e of [-1, 1])
      inner.face(
        boards,
        [X, MILL_LOFT, e * wide],
        [X, MILL_LOFT, e * side],
        [X, top, e * side],
        [X, eaves, e * wide],
      );
    for (const e of [-1, 1]) house.block(X, e * 4.8, 0.3, 1.4, MILL_LOFT);
  }
  for (let X = -4.2; X < 6.5; X += 4.2) inner.box(0.12, 0.18, 2 * 2.9, rafter, X, millRoofAt(2.9) - 0.2, 0);
}

/**
 * Furnishes the mill.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishMill(house) {
  layMillFloors(house);
  raiseMillStairs(house);
  lineMillRoof(house);
  raiseMillMachines(house);
  layMillThings(house);
  furnishMillLoft(house);
  for (const [X, Z, y] of [
    [-3, 3.4, 3.35],
    [2.4, 3.4, 3.35],
    [-2.6, -3, 3.35],
    [2.8, -3, 3.35],
    [-2, 0, 7.6],
    [3, 0, 7.6],
  ]) {
    house.inner.box(0.012, 0.6, 0.012, house.paint('#2b2a28'), X, y + 0.1, Z);
    house.inner.add(
      new THREE.CylinderGeometry(0.06, 0.24, 0.13, 20, 1, true),
      house.paint('#4e5a50', { side: 2 }),
      X,
      y + 0.07,
      Z,
    );
    house.inner.add(new THREE.SphereGeometry(0.07, 12, 9), lampGlobe(house.name), X, y, Z);
  }
}
