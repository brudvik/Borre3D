/**
 * @file What stands in the navy museum. Each thing belongs to the museum, and the sources tell of it: the model of
 * the frigate «Freia», the figurehead of the frigate «Desideria», a model of the Gokstad ship, a suit of armour
 * from Japan that came in 1886, a piece of a column from Carthage, and a fire basket from Lindesnes. Which of them
 * were on show in 1964, and where, is not known.
 */
import { hangModelShip } from '../../church/rooms/church-angel.js';
import { tube, turned } from '../../church/rooms/church-shapes.js';
import { hangPicture, placeBench, placeTable, standHere } from '../../indoors/furniture.js';
import { boatHull, smallBuilder } from '../boat-shapes.js';
import { buildFigurehead, buildJapaneseArmour } from './museum-figures.js';
import { showOldThings } from './museum-old-things.js';
import { seaPicture, signPicture } from './museum-pictures.js';

/**
 * A rope between white posts, around something that must not be touched.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[][]} posts - X and Z of the posts
 */
function ropeOff(house, posts) {
  const build = house.inner;
  const { floor } = house.look;
  const white = house.paint('#e5e3dc');
  const rope = house.paint('#b39a6b', { roughness: 0.95 });
  posts.forEach(([X, Z], i) => {
    build.add(new THREE.CylinderGeometry(0.015, 0.015, 0.85, 8), white, X, floor + 0.42, Z);
    build.add(new THREE.CylinderGeometry(0.13, 0.14, 0.025, 16), white, X, floor + 0.013, Z);
    const next = posts[i + 1];
    if (!next) return;
    const middle = [(X + next[0]) / 2, floor + 0.55, (Z + next[1]) / 2];
    build.add(
      tube([[X, floor + 0.84, Z], middle, [next[0], floor + 0.84, next[1]]], 0.014, 6, 10),
      rope,
      0,
      0,
      0,
    );
  });
}

/**
 * A case of glass on a base of wood.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn
 * @param {number[]} size - width, depth, height of the base and height of the glass
 */
function showCase(house, [X, Z, turn], [width, depth, base, high]) {
  const { box, block } = standHere(house, X, Z, turn);
  const wood = house.paint('#5a3b25', { roughness: 0.55 });
  const glass = house.paint('#dbe6e8', {
    side: 2,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    roughness: 0.1,
  });
  box(width, base > 0.3 ? 0.14 : base, depth, wood, 0, base > 0.3 ? base - 0.14 : 0, 0);
  if (base > 0.3)
    for (const u of [-1, 1])
      for (const v of [-1, 1]) box(0.06, base, 0.06, wood, u * (width / 2 - 0.05), 0, v * (depth / 2 - 0.05));
  for (const e of [-1, 1]) {
    box(width, high, 0.008, glass, 0, base, e * (depth / 2));
    box(0.008, high, depth, glass, e * (width / 2), base, 0);
    for (const v of [-1, 1]) box(0.03, high, 0.03, wood, e * (width / 2), base, v * (depth / 2));
    box(width + 0.03, 0.03, 0.03, wood, 0, base + high, e * (depth / 2));
    box(0.03, 0.03, depth + 0.03, wood, e * (width / 2), base + high, 0);
  }
  box(width, 0.008, depth, glass, 0, base + high, 0);
  block(width / 2 + 0.2, depth / 2 + 0.2);
}

/**
 * The great model of «Freia» on her oval table.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X and Z
 */
function showFreia(house, [X, Z]) {
  const build = house.inner;
  const { floor } = house.look;
  const oak = house.paint('#8a5c33', { roughness: 0.45 });
  const green = house.paint('#4d5b4b', { roughness: 0.8 });
  const oval = (long, wide, high) => new THREE.CylinderGeometry(1, 1, high, 40).scale(long / 2, 1, wide / 2);
  build.add(oval(3, 0.95, 0.12), oak, X, floor + 0.5, Z);
  build.add(oval(2.86, 0.85, 0.02), green, X, floor + 0.57, Z);
  const leg = [
    [0.05, 0],
    [0.07, 0.05],
    [0.05, 0.1],
    [0.085, 0.2],
    [0.05, 0.3],
    [0.07, 0.34],
    [0.07, 0.45],
  ];
  for (const u of [-1, 1]) for (const v of [-0.3, 0.3]) build.add(turned(leg), oak, X + u, floor, Z + v);
  const colours = { '#a5835a': '#e4dfd2', '#4a3525': '#6e4a2a' };
  const paintOf = (colour, options) => house.paint(colours[colour] ?? colour, options);
  const small = smallBuilder(build, [X, floor + 0.9, Z], { size: 2.35 });
  hangModelShip(small, [0, 0, 0], 0.9, paintOf);
  const sign = signPicture(['Fregatten Freia', 'løp av stabelen 1828'], [256, 128]);
  hangPicture(house, X, Z + 0.49, 0, sign, { width: 0.24, height: 0.12, y: 0.44 });
  ropeOff(house, [
    [X - 1.9, Z + 0.95],
    [X - 0.6, Z + 1.05],
    [X + 0.7, Z + 1.05],
    [X + 1.95, Z + 0.95],
  ]);
  house.block(X, Z, 1.75, 0.95, floor);
}

/**
 * The model of the Gokstad ship on two trestles.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn
 */
function showGokstad(house, [X, Z, turn]) {
  const { floor } = house.look;
  const small = smallBuilder(house.inner, [X, floor, Z], { turn });
  const oak = house.paint('#8c6236', { kind: 2, side: 2, roughness: 0.6 });
  const { hull } = boatHull({ long: 2.7, beam: 0.6, depth: 0.22, rise: 0.5, keel: 0.42, blunt: 2.2 });
  small.add(hull, oak, 0, 0.62, 0);
  for (let i = -5; i <= 5; i++) small.box(0.03, 0.02, 0.5 - Math.abs(i) * 0.03, oak, i * 0.19, 0.76, 0);
  small.add(new THREE.CylinderGeometry(0.02, 0.025, 0.5, 8), oak, 0.1, 0.95, 0);
  small.box(0.5, 0.04, 0.06, oak, 0.1, 0.72, 0);
  for (const u of [-0.75, 0.75]) {
    small.box(0.07, 0.07, 0.5, oak, u, 0.58, 0);
    for (const e of [-1, 1]) small.box(0.05, 0.62, 0.05, oak, u, 0, e * 0.24, e * 0.14);
  }
  const isAcross = Math.abs(Math.sin(turn)) > 0.7;
  house.block(X, Z, isAcross ? 0.5 : 1.45, isAcross ? 1.45 : 0.5, floor);
}

/**
 * Puts everything in the rooms.
 *
 * @param {Object} house - from createOpenHouse, with X from the south-west end of the magazine
 */
export function furnishMuseum(house) {
  const { floor } = house.look;
  showFreia(house, [125.4, -3.6]);
  showGokstad(house, [133.6, 3.4, Math.PI / 2]);
  buildFigurehead(house, [134.7, -4.6, -0.9]);
  ropeOff(house, [
    [132.9, -6.2],
    [132.9, -3.4],
    [135.6, -3],
  ]);
  house.block(134.5, -4.7, 1.3, 1.5, floor);
  showCase(house, [135.3, 0, -Math.PI / 2], [0.95, 0.95, 0.1, 2.05]);
  buildJapaneseArmour(house, [135.3, 0, -Math.PI / 2]);
  showOldThings(house);
  // two models under glass, and a flat case with small things
  for (const [X, Z, size] of [
    [114.4, -5.9, 0.95],
    [118.6, -5.9, 0.85],
  ]) {
    showCase(house, [X, Z, 0], [1.5, 0.6, 0.85, 1.05]);
    hangModelShip(smallBuilder(house.inner, [X, floor + 0.99, Z], { size }), [0, 0, 0], 0.9, house.paint);
  }
  showCase(house, [113.6, -2.1, 0], [1.7, 0.7, 0.8, 0.22]);
  const clay = house.paint('#a5673f', { roughness: 0.9 });
  for (let i = 0; i < 9; i++) {
    const [X, Z] = [112.95 + (i % 5) * 0.33, -2.25 + Math.floor(i / 5) * 0.32];
    house.inner.add(new THREE.SphereGeometry(0.06, 12, 8).scale(1.3, 0.5, 1), clay, X, floor + 0.84, Z);
    house.inner.box(0.06, 0.02, 0.03, clay, X + 0.08, floor + 0.84, Z);
  }
  // the table with the book for the guests
  placeTable(house, 131.9, 5.9, 0, [1.2, 0.6, 0.76], { colour: '#5a3b25' });
  house.inner.box(0.4, 0.03, 0.28, house.paint('#e8e2d0'), 131.9, floor + 0.76, 5.9);
  placeBench(house, 116.9, -0.75, 0, 1.6);
  const frame = (X, Z, turn, seed, width = 0.9) =>
    hangPicture(house, X, Z, turn, seaPicture(seed), {
      width,
      height: width * 0.67,
      y: 1.35,
      frame: '#7d5f33',
    });
  frame(126.5, -6.88, 0, 1, 1.1);
  frame(131.3, -6.88, 0, 2, 1.1);
  frame(123, -6.88, 0, 3, 0.7);
  frame(116.5, -6.88, 0, 4, 1);
  frame(112.1, -6.88, 0, 5, 1.1);
  frame(126.4, 6.88, Math.PI, 6, 1);
  frame(116.9, 6.88, Math.PI, 7, 1.2);
  frame(112.1, 6.88, Math.PI, 8, 0.9);
  for (const [Z, seed] of [
    [-3, 9],
    [-1.4, 10],
    [1.6, 11],
  ])
    frame(107.53, Z, Math.PI / 2, seed, 0.9);
  const name = signPicture(['DESIDERIA'], [512, 96], ['#241d18', '#cfc7b2']);
  hangPicture(house, 133.7, -6.87, 0, name, { width: 1.9, height: 0.28, y: 3.15 });
}
