/**
 * @file The stairs to the pulpit, and the board with hymn numbers above them.
 */
import { canvasTexture } from '../../core/materials.js';
import { churchMaterial, churchPaint, churchPicture, gilding, paintedMarble } from './church-paint.js';
import { marbleSides } from './church-panels.js';
import { NAVE } from './church-plan.js';
import { flatWall, turned } from './church-shapes.js';

/** The middle of the pulpit, from its middle to a side, and its lower and upper edge. */
export const PULPIT = { X: 7.05, Z: 4.5, reach: 0.58, low: 1.0, high: 2.2 };

/**
 * The stairs along the east wall, from the arch up to the pulpit.
 *
 * @param {Object} build - builder from createBuilder
 */
export function buildPulpitStairs(build) {
  const [red, dark] = [churchPaint('red', { side: 2 }), churchPaint('dark')];
  const deep = churchPaint('#4a1f22', { side: 2 });
  const [from, to, X] = [2.32, 4.12, 7.42];
  const floor = NAVE.floor + 0.08;
  const rise = PULPIT.low - floor;
  const steps = 6;
  for (let i = 0; i < steps; i++) {
    const depth = (to - from) / steps;
    const top = floor + ((i + 1) * rise) / steps;
    build.box(
      NAVE.east - X,
      0.05,
      depth + 0.02,
      churchPaint('floor'),
      (X + NAVE.east) / 2,
      top - 0.05,
      from + (i + 0.5) * depth,
    );
  }
  // the side towards the pews is parallel to the steps
  const low = (Z) => floor + ((Z - from) / (to - from)) * rise;
  const strip = (a, b, y0, y1) => [
    [a, low(a) + y0],
    [b, low(b) + y0],
    [b, low(b) + y1],
    [a, low(a) + y1],
  ];
  build.add(
    flatWall('g', X, [[from, floor], [to, floor + 0.62], ...strip(from, to, 0, 1.05).slice(2)]),
    marbleSides('slant'),
    0,
    0,
    0,
  );
  const third = (to - from) / 3;
  for (let i = 0; i < 3; i++) {
    const [a, b] = [from + i * third + 0.07, from + (i + 1) * third - 0.05];
    build.add(flatWall('g', X - 0.012, strip(a, b, i ? 0.02 : 0.1, 0.66)), gilding(), 0, 0, 0);
    build.add(flatWall('g', X - 0.02, strip(a + 0.018, b - 0.018, i ? 0.04 : 0.12, 0.64)), deep, 0, 0, 0);
    build.add(flatWall('g', X - 0.012, strip(a, b, 0.72, 0.95)), gilding(), 0, 0, 0);
    const picture = flatWall('g', X - 0.02, strip(a + 0.015, b - 0.015, 0.735, 0.935));
    const { position, uv } = picture.attributes;
    for (let k = 0; k < uv.count; k++) {
      const Z = position.getZ(k);
      uv.setXY(k, 0.04 + 0.9 * ((Z - a) / (b - a)), 0.12 + ((position.getY(k) - low(Z) - 0.735) / 0.2) * 0.8);
    }
    build.add(picture, churchPicture('pulpit-stairs', { side: 2 }), 0, 0, 0);
  }
  const slope = Math.atan2(rise, to - from);
  build.box(
    0.12,
    0.06,
    Math.hypot(to - from, rise),
    dark,
    X,
    floor + rise / 2 + 1.05,
    (from + to) / 2,
    -slope,
  );
  for (const at of [X, NAVE.east - 0.12]) {
    build.box(0.09, 1.1, 0.09, paintedMarble('slant'), at, floor, from - 0.05);
    build.box(0.16, 0.05, 0.16, dark, at, floor + 1.1, from - 0.05);
    build.box(0.12, 0.05, 0.12, red, at, floor + 0.55, from - 0.05);
  }
}

/**
 * The board that shows which hymns are sung.
 *
 * @param {Object} build - builder from createBuilder
 */
export function hangHymnBoard(build) {
  const map = canvasTexture(256, 340, (c, w, h) => {
    c.fillStyle = '#2b2422';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#c3a267';
    c.textAlign = 'center';
    c.font = '600 21px Georgia, serif';
    c.fillText('FØR', w * 0.26, 28);
    c.fillText('PREDIKEN', w * 0.5, 28, 96);
    c.fillText('EFTER', w * 0.79, 28);
    c.fillRect(w / 2 - 1, 44, 2, h - 60);
    c.fillStyle = '#e9e4d6';
    c.font = '700 40px Georgia, serif';
    ['268', '409', '23'].forEach((number, i) => c.fillText(number, w * 0.26, 96 + i * 58));
    ['651', '320', '43'].forEach((number, i) => c.fillText(number, w * 0.75, 96 + i * 58));
  });
  const [X, Z, y] = [NAVE.east - 0.04, 2.78, 2.12];
  const dark = churchPaint('#2b2422', { side: 2 });
  build.box(0.05, 1.0, 0.76, dark, X, y, Z);
  build.add(
    new THREE.PlaneGeometry(0.72, 0.96),
    churchMaterial({ map }),
    X - 0.028,
    y + 0.5,
    Z,
    0,
    -Math.PI / 2,
  );
  build.box(0.1, 0.05, 0.86, dark, X, y + 1, Z);
  // a broken pediment with a small urn
  for (const e of [-1, 1])
    build.add(
      flatWall('g', X - 0.03, [
        [Z + e * 0.42, y + 1.05],
        [Z + e * 0.08, y + 1.05],
        [Z + e * 0.09, y + 1.3],
        [Z + e * 0.17, y + 1.27],
        [Z + e * 0.27, y + 1.13],
      ]),
      dark,
      0,
      0,
      0,
    );
  const urn = [
    [0.03, 0],
    [0.02, 0.05],
    [0.05, 0.12],
    [0.02, 0.17],
    [0, 0.24],
  ];
  build.add(turned(urn), gilding(), X - 0.03, y + 1.05, Z);
}
