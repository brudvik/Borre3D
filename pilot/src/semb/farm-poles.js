/**
 * @file Two small things on poles that the photo from 17 September 1956 shows on the farms south of Semb: the
 * transformer beside the barn of Midtre Semb, and the white dovecote by the fence of Søndre Semb.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { groundHeight } from '../core/terrain.js';

/** Where the transformer and the dovecote stand, and the way they look. */
const [TRANSFORMER, DOVECOTE] = [
  [-127.5, 1697.5, 0.95],
  [-27.4, 1550.6, 0.1],
];

/** Tarred poles, the grey iron of the transformer, and white insulators and boards. */
const POLE_PAINT = {
  pole: paint('#4d4035', { kind: 1 }),
  iron: paint('#6f7674', { metalness: 0.3, roughness: 0.55 }),
  white: paint('#ebe8de'),
  dark: paint('#25211d'),
};

/** The transformer on a platform between two poles. */
function raiseTransformer() {
  const [x, y, angle] = TRANSFORMER;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const { pole, iron, white } = POLE_PAINT;
  for (const e of [-1, 1]) {
    build.add(new THREE.CylinderGeometry(0.11, 0.15, 9, 10), pole, e * 0.95, 4, 0);
    // stays that lean against the poles
    build.box(0.1, 4.4, 0.1, pole, e * 0.95, 0, 0.75, -0.34);
    build.obstruct(e * 0.95, 0, 0.25, 0.25);
  }
  for (const v of [-0.3, 0.3]) build.box(2.4, 0.14, 0.1, pole, 0, 3.6, v);
  build.box(2.1, 0.05, 0.9, pole, 0, 3.74, 0);
  build.box(1, 1.15, 0.66, iron, 0, 3.79, 0);
  for (let i = -3; i <= 3; i++) build.box(0.03, 0.9, 0.86, iron, i * 0.13, 3.9, 0);
  for (const y1 of [5.9, 7.3, 8.1]) {
    build.box(2.3, 0.12, 0.12, pole, 0, y1, 0);
    for (const X of [-0.6, 0, 0.6])
      build.add(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 10), white, X, y1 + 0.2, 0);
  }
  for (const X of [-0.3, 0, 0.3])
    build.add(new THREE.CylinderGeometry(0.04, 0.06, 0.26, 10), white, X, 5.06, 0);
  build.finish();
}

/** The dovecote on its pole. */
function raiseDovecote() {
  const [x, y, angle] = DOVECOTE;
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const { white, dark } = POLE_PAINT;
  build.box(0.16, 2.5, 0.16, white, 0, -0.3, 0);
  build.box(1.05, 0.05, 1.05, white, 0, 2.18, 0);
  build.box(0.8, 0.75, 0.8, white, 0, 2.23, 0);
  for (const turn of [0, 1, 2, 3])
    for (const X of [-0.18, 0.18]) {
      const [cos, sin] = [Math.cos((turn * Math.PI) / 2), Math.sin((turn * Math.PI) / 2)];
      for (const y1 of [2.32, 2.64])
        build.box(
          0.13,
          0.17,
          0.02,
          dark,
          cos * X + sin * 0.4,
          y1,
          -sin * X + cos * 0.4,
          0,
          (turn * Math.PI) / 2,
        );
    }
  build.add(new THREE.ConeGeometry(0.85, 0.5, 4), dark, 0, 3.23, 0, 0, Math.PI / 4);
  build.obstruct(0, 0, 0.3, 0.3);
  build.finish();
}

/**
 * Puts up what stands on poles.
 */
export function raiseFarmPoles() {
  raiseTransformer();
  raiseDovecote();
}
