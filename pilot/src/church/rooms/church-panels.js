/**
 * @file Marbled columns and panels, as on the galleries.
 */
import { churchPaint, gilding, paintedMarble } from './church-paint.js';
import { GALLERY } from './church-plan.js';
import { flatWall, reveal, turned } from './church-shapes.js';

/**
 * A column with an Ionic capital, from the floor up to the gallery.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - where it stands along the church
 * @param {number} Z - where it stands across the church
 * @param {number} floor - height of the floor
 * @param {number} [radius] - its thickness
 */
export function ionicColumn(build, X, Z, floor, radius = 0.17) {
  const top = GALLERY.under;
  const height = top - floor;
  const [green, gold] = [churchPaint('green'), gilding()];
  const shaft = turned(
    [
      [radius, 0.12],
      [radius, height * 0.4],
      [radius * 0.84, height - 0.2],
    ],
    20,
  );
  const { uv } = shaft.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * height);
  build.add(shaft, paintedMarble('column'), X, floor, Z);
  build.box(radius * 2.7, 0.07, radius * 2.7, green, X, floor, Z);
  const base = [
    [radius * 1.3, 0.06],
    [radius * 1.3, 0.1],
    [radius, 0.14],
  ];
  build.add(turned(base, 18), green, X, floor, Z);
  build.add(new THREE.CylinderGeometry(radius * 0.95, radius * 0.86, 0.1, 18), green, X, top - 0.16, Z);
  build.box(radius * 2.5, 0.05, radius * 2.5, green, X, top - 0.05, Z);
  // the scrolls stand out at the four corners
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const turn = Math.atan2(a, b) + Math.PI / 2;
      const [sx, sz] = [X + a * radius * 1.02, Z + b * radius * 1.02];
      build.add(
        new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14),
        green,
        sx,
        top - 0.115,
        sz,
        Math.PI / 2,
        0,
        turn,
      );
      build.add(
        new THREE.TorusGeometry(0.058, 0.014, 6, 14),
        gold,
        sx,
        top - 0.115,
        sz,
        0,
        turn - Math.PI / 2,
      );
      build.add(new THREE.SphereGeometry(0.03, 8, 6), gold, sx, top - 0.115, sz);
    }
}

/**
 * The outline of a marbled panel with notched corners, or with sides that bulge.
 *
 * @param {number} middle - its middle along the wall
 * @param {number} width - width
 * @param {number} low - lower edge
 * @param {number} high - upper edge
 * @param {number} bulge - how far the sides bulge, or 0
 */
function panelOutline(middle, width, low, high, bulge) {
  const [half, n] = [width / 2, 0.055];
  if (!bulge) {
    const right = [
      [half - n, low],
      [half - n, low + n],
      [half, low + n],
      [half, high - n],
      [half - n, high - n],
      [half - n, high],
    ];
    const left = right.map(([u, y]) => [-u, y]).reverse();
    return [...right, ...left].map(([u, y]) => [middle + u, y]);
  }
  const points = [];
  for (const e of [1, -1])
    for (let i = 0; i <= 10; i++) {
      const y = e > 0 ? low + ((high - low) * i) / 10 : high - ((high - low) * i) / 10;
      points.push([middle + e * (half + bulge * Math.sin((Math.PI * i) / 10)), y]);
    }
  return points;
}

/**
 * A marbled panel with a carved frame.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` along X, and `g` along Z
 * @param {number} at - face of the wood behind it
 * @param {number} out - 1 or -1: the direction it faces
 * @param {number[]} panel - middle, width, lower and upper edge, and how much its sides bulge
 */
export function marblePanel(build, side, at, out, [middle, width, low, high, bulge = 0]) {
  const face = (outline, depth, material) =>
    build.add(flatWall(side, at + out * depth, outline), material, 0, 0, 0);
  const outer = panelOutline(middle, width, low, high, bulge);
  const inner = panelOutline(middle, width - 0.13, low + 0.065, high - 0.065, bulge * 0.95);
  build.add(reveal(side, at, outer, at + out * 0.035, outer), churchPaint('green', { side: 2 }), 0, 0, 0);
  const frame = marbleSides('carved');
  build.add(reveal(side, at + out * 0.035, outer, at + out * 0.018, inner), frame, 0, 0, 0);
  face(inner, 0.018, marbleSides('white'));
}

/**
 * Painted marble that is seen from both sides.
 *
 * @param {string} kind - as in paintedMarble
 */
export function marbleSides(kind) {
  const material = paintedMarble(kind);
  material.side = THREE.DoubleSide;
  return material;
}
