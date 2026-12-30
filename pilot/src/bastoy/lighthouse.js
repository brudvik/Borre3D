/**
 * @file The lighthouse on Bastøy, BASTOY-034, with its dwelling, outhouse, boathouse, jetties and fence.
 *
 * The outside follows Widerøe's colour photo of 1970, a photo from the first years after 1918, newer photos from the
 * sea, the laser scan and the aerial photo of 1964. The rooms are assumed.
 */
import { paint } from '../core/materials.js';
import { isStanding } from '../core/period.js';
import { groundHeight } from '../core/terrain.js';
import { addFloor } from '../core/storeys.js';
import { createOpenHouse } from '../indoors/open-house.js';
import { raiseKeepersHouse } from './lighthouse-house.js';
import { LANTERN, LIGHTHOUSE_PLACE, LIGHT_LINK } from './lighthouse-plan.js';
import { LIGHT_PAINT } from './lighthouse-paint.js';
import { furnishLighthouse, lighthouseWalls, openGallery } from './lighthouse-rooms.js';
import { raiseLightTower } from './lighthouse-tower.js';
import { lightShoreLamp } from './shore-lamps.js';

/** Colours in the rooms: pale green below and white above, with grey woodwork. */
const LIGHT_ROOMS = {
  ...{ panel: '#a9b7a4', paint: '#e6e4da', trim: '#c9cabd', door: '#7f8a80', dado: 1.15, height: 3.3 },
  ...{ wall: LIGHT_PAINT.plaster, frame: LIGHT_PAINT.trim },
};

/** The post of concrete south-east of the tower, with an arm: metres east and north, height, and direction. */
const ARM_POST = { at: [4505, 135.6], high: 5.4, turn: 0.53 };

/**
 * The post with the arm and its steps of iron.
 *
 * @param {Object} outer - builder of the house
 */
function raiseArmPost(outer) {
  const { at, high, turn } = ARM_POST;
  const [x, y, z, angle] = LIGHTHOUSE_PLACE;
  const [dx, dy] = [at[0] - x, at[1] - y];
  const [X, Z] = [dx * Math.cos(angle) + dy * Math.sin(angle), dx * Math.sin(angle) - dy * Math.cos(angle)];
  const foot = groundHeight(...at) - z - 0.4;
  const { concrete, iron } = LIGHT_PAINT;
  const [cos, sin] = [Math.cos(turn - angle), Math.sin(turn - angle)];
  outer.box(0.36, high + 0.4, 0.42, concrete, X, foot, Z, 0, turn - angle);
  outer.box(1.05, 0.34, 0.42, concrete, X + cos * 0.35, foot + high + 0.06, Z - sin * 0.35, 0, turn - angle);
  for (let i = 0; i < 12; i++)
    outer.box(0.05, 0.03, 0.34, iron, X - cos * 0.24, foot + 0.9 + i * 0.36, Z + sin * 0.24, 0, turn - angle);
  outer.obstruct(X, Z, 0.4, 0.4);
}

/**
 * Builds the lighthouse station.
 */
export function buildLighthouse() {
  if (!isStanding('BASTOY-034')) return;
  const house = createOpenHouse('bastoy-fyr', LIGHTHOUSE_PLACE, LIGHT_ROOMS, () => true);
  const { outer } = house;
  raiseLightTower(outer);
  raiseKeepersHouse(outer);
  raiseArmPost(outer);
  house.walls(lighthouseWalls());
  furnishLighthouse(house);
  openGallery(house);
  // the steps up from the yard
  const { z1 } = LIGHT_LINK;
  house.floor(4.95, 6.75, z1 - 0.3, z1 + 0.95, 0);
  addFloor({
    ...{ at: house.toGround(5.85, z1 + 1.35), angle: house.angle, half: [0.9, 0.42] },
    ...{ heights: [house.base, house.base - 0.45], along: 'z' },
  });
  // the yard
  addFloor({
    ...{ at: house.toGround(4.6, 7.75), angle: house.angle, half: [1.2, 5.2] },
    ...{ heights: [house.base - 0.27, house.base - 0.27], along: 'x' },
  });
  outer.add(
    new THREE.CylinderGeometry(0.3, 0.34, 0.75, 16),
    paint('#c9cbc6', { metalness: 0.3 }),
    8.4,
    0,
    6.4,
  );
  house.finish();
  const [x, y, z] = LIGHTHOUSE_PLACE;
  const lamp = z + LANTERN.sill + 0.42;
  lightShoreLamp({
    at: [x, y, lamp],
    round: 10,
    dark: [
      [0, 0.9],
      [2, 0.9],
      [4, 0.9],
    ],
  });
}
