/**
 * @file The chandeliers of brass, and candles with a flame.
 */
import { MOST_LAMPS, churchUniforms } from '../../shading/church-light.js';
import { churchBrass, churchMaterial, churchPaint } from './church-paint.js';
import { NAVE } from './church-plan.js';
import { tube, turned } from './church-shapes.js';

/** The flames. */
let flameMaterial = null;

/** The number of lamps so far. */
let lampCount = 0;

/**
 * Lets a lamp shine on the room.
 *
 * @param {number[]} place - X, height and Z
 * @param {number} strength - 1 is a small chandelier
 */
export function shine(place, strength) {
  if (lampCount == MOST_LAMPS) throw new Error('Too many lamps in the church');
  churchUniforms.uLamp.value[lampCount++].set(...place, strength);
}

/**
 * Sets how bright the flames look.
 *
 * @param {number} level - 0 is unlit
 */
export function setFlames(level) {
  flameMaterial.emissiveIntensity = level;
}

/** The glowing tips of the candles. */
function flames() {
  // unlit at first, so that the clock does not take it for a lamp of the village
  if (!flameMaterial)
    flameMaterial = churchMaterial({
      color: '#fff2d8',
      emissive: new THREE.Color(1, 0.66, 0.3),
      emissiveIntensity: 0,
    });
  return flameMaterial;
}

/**
 * A flame at the top of a candle.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, height and Z of its middle
 * @param {number} [size] - 1 is a lamp the size of a candle flame
 */
export function flameAt(build, [X, y, Z], size = 1) {
  const geometry = new THREE.SphereGeometry(0.013 * size, 7, 6);
  geometry.scale(1, 2.1, 1);
  build.add(geometry, flames(), X, y, Z);
}

/**
 * A pan with a candle.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, height and Z of the pan
 * @param {number} [height] - of the candle
 */
export function candle(build, [X, y, Z], height = 0.13) {
  const pan = [
    [0.006, -0.03],
    [0.02, -0.02],
    [0.046, 0],
    [0.05, 0.008],
    [0.018, 0.01],
    [0.018, 0.035],
  ];
  build.add(turned(pan, 10), churchBrass(), X, y, Z);
  build.add(
    new THREE.CylinderGeometry(0.0125, 0.0125, height, 8),
    churchPaint('#f0ead8'),
    X,
    y + 0.03 + height / 2,
    Z,
  );
  flameAt(build, [X, y + 0.055 + height, Z]);
}

/**
 * A chandelier with a ball underneath.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - where it hangs along the aisle
 * @param {number} y - middle of the ball
 * @param {{size: number, tiers: number[][], rod: string}} shape - its size, the radius, height and number of arms of
 *   each tier, and what is on the rod: `balls`, `crosses` or `chain`
 */
export function chandelier(build, X, y, { size, tiers, rod }) {
  const brass = churchBrass();
  const top = tiers[tiers.length - 1][1];
  build.add(new THREE.SphereGeometry(0.14 * size, 20, 14), brass, X, y, 0);
  const stem = [
    [0, -0.27],
    [0.03, -0.24],
    [0.014, -0.2],
    [0.045, -0.17],
    [0.02, -0.13],
    [0.05, 0.13],
    [0.028, 0.18],
    [0.055, 0.25],
    [0.025, 0.31],
    [0.05, 0.39],
    [0.022, 0.47],
    [0.045, top + 0.12],
    [0.016, top + 0.2],
    [0.03, top + 0.25],
    [0.008, top + 0.31],
  ];
  build.add(
    turned(
      stem.map(([radius, up]) => [radius * size, up * size]),
      14,
    ),
    brass,
    X,
    y,
    0,
  );
  build.add(new THREE.TorusGeometry(0.035 * size, 0.008, 6, 14), brass, X, y - 0.29 * size, 0);
  for (const [reach, up, count, start] of tiers)
    for (let i = 0; i < count; i++) {
      const turn = ((i + start) / count) * 2 * Math.PI;
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      const at = (away, rise) => [away * size * cos, rise * size, away * size * sin];
      const arm = [
        at(0.03, up),
        at(reach * 0.2, up + 0.09),
        at(reach * 0.42, up + 0.02),
        at(reach * 0.62, up - 0.13),
        at(reach * 0.86, up - 0.13),
        at(reach, up),
      ];
      build.add(tube(arm, 0.0095 * size, 5, 14), brass, X, y, 0);
      // a small scroll on each arm
      build.add(
        new THREE.TorusGeometry(0.035 * size, 0.007 * size, 5, 10),
        brass,
        X + reach * 0.3 * size * cos,
        y + (up - 0.03) * size,
        reach * 0.3 * size * sin,
        0,
        -turn,
      );
      candle(build, [X + reach * size * cos, y + (up + 0.03) * size, reach * size * sin]);
    }
  const from = y + (top + 0.3) * size;
  const iron = churchPaint('#2a2826', { metalness: 0.5, roughness: 0.5 });
  build.box(0.014, NAVE.beams - from, 0.014, iron, X, from, 0);
  for (let at = from + 0.45; at < NAVE.beams - 0.3; at += 0.85) {
    if (rod == 'balls') build.add(new THREE.SphereGeometry(0.035, 10, 8), iron, X, at, 0);
    if (rod == 'crosses') {
      const red = churchPaint('#9a4a35');
      build.box(0.03, 0.26, 0.05, red, X, at - 0.13, 0);
      build.box(0.03, 0.05, 0.17, red, X, at + 0.0, 0);
    }
    if (rod == 'chain') build.add(new THREE.TorusGeometry(0.03, 0.007, 5, 10), iron, X, at, 0);
  }
}
