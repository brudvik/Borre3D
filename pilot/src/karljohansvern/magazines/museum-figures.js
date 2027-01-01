/**
 * @file Two figures in the navy museum: the figurehead of the frigate «Desideria» from 1851, and the armour from
 * Japan that Commander Rosenquist gave in 1886. They are shaped after photos from 2021 on Wikimedia Commons (no
 * known copyright).
 */
import { tube, turned } from '../../church/rooms/church-shapes.js';
import { smallBuilder } from '../boat-shapes.js';

/** An egg-shaped piece with half its length, height and depth. */
const egg = (a, b, c) => new THREE.SphereGeometry(1, 20, 14).scale(a, b, c);

/**
 * «Desideria», a crowned woman in a white robe who leans forward with a sceptre in her raised hand.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn; without a turn she looks towards +Z
 */
export function buildFigurehead(house, [X, Z, turn]) {
  const { floor } = house.look;
  const white = house.paint('#e6e2d6', { side: 2, roughness: 0.6 });
  const gold = house.paint('#b8923c', { metalness: 0.6, roughness: 0.35 });
  const iron = house.paint('#2b2a28', { roughness: 0.7 });
  const figure = smallBuilder(house.inner, [X, floor + 0.3, Z], { size: 1.12, turn, tilt: 0.3 });
  const robe = [
    [0.05, 0],
    [0.24, 0.06],
    [0.33, 0.3],
    [0.33, 0.6],
    [0.28, 0.95],
    [0.21, 1.2],
    [0.2, 1.27],
    [0.25, 1.42],
    [0.27, 1.53],
    [0.24, 1.63],
    [0.1, 1.72],
    [0.075, 1.8],
    [0.075, 1.86],
  ];
  figure.add(turned(robe, 28).scale(1, 1, 0.82), white, 0, 0, 0);
  // the folds of the skirt and of the cloak behind her
  for (let i = 0; i < 18; i++) {
    const t = (i / 18) * 2 * Math.PI;
    const at = (radius, y) => [radius * Math.sin(t), y, radius * 0.82 * Math.cos(t)];
    figure.add(
      tube([at(0.205, 1.22), at(0.29, 0.92), at(0.345, 0.5), at(0.3, 0.1)], 0.026, 5, 10),
      white,
      0,
      0,
      0,
    );
  }
  for (let i = -3; i <= 3; i++) {
    const fold = [
      [i * 0.05, 1.66, -0.16],
      [i * 0.085, 1.1, -0.33],
      [i * 0.12, 0.45, -0.47],
      [i * 0.1, 0.05, -0.36],
    ];
    figure.add(tube(fold, 0.055, 7, 12), white, 0, 0, 0);
  }
  figure.add(egg(0.2, 0.14, 0.12), white, 0, 1.47, 0.11);
  figure.add(
    new THREE.TorusGeometry(0.2, 0.022, 8, 28).rotateX(Math.PI / 2).scale(1, 1, 0.84),
    white,
    0,
    1.26,
    0,
  );
  // the head with curls and a crown
  figure.add(egg(0.1, 0.14, 0.115), white, 0, 1.99, 0.02);
  figure.add(egg(0.018, 0.03, 0.03), white, 0, 1.98, 0.13);
  figure.add(egg(0.117, 0.12, 0.12), white, 0, 2.03, -0.015);
  for (let i = 0; i < 24; i++) {
    const t = Math.PI * 0.38 + (i % 8) * ((Math.PI * 1.24) / 7);
    figure.add(
      egg(0.03, 0.03, 0.03),
      white,
      0.11 * Math.sin(t),
      1.94 + 0.055 * Math.floor(i / 8),
      0.11 * Math.cos(t),
    );
  }
  figure.add(new THREE.TorusGeometry(0.1, 0.014, 8, 24).rotateX(Math.PI / 2), gold, 0, 2.1, 0.01);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    figure.add(
      new THREE.ConeGeometry(0.022, 0.07, 6),
      gold,
      0.1 * Math.sin(t),
      2.145,
      0.01 + 0.1 * Math.cos(t),
    );
  }
  const arm = [
    [0.22, 1.57, 0],
    [0.4, 1.5, 0.16],
    [0.42, 1.68, 0.27],
    [0.38, 1.9, 0.3],
  ];
  figure.add(
    tube(arm, (u) => 0.075 - 0.035 * u, 10, 14),
    white,
    0,
    0,
    0,
  );
  figure.add(egg(0.05, 0.06, 0.05), white, 0.38, 1.94, 0.3);
  figure.add(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 10), gold, 0.38, 2.05, 0.3);
  figure.add(egg(0.045, 0.075, 0.045), gold, 0.38, 2.4, 0.3);
  const other = [
    [-0.22, 1.57, 0],
    [-0.35, 1.32, 0.02],
    [-0.24, 1.12, 0.16],
  ];
  figure.add(
    tube(other, (u) => 0.072 - 0.03 * u, 10, 12),
    white,
    0,
    0,
    0,
  );
  for (const e of [-1, 1])
    figure.add(new THREE.TorusGeometry(0.13, 0.06, 10, 24), white, e * 0.1, 0.06, 0.02, 0, Math.PI / 2, 0);
  const stand = smallBuilder(house.inner, [X, floor, Z], { turn });
  stand.box(0.9, 0.12, 0.9, iron, 0, 0, 0);
  stand.box(0.08, 1.5, 0.08, iron, 0, 0.1, -0.32);
}

/**
 * The armour: an iron helmet with a mask, a breast of laced plates, a skirt and guards for the arms and the legs.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number[]} place - X, Z and turn
 */
export function buildJapaneseArmour(house, [X, Z, turn]) {
  const { floor } = house.look;
  const figure = smallBuilder(house.inner, [X, floor + 0.1, Z], { turn });
  const red = house.paint('#6b2f25', { side: 2, roughness: 0.5 });
  const blue = house.paint('#2f3a4b', { side: 2, roughness: 0.8 });
  const mask = house.paint('#8b6248', { roughness: 0.6 });
  const cord = house.paint('#c0a877', { roughness: 0.9 });
  const cloth = house.paint('#7b6c50', { roughness: 0.95 });
  const dark = house.paint('#1f1d1c', { roughness: 0.7 });
  const ring = (y, radius, high, material) =>
    figure.add(
      new THREE.CylinderGeometry(radius * 0.97, radius, high, 20, 1, true).scale(1, 1, 0.75),
      material,
      0,
      y,
      0,
    );
  for (let i = 0; i < 9; i++) ring(0.98 + i * 0.05, 0.21 + 0.004 * i, 0.045, i % 2 ? blue : red);
  for (let i = 0; i < 6; i++) ring(0.7 + i * 0.05, 0.28 - 0.01 * i, 0.045, i % 2 ? blue : red);
  for (const e of [-1, 1]) {
    figure.add(new THREE.CylinderGeometry(0.1, 0.075, 0.45, 12), cloth, e * 0.11, 0.5, 0);
    figure.add(new THREE.CylinderGeometry(0.07, 0.055, 0.26, 12), red, e * 0.11, 0.18, 0);
    figure.add(egg(0.055, 0.05, 0.13), dark, e * 0.11, 0.05, 0.05);
    figure.box(0.15, 0.24, 0.05, blue, e * 0.28, 1.16, 0.02, 0, e * 0.5, e * 0.18);
    const arm = [
      [e * 0.25, 1.38, 0],
      [e * 0.34, 1.1, 0.05],
      [e * 0.3, 0.86, 0.17],
    ];
    figure.add(tube(arm, 0.055, 9, 10), cloth, 0, 0, 0);
    figure.add(egg(0.045, 0.05, 0.05), mask, e * 0.3, 0.82, 0.19);
  }
  figure.add(egg(0.095, 0.125, 0.1), mask, 0, 1.58, 0.01);
  figure.add(egg(0.02, 0.02, 0.035), mask, 0, 1.58, 0.11);
  const helmet = new THREE.SphereGeometry(0.15, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  figure.add(helmet, red, 0, 1.63, 0);
  for (let i = 0; i < 4; i++) {
    const guard = new THREE.CylinderGeometry(
      0.15 + i * 0.022,
      0.165 + i * 0.022,
      0.05,
      20,
      1,
      true,
      Math.PI * 0.3,
      Math.PI * 1.4,
    );
    figure.add(guard, i % 2 ? red : blue, 0, 1.61 - i * 0.043, 0);
  }
  const knot = [
    [-0.09, 1.6, 0.06],
    [0, 1.44, 0.13],
    [0.09, 1.6, 0.06],
  ];
  figure.add(tube(knot, 0.014, 6, 10), cord, 0, 0, 0);
  figure.box(0.03, 0.2, 0.02, cord, 0, 1.24, 0.17);
}
