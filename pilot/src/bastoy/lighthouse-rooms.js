/**
 * @file The rooms in the lighthouse on Bastøy that are open: the passage from the yard, and two rooms in the tower with
 * stairs up to the gallery. No picture or plan of them has been found, so the stairs and the furniture are assumed.
 */
import {
  hangClock,
  hangLamp,
  layFloorAndCeiling,
  placeChair,
  placeShelves,
  placeTable,
} from '../indoors/furniture.js';
import { LANTERN, LIGHT_LINK, LIGHT_TOWER, STAIR_HEAD, TOWER_FLIGHTS } from './lighthouse-plan.js';

/** Half the thickness of an outer wall. */
const LIGHT_WALL_HALF = 0.11;

/** Windows of the tower: low, high and width. */
const TOWER_PANES = {
  middle: { y0: 0.55, y1: 2.2, width: 0.6, kind: 'window', look: { columns: 1, crossBars: 2 } },
  upper: { y0: 4.3, y1: 5.4, width: 0.52, kind: 'window', look: { columns: 1, crossBars: 1 } },
  wide: { y0: 0.7, y1: 2.15, width: 1.05, kind: 'window', look: { columns: 2, crossBars: 1 } },
};

/** The walls of the tower and the passage. */
export function lighthouseWalls() {
  const { x, z, storey, cornice } = LIGHT_TOWER;
  const { x1, z0, z1, eaves } = LIGHT_LINK;
  const [a, b] = [x - LIGHT_WALL_HALF, z - LIGHT_WALL_HALF];
  const { middle, upper, wide } = TOWER_PANES;
  const low = { bottom: 0, top: storey };
  const high = { bottom: storey, top: cornice + 0.1 };
  const passage = { bottom: 0, top: eaves };
  return [
    { ...low, side: 'l', at: b, from: -a, to: a, out: 1, openings: [{ ...middle, at: 0.05 }] },
    { ...low, side: 'l', at: -b, from: -a, to: a, out: -1, openings: [{ ...wide, at: 0.15 }] },
    { ...low, side: 'g', at: -a, from: -b, to: b, out: -1, openings: [{ ...wide, width: 0.95, at: 0 }] },
    {
      ...{ ...low, side: 'g', at: a, from: -b, to: b, out: 1 },
      openings: [{ at: 1.4, width: 0.8, y0: 0, y1: 2.05, kind: 'door' }],
    },
    {
      ...{ ...high, side: 'l', at: b, from: -a, to: a, out: 1 },
      openings: [-1.05, 0.95].map((at) => ({ ...upper, at })),
    },
    { ...high, side: 'l', at: -b, from: -a, to: a, out: -1 },
    { ...high, side: 'g', at: -a, from: -b, to: b, out: -1 },
    { ...high, side: 'g', at: a, from: -b, to: b, out: 1 },
    {
      ...{ ...passage, side: 'l', at: z1 - LIGHT_WALL_HALF, from: x, to: x1, out: 1 },
      openings: [
        { ...middle, width: 1.05, at: 3.45, look: { columns: 2, crossBars: 2 } },
        { at: 5.9, width: 0.86, y0: 0, y1: 2.1, kind: 'door' },
      ],
    },
    {
      ...{ ...passage, side: 'l', at: z0 + LIGHT_WALL_HALF, from: x, to: x1, out: -1 },
      openings: [{ ...wide, width: 1.1, at: 3.8 }],
    },
    {
      ...{ ...passage, side: 'g', at: x1 - 0.07, from: z0 + 0.2, to: z1 - 0.2 },
      openings: [{ at: -0.5, width: 0.84, y0: 0, y1: 2.05, kind: 'shut' }],
    },
  ];
}

/**
 * One flight of steep wooden stairs, with a rail on the open side.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} from - height where it starts
 * @param {number} to - height where it ends
 */
function layLightFlight(house, from, to) {
  const { x0, x1, z0, z1 } = TOWER_FLIGHTS;
  const count = 15;
  const [run, rise] = [(z1 - z0) / count, (to - from) / count];
  const [wood, grey] = [house.paint('#8d7a5d', { roughness: 0.6 }), house.paint('#b9b9ab')];
  const [middle, wide] = [(x0 + x1) / 2, x1 - x0];
  for (let i = 0; i < count; i++)
    house.inner.box(
      wide - 0.06,
      0.045,
      run + 0.05,
      wood,
      middle,
      from + rise * (i + 1) - 0.045,
      z0 + run * (i + 0.5),
    );
  const [long, turn] = [Math.hypot(z1 - z0, to - from), -Math.atan2(to - from, z1 - z0)];
  const [Y, Z] = [(from + to) / 2, (z0 + z1) / 2];
  for (const X of [x0 + 0.02, x1 - 0.02]) house.inner.box(0.05, 0.26, long, grey, X, Y - 0.1, Z, turn);
  house.inner.box(0.05, 0.06, long, wood, x0 + 0.02, Y + 0.95, Z, turn);
  for (const v of [0.05, 0.35, 0.65, 0.95])
    house.inner.box(0.035, 0.95, 0.035, grey, x0 + 0.02, from + (to - from) * v, z0 + (z1 - z0) * v);
  house.floor(x0 - 0.05, x1 + 0.03, z0, z1, from, to, 'z');
  // one cannot step off the open side
  house.block(x0 - 0.06, 0, 0.08, 0.95, from, to - from - 0.2);
}

/**
 * A cabinet of steel with instruments, for the fog signal.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 * @param {number} floor - height of the floor
 */
function placeSignalCabinet({ inner, paint, block }, X, Z, floor) {
  const [grey, dark] = [paint('#7f8c86', { roughness: 0.5 }), paint('#2b2d2c')];
  inner.box(0.45, 1.75, 0.95, grey, X, floor, Z);
  for (const [y, z] of [
    [1.38, -0.22],
    [1.38, 0.22],
  ]) {
    const dial = new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20).rotateZ(Math.PI / 2);
    inner.add(dial, paint('#e9e6da'), X + 0.235, floor + y, Z + z);
    inner.box(0.01, 0.09, 0.012, dark, X + 0.255, floor + y - 0.01, Z + z, 0.5);
  }
  for (const z of [-0.3, 0, 0.3]) inner.box(0.05, 0.09, 0.05, dark, X + 0.24, floor + 0.98, Z + z);
  for (let i = 0; i < 6; i++) inner.box(0.012, 0.015, 0.6, dark, X + 0.23, floor + 0.3 + i * 0.05, Z);
  block(X, Z, 0.4, 0.65, floor);
}

/**
 * Floors, stairs and furniture.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishLighthouse(house) {
  const { x, z, storey, gallery } = LIGHT_TOWER;
  const { x1, z0, z1, eaves } = LIGHT_LINK;
  const flight = TOWER_FLIGHTS;
  const [a, b] = [x - 0.2, z - 0.2];
  const [boards, white] = [{ colour: '#8a7552' }, { colour: '#e9e6dc' }];
  const lino = { colour: '#6d5a48' };
  layFloorAndCeiling(house, [x - 0.24, x1 - 0.1, z0 + 0.2, z1 - 0.2], lino, white, {
    floor: 0.01,
    height: eaves - 0.05,
  });
  layFloorAndCeiling(house, [-a, a, -b, b], boards, null, { floor: 0.01 });
  // the upper floor and the ceiling have a hole for the stairs
  const holes = [-0.95, flight.z1];
  for (const [y, top] of [
    [storey, boards],
    [gallery - 0.16, white],
  ])
    for (const [p, q, r, s] of [
      [-a, flight.x0, -b, b],
      [flight.x0, a, -b, holes[0]],
      [flight.x0, a, holes[1], b],
    ]) {
      house.inner.box(
        q - p,
        0.02,
        s - r,
        house.paint(top.colour, { kind: 1 }),
        (p + q) / 2,
        y - 0.02,
        (r + s) / 2,
      );
      house.inner.box(q - p, 0.1, s - r, house.paint(white.colour), (p + q) / 2, y - 0.125, (r + s) / 2);
    }
  house.floor(-a - 0.1, x1, -b - 0.1, b + 0.1, 0.01);
  house.floor(-a - 0.1, flight.x0, -b - 0.1, b + 0.1, storey);
  house.floor(flight.x0 - 0.02, a + 0.1, -b - 0.1, -0.95, storey);
  house.floor(flight.x0 - 0.02, a + 0.1, flight.z1 - 0.02, b + 0.1, storey);
  layLightFlight(house, 0, storey);
  layLightFlight(house, storey, gallery);
  // the lining of the stair head
  const lining = house.paint('#e9e6dc', { side: 2 });
  const head = STAIR_HEAD;
  for (const X of [head.x0 + 0.06, head.x1 - 0.06])
    house.inner.box(0.03, 2.1, head.z1 - head.z0 - 0.1, lining, X, gallery - 0.15, (head.z0 + head.z1) / 2);
  house.inner.box(1.4, 2.1, 0.03, lining, (head.x0 + head.x1) / 2, gallery - 0.15, head.z0 + 0.06);

  // the workshop below, and the room of the watch above
  const wood = { colour: '#8b6a45' };
  placeTable(house, -1.75, 0.1, Math.PI / 2, [1.5, 0.62, 0.85], wood);
  placeShelves(house, -1.2, -2.12, 0, [0.9, 1.8, 0.3], { columns: 2, rows: 5, colour: '#b9b9ab' });
  hangLamp(house, -0.4, 0.2, { ceiling: storey - 0.12, drop: 0.45 });
  hangLamp(house, 4.6, -0.2, { ceiling: eaves - 0.05, drop: 0.3 });
  const up = { ...house, look: { ...house.look, floor: storey, height: gallery - 0.25 } };
  placeSignalCabinet(house, -1.95, -1.15, storey);
  placeTable(up, -1.05, 1.6, 0, [1.25, 0.6, 0.76], wood);
  placeChair(up, -1.05, 1, 0, {});
  hangClock(up, -2.1, 0.6, Math.PI / 2, 2.1);
  hangLamp(up, -0.4, 0, { ceiling: gallery - 0.25, drop: 0.45 });
  // the log book, open
  house.inner.box(0.42, 0.03, 0.3, house.paint('#e8e2cf'), -1.05, storey + 0.76, 1.55);
}

/**
 * The gallery: a floor to stand on, and what stops the visitor at the edge.
 *
 * @param {Object} house - from createOpenHouse
 */
export function openGallery(house) {
  const { x, z, gallery } = LIGHT_TOWER;
  const { x0, x1, z0, z1, door } = STAIR_HEAD;
  const reach = LANTERN.radius + 0.2;
  house.floor(-x - 0.1, x0, -z - 0.1, z + 0.1, gallery);
  house.floor(x0, x + 0.1, -z - 0.1, z0, gallery);
  house.floor(x0, x + 0.1, TOWER_FLIGHTS.z1 - 0.02, z + 0.1, gallery);
  house.block(0, 0, reach, reach * 0.62, gallery);
  house.block(0, 0, reach * 0.62, reach, gallery);
  for (const e of [-1, 1]) {
    house.block(0, e * (z + 0.14), x + 0.3, 0.22, gallery);
    house.block(e * (x + 0.14), 0, 0.22, z + 0.3, gallery);
  }
  for (const X of [x0, x1]) house.block(X, (z0 + z1) / 2, 0.16, (z1 - z0) / 2 + 0.1, gallery);
  house.block((x0 + x1) / 2, z0, (x1 - x0) / 2, 0.16, gallery);
  house.block((x0 + door[0]) / 2 - 0.05, z1, (door[0] - x0) / 2, 0.14, gallery);
  house.block((x1 + door[1]) / 2 + 0.05, z1, (x1 - door[1]) / 2, 0.14, gallery);
}
