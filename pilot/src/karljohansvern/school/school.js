/**
 * @file The school of the navy, from 1862: walls of brick with flat arches, roofs of slate, the relief over the door,
 * and the iron fence. The sources are in `docs/SOURCES-KARLJOHANSVERN.md`.
 */
import { createBuilder } from '../../core/builder.js';
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { archRing, brickWall } from '../brick-walls.js';
import { alongWall, roofPiece } from '../gothic-walls.js';
import {
  SCHOOL_AT,
  NAVY_SCHOOL_BLOCKS,
  SCHOOL_CHIMNEYS,
  NAVY_SCHOOL_ROOFS,
  NAVY_SCHOOL_WALLS,
  schoolLooks,
} from './school-plan.js';

/** How far the roofs stand out. */
const SLATE_OUT = 0.4;

/** The fence in front: corners in X and Z. */
const SCHOOL_FENCE = [
  [
    [-25, 24.6],
    [22.6, 24.6],
    [22.6, 21.2],
  ],
  [
    [22.9, 8.6],
    [22.9, -8],
  ],
];

/**
 * Builds one wall with its windows, arches and courses of brick.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from schoolLooks
 * @param {Object} wall - one of NAVY_SCHOOL_WALLS
 */
function buildSchoolWall(build, looks, { from, to, high, gable, windows, bands }) {
  const corners = [from, to];
  const along = alongWall(build, ...corners);
  const long = along.length;
  const outline = gable && [
    [0, -1],
    [0, high],
    [long / 2, gable],
    [long, high],
    [long, -1],
  ];
  brickWall(build, corners, outline ? { outline } : { low: -1, high }, windows, looks);
  for (const window of windows) {
    if (window.kind == 'bare') continue;
    archRing(build, corners, { ...window, low: window.spring - 0.15 }, 0.24, 0.05, looks.ring);
    if (window.isRelief) hangRelief(along, looks, window);
  }
  const course = (y, tall, out, material) => {
    const geometry = new THREE.BoxGeometry(long + 0.1, tall, out * 2);
    along.add(geometry.translate(long / 2, y + tall / 2, 0), material);
  };
  course(-0.5, 0.95, 0.07, looks.plinth);
  for (const y of bands) course(y, 0.16, 0.06, looks.ring);
  if (!gable) return course(high - 0.3, 0.2, 0.12, looks.ring);
  // the edge of the gable
  const tilt = Math.atan((gable - high) / (long / 2));
  for (const e of [-1, 1]) {
    const edge = new THREE.BoxGeometry(Math.hypot(long / 2, gable - high) + 0.4, 0.2, 0.34);
    edge.rotateZ(-e * tilt).translate(long / 2 + (e * long) / 4, (high + gable) / 2 - 0.02, 0.05);
    along.add(edge, looks.ring);
  }
}

/**
 * The relief over the door, with the letters of the corps and an anchor.
 *
 * @param {Object} along - from alongWall
 * @param {Object} looks - from schoolLooks
 * @param {Object} niche - the opening it is in
 */
function hangRelief(along, looks, { at, half, low, top }) {
  const map = canvasTexture(128, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#c0836f';
    c.font = '700 52px Georgia,serif';
    c.textAlign = 'center';
    c.fillText('SMC', w / 2, 74);
    c.lineWidth = 9;
    c.beginPath();
    c.arc(w / 2, 108, 10, 0, 7);
    c.moveTo(w / 2, 118);
    c.lineTo(w / 2, 222);
    c.moveTo(w / 2 - 26, 136);
    c.lineTo(w / 2 + 26, 136);
    c.moveTo(w / 2 - 40, 186);
    c.quadraticCurveTo(w / 2, 246, w / 2 + 40, 186);
    c.stroke();
  });
  const [wide, tall] = [half * 2 - 0.12, top - low - 0.3];
  const middle = low + tall / 2 + 0.06;
  along.add(new THREE.BoxGeometry(wide, tall, 0.05).translate(at, middle, -0.06), looks.relief);
  const letters = standardMaterial({ map, alphaTest: 0.5, roughness: 0.8 });
  along.add(new THREE.PlaneGeometry(wide, tall).translate(at, middle, -0.03), letters);
}

/**
 * Lays one roof with its eaves.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from schoolLooks
 * @param {Object} roof - one of NAVY_SCHOOL_ROOFS
 */
function laySchoolRoof(build, looks, { x, z, high, ridge, along, hips }) {
  const isLong = along == 'x';
  const [u, v] = isLong ? [x, z] : [z, x];
  const half = (v[1] - v[0]) / 2;
  const middle = (v[0] + v[1]) / 2;
  const foot = high - (SLATE_OUT * (ridge - high)) / half;
  const [out0, out1] = hips.map((hip) => (hip ? SLATE_OUT : 0.12));
  const [low0, low1] = [u[0] - out0, u[1] + out1];
  const [top0, top1] = [hips[0] ? u[0] + hips[0] : low0, hips[1] ? u[1] - hips[1] : low1];
  const at = (a, y, b) => (isLong ? [a, y + 0.08, b] : [b, y + 0.08, a]);
  for (const e of [-1, 1]) {
    const edge = middle + e * (half + SLATE_OUT);
    roofPiece(build, looks.slate, [
      at(low0, foot, edge),
      at(low1, foot, edge),
      at(top1, ridge, middle),
      at(top0, ridge, middle),
    ]);
    const size = [low1 - low0, 0.14, 0.16];
    const place = at((low0 + low1) / 2, foot - 0.2, edge);
    build.box(...(isLong ? size : size.reverse()), looks.eaves, ...place);
  }
  hips.forEach((hip, i) => {
    if (!hip) return;
    const end = i ? low1 : low0;
    const wide = half + SLATE_OUT;
    const top = i ? top1 : top0;
    roofPiece(build, looks.slate, [
      at(end, foot, middle - wide),
      at(end, foot, middle + wide),
      at(top, ridge, middle),
    ]);
    const size = [0.16, 0.14, wide * 2];
    build.box(...(isLong ? size : size.reverse()), looks.eaves, ...at(end, foot - 0.2, middle));
  });
}

/**
 * Sets up the iron fence on its low edge of granite.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from schoolLooks
 */
function fenceSchool(build, looks) {
  for (const line of SCHOOL_FENCE)
    for (let i = 1; i < line.length; i++) {
      const [[x0, z0], [x1, z1]] = [line[i - 1], line[i]];
      const long = Math.hypot(x1 - x0, z1 - z0);
      const isLong = Math.abs(x1 - x0) > 0.1;
      const [X, Z] = [(x0 + x1) / 2, (z0 + z1) / 2];
      const rail = (y, tall, wide, material) =>
        build.box(isLong ? long : wide, tall, isLong ? wide : long, material, X, y, Z);
      rail(-0.3, 0.42, 0.24, looks.plinth);
      for (const y of [0.25, 0.92]) rail(y, 0.035, 0.03, looks.iron);
      const count = Math.round(long / 0.16);
      for (let k = 0; k <= count; k++) {
        const share = k / count;
        const wide = k % 14 ? 0.018 : 0.045;
        const tall = k % 14 ? 0.98 : 1.1;
        build.box(wide, tall, wide, looks.iron, x0 + (x1 - x0) * share, 0.1, z0 + (z1 - z0) * share);
      }
      build.obstruct(X, Z, isLong ? long / 2 : 0.1, isLong ? 0.1 : long / 2, -0.5, 1.1);
    }
}

/**
 * Builds the school.
 */
export function buildNavySchool() {
  const [x, y] = SCHOOL_AT;
  const build = createBuilder(x, y, groundHeight(x + 20, y - 25) + 0.05, 0);
  const looks = schoolLooks();
  for (const wall of NAVY_SCHOOL_WALLS) buildSchoolWall(build, looks, wall);
  for (const roof of NAVY_SCHOOL_ROOFS) laySchoolRoof(build, looks, roof);
  // the flat roof in the middle, and the gable above the lower roof to the west
  build.box(9.6, 0.18, 17.5, looks.slate, 15.1, 8.85, 0.2);
  build.face(looks.brick, [-10.7, 9, 20.7], [-10.7, 12.6, 14.85], [-10.7, 9, 9]);
  for (const [X, Z, top, half] of SCHOOL_CHIMNEYS) {
    build.box(half * 2, 4, half * 2, looks.brick, X, top - 4, Z);
    build.box(half * 2 + 0.16, 0.24, half * 2 + 0.16, looks.ring, X, top - 0.3, Z);
  }
  // the door to the east, its steps and the railings
  build.box(0.06, 2.2, 1.2, looks.sill, 22.74, 0.9, 14.85);
  build.box(0.05, 0.8, 0.7, looks.eaves, 22.78, 2.1, 14.85);
  for (let i = 0; i < 5; i++)
    build.box(1.3 + i * 0.3, 0.18, 1.7, looks.plinth, 23.65 + i * 0.15, 0.72 - i * 0.18, 14.85);
  for (const s of [-1, 1]) {
    for (const y of [1.15, 1.75]) build.box(1.3, 0.035, 0.035, looks.iron, 23.7, y, 14.85 + s * 0.8);
    for (const X of [23.1, 23.7, 24.3]) build.box(0.035, 1, 0.035, looks.iron, X, 0.8, 14.85 + s * 0.8);
  }
  build.obstruct(23.9, 14.85, 0.9, 0.9, -1, 0.9);
  for (const [X0, X1, Z0, Z1, high] of NAVY_SCHOOL_BLOCKS)
    build.obstruct((X0 + X1) / 2, (Z0 + Z1) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, -1, high);
  fenceSchool(build, looks);
  build.finish();
}
