/**
 * @file The furniture of Horten church: the pulpit, the font, the pews, the lamps and the model of a steam frigate.
 */
import { flatWall, tube, turned } from '../../church/rooms/church-shapes.js';
import { hangModelShip } from '../../church/rooms/church-angel.js';
import { lampGlobe } from '../../core/indoor-light.js';
import { pointedOutline, ringOf, tapered } from '../gothic-walls.js';
import { LONG_NAVE } from './navy-church-plan.js';
import { NAVY_HALL } from './navy-church-hall.js';

/** The name of the rooms, which share their lamps. */
export const CHURCH_ROOMS = 'horten kirke';

/** The pews: the first one from the choir, metres between them, their number, and where they start and end. */
const PEWS = { first: 8.3, pitch: 0.88, count: 15, from: 0.9, to: 5.95 };

/**
 * The pulpit with its stairs, and the font.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function buildPulpitAndFont(house, paints) {
  const build = house.inner;
  const { floor } = NAVY_HALL;
  const put = (geometry, material) => build.add(geometry, material, 0, 0, 0);
  const [X, Z] = [10.1, 3.35];
  const ring = (radius) => ringOf(X, Z, radius, 8, Math.PI / 8);
  put(tapered(ring(0.3), floor, ring(0.17), floor + 0.25), paints.grey);
  put(tapered(ring(0.15), floor + 0.25, ring(0.15), floor + 1.1), paints.pale);
  put(tapered(ring(0.15), floor + 1.1, ring(0.68), floor + 1.6), paints.grey);
  put(tapered(ring(0.68), floor + 1.6, ring(0.7), floor + 2.6), paints.grey);
  put(tapered(ring(0.77), floor + 2.58, ring(0.79), floor + 2.68), paints.dark);
  for (const y of [1.6, 2.5]) put(tapered(ring(0.72), floor + y, ring(0.72), floor + y + 0.05), paints.gold);
  for (let i = 0; i < 8; i++) {
    const turn = (i / 8) * 2 * Math.PI;
    const panel = flatWall('l', 0, pointedOutline(0, 0.17, [0, 0.42, 0.7], 5));
    build.add(
      panel,
      paints.dark,
      X + 0.655 * Math.sin(turn),
      floor + 1.73,
      Z + 0.655 * Math.cos(turn),
      0,
      turn,
    );
  }
  build.box(0.02, 0.45, 0.6, house.paint('#6d2a28', { roughness: 0.95 }), X - 0.74, floor + 2.24, Z);
  house.block(X, Z, 0.7, 0.7, 0, 3);
  for (let i = 0; i < 7; i++) {
    const turn = -0.3 + i * 0.2;
    const at = [X + 1.05 * Math.cos(turn), Z + 1.05 * Math.sin(turn)];
    build.box(0.72, 0.05, 0.28, paints.grey, at[0], floor + 1.5 - i * 0.22, at[1], 0, -turn);
  }
  const [fx, fz] = [10.2, -2.5];
  const eight = (radius) => ringOf(fx, fz, radius, 8, Math.PI / 8);
  const marble = house.paint('#c9c7bf', { roughness: 0.5 });
  for (const [r0, y0, r1, y1] of [
    [0.42, 0, 0.42, 0.12],
    [0.36, 0.12, 0.17, 0.3],
    [0.17, 0.3, 0.17, 0.62],
    [0.17, 0.62, 0.42, 0.8],
    [0.42, 0.8, 0.44, 1.02],
    [0.44, 1.02, 0.3, 1.03],
  ])
    put(tapered(eight(r0), floor + y0, eight(r1), floor + y1), marble);
  const dish = turned(
    [
      [0, 0],
      [0.2, 0.01],
      [0.31, 0.05],
    ],
    20,
  );
  build.add(dish, house.paint('#a98a45', { side: 2, metalness: 0.6, roughness: 0.3 }), fx, floor + 0.99, fz);
  house.block(fx, fz, 0.42, 0.42, 0, 2);
}

/**
 * The pews on both sides of the aisle.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} paints - from hallPaints
 */
export function buildNavyPews(house, paints) {
  const build = house.inner;
  const { first, pitch, count, from, to } = PEWS;
  const { floor } = NAVY_HALL;
  const length = to - from;
  for (let i = 0; i < count; i++) {
    const X = first - i * pitch;
    for (const e of [-1, 1]) {
      const Z = (e * (from + to)) / 2;
      build.box(0.035, 0.78, length, paints.grey, X, floor + 0.14, Z, 0, 0, 0.1);
      build.box(0.08, 0.05, length, paints.dark, X - 0.05, floor + 0.9, Z);
      build.box(0.38, 0.035, length, paints.dark, X + 0.22, floor + 0.43, Z);
      build.box(0.16, 0.025, length, paints.dark, X - 0.13, floor + 0.7, Z);
      for (const z of [from, to]) {
        const side = flatWall('l', 0, pointedOutline(0, 0.25, [0, 0.72, 1.12], 6));
        for (const s of [-1, 1]) build.add(side.clone(), paints.grey, X + 0.14, floor, e * z + s * 0.03);
        build.box(0.5, 0.74, 0.06, paints.grey, X + 0.14, floor, e * z);
        build.box(0.09, 0.09, 0.075, paints.gold, X + 0.14, floor + 0.78, e * z, 0, 0, Math.PI / 4);
      }
      house.block(X + 0.15, Z, 0.16, length / 2, 0, 1.4);
    }
  }
}

/**
 * The lamps, which are assumed, and the model of the ship.
 *
 * @param {Object} house - from createOpenHouse
 */
export function hangNavyLamps(house) {
  const build = house.inner;
  const globe = lampGlobe(CHURCH_ROOMS);
  const brass = house.paint('#8f7436', { metalness: 0.6, roughness: 0.4 });
  for (const X of [-1, 0, 1].map((i) => i * 2 * LONG_NAVE.bay)) {
    const y = 5.9;
    build.box(0.03, NAVY_HALL.top - y - 0.3, 0.03, brass, X, y, 0);
    const ring = new THREE.TorusGeometry(0.62, 0.03, 6, 28);
    build.add(ring.rotateX(Math.PI / 2), brass, X, y, 0);
    for (const [dx, dz] of ringOf(0, 0, 0.62, 8)) {
      build.add(new THREE.SphereGeometry(0.11, 10, 8), globe, X + dx, y + 0.16, dz);
      build.box(0.03, 0.1, 0.03, brass, X + dx, y, dz);
      const arm = tube(
        [
          [dx, y, dz],
          [dx * 0.5, y + 0.5, dz * 0.5],
          [0, y + 1.05, 0],
        ],
        0.014,
        5,
        6,
      );
      build.add(arm, brass, X, 0, 0);
    }
  }
  for (const X of [-2.3, 2.3, 6.9])
    for (const e of [-1, 1]) {
      build.box(0.02, 0.5, 0.02, brass, X + 2.3, 4.1, e * 5.7);
      build.add(new THREE.SphereGeometry(0.14, 12, 9), globe, X + 2.3, 4, e * 5.7);
    }
  hangModelShip(build, [4.6, 6.6, 0], NAVY_HALL.top, (colour, options) => house.paint(colour, options));
}
