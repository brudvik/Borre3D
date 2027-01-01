/**
 * @file The stairs of Sjømilitære Samfund, up to a landing by the windows, and back up to the first floor. The statue
 * of Tordenskiold stands on the landing, between the two floors, as Borreminne tells.
 */
import { indoorPaint } from '../../core/indoor-light.js';
import { paint } from '../../core/materials.js';
import { hangPicture } from '../../indoors/furniture.js';
import { raiseFigure } from '../../monuments/cast-figures.js';
import { signPicture } from '../magazines/museum-pictures.js';
import { layBar } from '../ships/ship-hull.js';
import { SOCIETY_PLACE, SOCIETY_STAIRS, SOCIETY_STOREYS, SOCIETY_WALL_PAINT } from './society-plan.js';

/** The bronze is smaller than a man: this is assumed from how high the windows behind it are. */
const TORDENSKIOLD_SIZE = 0.68;

/** The height of the box of wood that he stands on. */
const STATUE_BOX = 0.62;

/** Dark brown bronze, that has always stood indoors. */
const INDOOR_BRONZE = paint('#5a4638', {
  ...{ metalness: 0.45, roughness: 0.36, envMapIntensity: 0.9 },
  vertexColors: true,
});

/**
 * A row of banisters with a rail, on the floor or along a flight.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} woods - the paints `white` and `oak`
 * @param {number[]} from - X, height and Z of the foot of the first one
 * @param {number[]} to - of the last one
 */
function layBanisters({ inner }, { white, oak }, from, to) {
  const length = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const count = Math.round(length / 0.13);
  const at = (t) => from.map((value, i) => value + (to[i] - value) * t);
  for (let i = 0; i <= count; i++) {
    const [X, y, Z] = at(i / count);
    inner.box(0.03, 0.86, 0.03, white, X, y, Z);
  }
  const rail = [from, to].map(([X, y, Z]) => [X, y + 0.89, Z]);
  layBar(inner, oak, ...rail, 0.065);
  for (const [X, y, Z] of [from, to]) {
    inner.box(0.12, 1.02, 0.12, white, X, y - 0.05, Z);
    inner.add(new THREE.SphereGeometry(0.075, 12, 8), oak, X, y + 1.03, Z);
  }
}

/**
 * Puts the statue on its box, with the plate that tells who gave it.
 *
 * @param {Object} house - the ground floor
 * @param {number} level - height of the landing
 */
function placeTordenskiold(house, level) {
  const { x0, x1, wall } = SOCIETY_STAIRS;
  const [X, Z] = [(x0 + x1) / 2, wall - 0.46];
  const wood = indoorPaint(house.name, '#8a5a34', { roughness: 0.5 });
  house.inner.box(0.86, STATUE_BOX, 0.76, wood, X, level, Z);
  house.inner.box(0.92, 0.04, 0.82, wood, X, level + STATUE_BOX - 0.02, Z);
  const spot = [...house.toGround(X, Z), SOCIETY_PLACE[2] + level + STATUE_BOX + 0.02];
  // he looks out over the hall, towards the west
  const figure = raiseFigure(
    'peter-tordenskiold',
    spot,
    SOCIETY_PLACE[3] + Math.PI,
    TORDENSKIOLD_SIZE,
    INDOOR_BRONZE,
  );
  house.statue = figure;
  const text = [
    'PETER TORDENSKIOLD',
    'av Anders Svor, 1891',
    'Gave fra skipsreder H. Borthen',
    'Avduket av Kong Olav V',
    '6. desember 1958',
  ];
  const look = { width: 0.44, height: 0.24, y: level + 0.26, frame: '#a98f56' };
  hangPicture(house, X, Z - 0.38, Math.PI, signPicture(text, [352, 192], ['#b39a5c', '#2c2415']), look);
  house.block(X, Z, 0.5, 0.45, level, 2);
}

/**
 * Builds the two flights and the landing, and keeps the visitor from falling.
 *
 * @param {Object[]} storeys - the open houses
 */
export function buildSocietyStairs([ground, upper]) {
  const { x0, x1, wide, foot, landing, wall, steps } = SOCIETY_STAIRS;
  const high = SOCIETY_STOREYS[1].floor;
  const half = high / 2;
  const [rise, deep] = [half / steps, (landing - foot) / steps];
  const woods = {
    white: indoorPaint(ground.name, '#e8e3d5', { roughness: 0.6 }),
    oak: indoorPaint(ground.name, '#6f4c2f', { roughness: 0.45 }),
  };
  const carpet = indoorPaint(ground.name, '#7a2f2c', { roughness: 1 });
  const { inner } = ground;
  const flights = [
    { X: x1 - wide / 2, edge: x1 - wide, low: 0, e: 1 },
    { X: x0 + wide / 2, edge: x0 + wide, low: half, e: -1 },
  ];
  for (const { X, edge, low, e } of flights) {
    const start = e > 0 ? foot : landing;
    for (let i = 0; i < steps; i++) {
      const [y, Z] = [low + (i + 1) * rise, start + e * (i + 0.5) * deep];
      inner.box(wide, 0.035, deep + 0.03, woods.oak, X, y - 0.035, Z - e * 0.01);
      inner.box(wide - 0.04, rise, 0.02, woods.white, X, y - rise, Z - (e * deep) / 2);
      inner.box(0.8, 0.012, deep + 0.035, carpet, X, y, Z - e * 0.01);
      inner.box(0.8, rise, 0.012, carpet, X, y - rise, Z - (e * deep) / 2 - e * 0.014);
      // the panel under the steps, down to the floor
      for (const side of [edge, 2 * X - edge]) inner.box(0.05, y - 0.03, deep, woods.white, side, 0, Z);
    }
    const end = e > 0 ? landing : foot;
    layBanisters(ground, woods, [edge, low + rise, start], [edge, low + half, end]);
    if (e > 0) layBanisters(ground, woods, [x1, rise, foot], [x1, half, landing]);
    ground.floor(
      X - wide / 2,
      X + wide / 2,
      Math.min(start, end),
      Math.max(start, end),
      e > 0 ? low : low + half,
      e > 0 ? low + half : low,
      'z',
    );
    ground.block(edge, (foot + landing) / 2, 0.07, (landing - foot) / 2, low - 0.2, half + 1.3);
  }
  ground.block(x1, (foot + landing) / 2 + 0.2, 0.07, (landing - foot) / 2 - 0.2, 0, half + 1);
  // the landing, and the panel in front of what is below it
  const [X, Z] = [(x0 + x1) / 2, (landing + wall) / 2];
  inner.box(x1 - x0, 0.14, wall - landing, woods.oak, X, half - 0.14, Z);
  inner.box(1.6, 0.012, wall - landing - 0.8, carpet, X, half, landing + 0.35);
  inner.box(x1 - x0, half - 0.14, 0.05, woods.white, X, 0, landing + 0.02);
  inner.box(0.05, half - 0.14, wall - landing, woods.white, x1, 0, Z);
  // the cupboard under the upper flight, with its door
  inner.box(wide, high - 0.3, 0.05, woods.white, x0 + wide / 2, 0, foot + 0.03);
  inner.box(0.82, 2, 0.03, woods.white, x0 + wide / 2, 0.02, foot - 0.01);
  for (const y of [0.16, 1.1]) inner.box(0.56, 0.78, 0.02, woods.white, x0 + wide / 2, y, foot - 0.025);
  ground.block(x0 + wide / 2, foot + 0.05, wide / 2, 0.1, 0, 2.15);
  ground.floor(x0, x1, landing, wall, half);
  ground.block(X, landing + 0.05, (x1 - x0) / 2 - wide, 0.1, 0, half - 0.5);
  layBanisters(ground, woods, [x0 + wide, half, landing], [x1 - wide, half, landing]);
  ground.block(X, landing, (x1 - x0) / 2 - wide, 0.08, half, 1.3);
  layBanisters(ground, woods, [x1, half, landing], [x1, half, wall - 0.1]);
  ground.block(x1, Z, 0.08, (wall - landing) / 2, half, 1.3);
  // around the hole in the floor above
  layBanisters(upper, woods, [x0 + wide, high, foot], [x1, high, foot]);
  layBanisters(upper, woods, [x1, high, foot], [x1, high, wall - 0.05]);
  upper.block((x0 + wide + x1) / 2, foot, (x1 - x0 - wide) / 2, 0.08, high, 1.5);
  upper.block(x1, (foot + wall) / 2, 0.08, (wall - foot) / 2, high, 1.5);
  const edge = high - SOCIETY_STOREYS[0].room;
  inner.box(x1 - x0, edge, 0.04, woods.white, X, high - edge, foot - 0.02);
  inner.box(0.04, edge, wall - foot, woods.white, x1 + 0.02, high - edge, (foot + wall) / 2);
  // the walls behind the gap between the storeys, where one sees both at once
  const wallPaint = indoorPaint(ground.name, SOCIETY_WALL_PAINT);
  inner.box(x1 - x0 + 0.1, edge + 0.1, 0.03, wallPaint, X, high - edge - 0.05, wall - 0.035);
  inner.box(0.03, edge + 0.1, wall - foot, wallPaint, x0 - 0.02, high - edge - 0.05, (foot + wall) / 2);
  placeTordenskiold(ground, half);
}
