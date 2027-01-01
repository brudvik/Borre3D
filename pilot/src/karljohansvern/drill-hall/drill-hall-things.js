/**
 * @file What was in Ekserserhuset: the lines and goals for handball, the wall bars, the equipment and the blackboard.
 *
 * Borreminne 2020, p. 192, tells of the lines that ended in the walls, and of the worn blackboard for the results in
 * a deep window to the south, where the timekeeper sat. The equipment is assumed.
 */
import { hangWallBars, placeHorse } from '../../bastoy/gym-hall.js';
import { lampGlobe } from '../../core/indoor-light.js';
import { placeBench, standHere } from '../../indoors/furniture.js';
import {
  CLOSED_BAYS,
  HALL_GALLERY,
  HALL_SHELL,
  HALL_WITHIN,
  PORCH_WALL,
  bayMiddles,
} from './drill-hall-plan.js';

/** The goals: where their lines are along the hall, and half the width of a goal. */
const GOAL_LINES = [-19.5, 24.5];

/** Half the width of a goal, and its height. */
const GOAL_SIZE = [1.5, 2];

/** The bay with the blackboard, where the timekeeper sat. */
const TIMEKEEPER_BAY = 6;

/**
 * The lines on the floor for handball: the edges, the middle, the areas around the goals and the broken line.
 *
 * @param {Object} house - from createOpenHouse
 */
export function paintHandballCourt(house) {
  const line = house.paint('#e4dfd0', { roughness: 0.6 });
  const build = house.inner;
  const [west, east] = GOAL_LINES;
  const middle = (west + east) / 2;
  const lay = (w, d, X, Z) => build.box(w, 0.004, d, line, X, 0.03, Z);
  for (const X of [west, middle, east]) lay(0.05, 2 * HALL_WITHIN.z, X, 0);
  for (const [X, e] of [
    [west, 1],
    [east, -1],
  ]) {
    lay(0.05, 3, X + e * 6, 0);
    lay(0.05, 1, X + e * 7, 0);
    lay(0.05, 3, X + e * 9, 0);
    for (const s of [-1, 1])
      for (const [radius, isBroken] of [
        [6, false],
        [9, true],
      ])
        for (let i = 0; i < 24; i++) {
          if (isBroken && i % 2) continue;
          const turn = ((i + 0.5) / 24) * (Math.PI / 2);
          const [aside, ahead] = [Math.sin(turn) * radius, Math.cos(turn) * radius];
          if (1.5 + aside > HALL_WITHIN.z - 0.1) continue;
          const piece = new THREE.BoxGeometry(0.05, 0.004, (radius * Math.PI) / 48 + 0.02);
          piece.rotateY(-s * e * turn);
          build.add(piece, line, X + e * ahead, 0.032, s * (1.5 + aside));
        }
  }
}

/**
 * The two goals, with bars in red and white and a net behind.
 *
 * @param {Object} house - from createOpenHouse
 */
export function placeGoals(house) {
  const [half, high] = GOAL_SIZE;
  const [white, red] = [house.paint('#e6e3d8'), house.paint('#9c3a30')];
  const net = house.paint('#c9c4b4', { roughness: 1 });
  const build = house.inner;
  GOAL_LINES.forEach((X, n) => {
    const back = n ? 1 : -1;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 10; i++)
        build.box(0.08, high / 10, 0.08, i % 2 ? red : white, X, (i * high) / 10, s * (half + 0.04));
      build.box(0.9, 0.05, 0.05, white, X + back * 0.45, 0, s * half);
      house.block(X, s * (half + 0.04), 0.08, 0.08);
    }
    for (let i = 0; i < 15; i++)
      build.box(0.08, 0.08, 0.2, i % 2 ? white : red, X, high, -half + 0.1 + i * 0.2 + 0.01);
    const tilt = Math.atan(0.9 / high);
    for (let u = -half; u <= half; u += 0.15)
      build.box(0.008, Math.hypot(high, 0.9), 0.008, net, X + back * 0.45, 0, u, 0, 0, back * tilt);
    for (let y = 0.15; y < high; y += 0.15)
      build.box(0.008, 0.008, half * 2, net, X + back * 0.9 * (1 - y / high), y, 0);
    house.block(X + back * 0.45, 0, 0.5, half);
  });
}

/**
 * The wall bars, the ropes, the horse, the mats, the benches, the blackboard and the lamps.
 *
 * @param {Object} house - from createOpenHouse
 */
export function furnishDrillHall(house) {
  const { z } = HALL_WITHIN;
  const build = house.inner;
  const middles = bayMiddles();
  CLOSED_BAYS.forEach((i) => hangWallBars(house, middles[i], -z + 0.02, 0, 3));
  for (const i of [3, 4, 5]) hangWallBars(house, (middles[i] + middles[i + 1]) / 2, -z + 0.02, 0, 2);
  placeHorse(house, 26.2, -5.6);
  const canvas = house.paint('#8b8a72', { roughness: 1 });
  for (let i = 0; i < 7; i++) build.box(1, 0.08, 1.9, canvas, 26.8, i * 0.085, 6.5 + (i % 2) * 0.06);
  house.block(26.8, 6.5, 0.6, 1.05);
  const hemp = house.paint('#b39a6b', { roughness: 1 });
  for (let i = 0; i < 5; i++) {
    const high = HALL_SHELL.eaves - 0.5;
    build.add(new THREE.CylinderGeometry(0.018, 0.018, high, 8), hemp, 24, high / 2 + 0.5, -7.4 + i * 0.8);
  }
  for (const i of [3, 4, 8, 9, 10, 11]) placeBench(house, middles[i], z - 0.28, Math.PI, 2.6, {});
  // the blackboard in the deep window, and the seat of the timekeeper
  const at = middles[TIMEKEEPER_BAY];
  const board = standHere(house, at, z - 0.03, Math.PI);
  const wood = house.paint('#6b4a30');
  board.box(1.5, 0.45, 0.5, wood, 0, 0, 0.2);
  board.box(1.3, 0.05, 0.03, wood, 0, 0.98, 0.12, 0);
  board.box(1.3, 0.9, 0.03, house.paint('#2c312e', { roughness: 0.9 }), 0, 1.03, 0.1);
  board.box(1.36, 0.06, 0.05, wood, 0, 1.93, 0.1);
  const chalk = house.paint('#b9bbb0', { roughness: 1 });
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 3; i++)
      board.box(
        0.12 + ((row + i) % 3) * 0.06,
        0.025,
        0.004,
        chalk,
        -0.42 + i * 0.4,
        1.72 - row * 0.17,
        0.118,
      );
  board.block(0.75, 0.45);
  const shade = house.paint('#3f4f49', { roughness: 0.5, side: 2 });
  for (const X of [-25.4, -17, -9, -1, 7, 15, 23])
    for (const Z of X < PORCH_WALL ? [0] : [-4.2, 4.2]) {
      const top = X < PORCH_WALL ? HALL_GALLERY.floor - 0.2 : HALL_SHELL.eaves;
      const low = X < PORCH_WALL ? top - 0.45 : top - 0.55;
      build.add(new THREE.ConeGeometry(0.32, 0.22, 20, 1, true), shade, X, low, Z);
      build.add(new THREE.SphereGeometry(0.09, 14, 10), lampGlobe(house.name), X, low - 0.08, Z);
      build.box(0.02, top - low - 0.1, 0.02, shade, X, low + 0.1, Z);
    }
}
