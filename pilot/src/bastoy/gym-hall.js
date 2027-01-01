/**
 * @file The gymnasium of the school on Bastøy: a floor with lines, wall bars, ropes, a horse, mats and balls. The size
 * and the doors are from the floor plan in Statsbygg's protection plan, and the equipment is assumed.
 */
import { paint } from '../core/materials.js';
import { hangLamp, layFloorAndCeiling, placeBench, standHere } from '../indoors/furniture.js';
import { GYM_HALL, WING_WINDOWS } from './school-church-plan.js';

/** The room inside the walls, and its height. */
const GYM_ROOM = { x0: 11.78, x1: 21.82, z0: 20.42, z1: 38.56, height: 4.62 };

/** The colour of the boards on the walls and of the equipment. */
const GYM_PINE = '#a9793f';

/**
 * The walls. The way in is from the corridor, and there is a door to the yard.
 */
export function gymWalls() {
  const { x0, x1, z0, z1 } = GYM_ROOM;
  const { bay } = GYM_HALL;
  const [y0, y1] = WING_WINDOWS.gymEdges;
  const bays = [0, 1, 2, 3, 4].map((i) => GYM_HALL.z0 + bay * (i + 0.5));
  const pane = (at) => ({ at, width: 1.1, y0, y1, kind: 'pane' });
  const [first, second, middle, ...rest] = bays;
  const yard = { at: middle, width: 1.1, y0: 0, y1: 2.28, kind: 'door', colour: '#33423a' };
  return [
    { side: 'g', at: x0, from: z0, to: z1, out: -1, openings: [...[first, second, ...rest].map(pane), yard] },
    { side: 'g', at: x1, from: z0, to: z1, out: 1, openings: bays.map(pane) },
    {
      ...{ side: 'l', at: z0, from: x0, to: x1 },
      openings: [
        { at: 13.4, width: 1.3, y0: 0, y1: 2.15, kind: 'door' },
        { at: 19.2, width: 1.3, y0: 0, y1: 2.15, kind: 'shut' },
      ],
    },
    { side: 'l', at: z1, from: x0, to: x1, out: 1 },
  ];
}

/**
 * Wall bars, one metre wide each.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} count - how many beside each other
 */
export function hangWallBars(house, X, Z, turn, count) {
  const wood = house.paint('#b98a4e', { roughness: 0.5 });
  const { box, add, block } = standHere(house, X, Z, turn);
  const bar = new THREE.CylinderGeometry(0.019, 0.019, count, 8).rotateZ(Math.PI / 2);
  for (let i = 0; i <= count; i++) box(0.04, 2.5, 0.12, wood, i - count / 2, 0.05, 0.07);
  for (let i = 0; i < 14; i++) add(bar.clone(), wood, 0, 0.22 + i * 0.17, 0.11);
  block(count / 2, 0.16);
}

/**
 * A horse of leather on wooden legs, with a springboard in front.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - its middle
 * @param {number} Z - its middle
 */
export function placeHorse(house, X, Z) {
  const { box, add, block } = standHere(house, X, Z, 0);
  const leather = house.paint('#6b4429', { roughness: 0.5 });
  const wood = house.paint(GYM_PINE);
  const body = new THREE.CylinderGeometry(0.19, 0.19, 1.2, 16).rotateZ(Math.PI / 2);
  add(body, leather, 0, 1.1, 0);
  for (const e of [-1, 1]) add(new THREE.SphereGeometry(0.19, 14, 10), leather, e * 0.6, 1.1, 0);
  for (const u of [-0.42, 0.42]) for (const v of [-0.17, 0.17]) box(0.06, 0.95, 0.06, wood, u, 0, v);
  for (const e of [-1, 1]) box(0.98, 0.05, 0.05, wood, 0, 0.28, e * 0.17);
  block(0.9, 0.35);
  const board = standHere(house, X, Z - 1.5, 0);
  const slope = new THREE.BoxGeometry(0.6, 0.04, 1.1).rotateX(-0.13);
  board.add(slope, wood, 0, 0.12, 0);
  board.box(0.6, 0.18, 0.06, wood, 0, 0, 0.45);
}

/**
 * Furnishes the gymnasium.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishGymHall(house) {
  const { x0, x1, z0, z1, height } = GYM_ROOM;
  layFloorAndCeiling(house, [x0, x1, z0, z1], { colour: '#a87b4c' }, { colour: '#d8cfba' });
  house.floor(x0, x1, z0 - 0.1, z1);
  house.floor(GYM_HALL.x0 - 0.05, x0, 28.8, 30.2);
  const { inner } = house;
  const middle = (x0 + x1) / 2;
  // beams under the ceiling, and lines on the floor
  for (let i = 1; i < 5; i++)
    inner.box(
      x1 - x0,
      0.26,
      0.2,
      house.paint('#bfb39a'),
      middle,
      height - 0.26,
      GYM_HALL.z0 + GYM_HALL.bay * i,
    );
  const line = house.paint('#e8e4d6', { roughness: 0.6 });
  for (const X of [x0 + 0.9, x1 - 0.9]) inner.box(0.05, 0.004, 16.4, line, X, 0.025, (z0 + z1) / 2);
  for (const Z of [z0 + 0.9, (z0 + z1) / 2, z1 - 0.9]) inner.box(8.3, 0.004, 0.05, line, middle, 0.025, Z);
  const ring = new THREE.RingGeometry(1.45, 1.5, 48).rotateX(-Math.PI / 2);
  inner.add(ring, line, middle, 0.029, (z0 + z1) / 2);
  hangWallBars(house, middle - 2, z1 - 0.12, Math.PI, 4);
  hangWallBars(house, middle + 2.4, z1 - 0.12, Math.PI, 4);
  for (const i of [1, 2, 3, 4])
    hangWallBars(house, x1 - 0.12, GYM_HALL.z0 + GYM_HALL.bay * i, -Math.PI / 2, 2);
  placeHorse(house, middle, 34.2);
  // two mats behind the horse, and a pile of them in the corner
  const canvas = house.paint('#8b8a72', { roughness: 1 });
  for (const Z of [35.6, 36.7]) inner.box(1.9, 0.07, 1, canvas, middle, 0, Z);
  for (let i = 0; i < 6; i++)
    inner.box(1.9, 0.08, 1, canvas, x0 + 1.15, i * 0.085, z1 - 0.8 - (i % 2) * 0.05);
  house.block(x0 + 1.15, z1 - 0.8, 1.1, 0.7);
  // ropes
  const hemp = house.paint('#b39a6b', { roughness: 1 });
  for (let i = 0; i < 4; i++) {
    const X = middle - 1.8 + i * 1.2;
    inner.add(new THREE.CylinderGeometry(0.018, 0.018, height - 0.75, 8), hemp, X, (height + 0.4) / 2, 27.66);
    inner.add(new THREE.SphereGeometry(0.045, 10, 8), hemp, X, 0.42, 27.66);
  }
  // balls in a rack
  const { box, add, block } = standHere(house, x0 + 0.35, 24, Math.PI / 2);
  const wood = house.paint(GYM_PINE);
  for (const y of [0.25, 0.7]) for (const v of [-0.12, 0.12]) box(1.4, 0.03, 0.03, wood, 0, y, v);
  for (const u of [-0.7, 0.7]) box(0.04, 0.95, 0.3, wood, u, 0, 0);
  for (let i = 0; i < 9; i++) {
    const colour = ['#8a5a34', '#5b3b26', '#a4442f'][i % 3];
    add(
      new THREE.SphereGeometry(0.12, 16, 12),
      house.paint(colour),
      -0.52 + (i % 5) * 0.26,
      i < 5 ? 0.36 : 0.81,
      0,
    );
  }
  block(0.75, 0.25);
  for (const Z of [22.4, 33.2]) placeBench(house, x0 + 0.3, Z + (Z > 30 ? 1.7 : -0.4), Math.PI / 2, 1.8, {});
  for (const X of [middle - 2.3, middle + 2.3])
    for (const Z of [22.1, 25.8, 33.2, 36.9]) hangLamp(house, X, Z, { drop: 0.5, radius: 0.2 });
}

/** Paint of the wood in the windows, and other things that the gymnasium shares with its walls outside. */
export const gymLook = () => ({
  ...{ frame: paint('#ebe7db'), height: GYM_ROOM.height },
  ...{ panel: GYM_PINE, paint: '#e6e2d6', trim: '#7d5a34', door: '#7a4a2c', dado: 1.35 },
});
