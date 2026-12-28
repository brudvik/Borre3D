/**
 * @file What is inside the coaches: benches, luggage racks, lamps, ceiling and notices.
 *
 * The benches follow photos of wooden local coaches (litra Co4c, 1951 and 1954, Norsk Jernbanemuseum): three seats on
 * one side of the aisle and two on the other. The photos are black and white, so the colours are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture } from '../core/building-parts.js';
import { indoorPaint, indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { arch } from './vehicle-parts.js';

/** Name of the lamps in the coaches. */
const LAMPS = 'coach';

/** Height of the floor above the rails, as in coach.js. */
const FLOOR = 1.25;

/** The benches: from and to across the coach, and where one sits. Z is to the right. */
export const BENCHES = [
  { from: 0.12, to: 1.41, seat: 1.08 },
  { from: -1.41, to: -0.48, seat: -1.12 },
];

/** Metres between two benches, as a part of the distance between two pairs of windows. */
const BENCHES_PER_WINDOW = 2;

/**
 * Where the backs of the benches are, along the coach.
 *
 * @param {number} saloon - length of the saloon in metres
 * @param {number} pairs - pairs of windows
 */
export function benchPlaces(saloon, pairs) {
  const gap = saloon / pairs / BENCHES_PER_WINDOW;
  const count = pairs * BENCHES_PER_WINDOW;
  return Array.from({ length: count }, (_, i) => -saloon / 2 + (i + 0.5) * gap).slice(0, -1);
}

/**
 * One bench, with its back towards Skoppum. The backs could be turned, but these are not.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - where the back is
 * @param {{from: number, to: number}} bench - from BENCHES
 */
function addBench(build, X, { from, to }) {
  const hide = indoorPaint(LAMPS, '#6d3d22', { roughness: 0.55 });
  const metal = indoorPaint(LAMPS, '#a9a89f', { metalness: 0.5, roughness: 0.4 });
  const wood = indoorPaint(LAMPS, '#54301a');
  const [middle, width] = [(from + to) / 2, to - from];
  build.box(0.42, 0.12, width, hide, X + 0.24, FLOOR + 0.34, middle);
  build.box(0.4, 0.05, width - 0.04, wood, X + 0.24, FLOOR + 0.29, middle);
  build.box(0.07, 0.56, width, hide, X - 0.02, FLOOR + 0.5, middle, 0, 0, 0.09);
  build.box(0.035, 0.035, width + 0.02, metal, X - 0.055, FLOOR + 1.06, middle);
  const aisle = Math.abs(from) < Math.abs(to) ? from : to;
  build.box(0.035, 1.06, 0.035, metal, X - 0.03, FLOOR, aisle, 0, 0, 0.05);
  build.box(0.035, 0.3, 0.035, metal, X + 0.4, FLOOR, aisle);
  build.box(0.12, 0.035, 0.035, metal, X - 0.05, FLOOR + 1.08, aisle);
}

/**
 * The arched ceiling and the ribs between the windows.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} length - length of the coach
 * @param {number[]} windows - middle of every pair of windows
 */
function addCeiling(build, length, windows) {
  const white = indoorPaint(LAMPS, '#e4e0d2', { side: 2 });
  const profile = arch(1.45, 3.44, 3.86).slice(1);
  const strip = (x0, x1, down, material) => {
    for (let i = 1; i < profile.length; i++) {
      const [[z0, y0], [z1, y1]] = [profile[i - 1], profile[i]];
      build.face(
        material,
        [x0, y0 - down, z0],
        [x0, y1 - down, z1],
        [x1, y1 - down, z1],
        [x1, y0 - down, z0],
      );
    }
  };
  strip(-length / 2 + 0.03, length / 2 - 0.03, 0, white);
  const rib = indoorPaint(LAMPS, '#b9b3a0', { side: 2 });
  const pitch = windows[1] - windows[0];
  for (const X of windows.slice(1)) strip(X - pitch / 2 - 0.025, X - pitch / 2 + 0.025, 0.02, rib);
}

/**
 * The luggage racks above the windows: rods on iron brackets.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} saloon - length of the saloon
 * @param {number[]} windows - middle of every pair of windows
 */
function addRacks(build, saloon, windows) {
  const metal = indoorPaint(LAMPS, '#a9a89f', { metalness: 0.5, roughness: 0.4 });
  const pitch = windows[1] - windows[0];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      build.box(saloon - 0.1, 0.014, 0.014, metal, 0, 3.24 + (i == 5 ? 0.05 : 0), side * (1.4 - i * 0.065));
    for (let i = 0; i <= windows.length; i++) {
      const X = -saloon / 2 + Math.min(saloon - 0.05, Math.max(0.05, i * pitch));
      build.box(0.03, 0.02, 0.36, metal, X, 3.225, side * 1.25);
      build.box(0.03, 0.02, 0.3, metal, X, 3.14, side * 1.32, side * 0.6);
    }
  }
}

/**
 * Notices on the walls between the saloon and the vestibules.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} saloon - length of the saloon
 */
function addNotices(build, saloon) {
  const print = (text, width, height) =>
    indoorPicture(
      LAMPS,
      signTexture(
        text,
        '#e9e4d3',
        '#1f1d1a',
        width,
        height,
        `600 ${height * 0.5}px Arial,sans-serif`,
        '#5a4a38',
      ),
    );
  const notices = [
    [print('Røyking forbudt', 512, 96), 0.62, 0.12, 0.8, 2.72],
    [print('Len Dem ikke ut', 512, 96), 0.62, 0.12, -0.95, 2.72],
    [print('Døren må ikke åpnes i fart', 768, 96), 0.76, 0.095, 0.8, 2.45],
  ];
  for (const end of [-1, 1])
    for (const [material, width, height, Z, Y] of notices)
      build.add(
        new THREE.PlaneGeometry(width, height),
        material,
        end * (saloon / 2 - 0.036),
        Y,
        Z,
        0,
        (-end * Math.PI) / 2,
      );
  // the emergency brake, red, with its little case
  const red = indoorPaint(LAMPS, '#a5281f');
  for (const end of [-1, 1]) {
    build.box(0.05, 0.09, 0.16, red, end * (saloon / 2 - 0.06), 3.24, 0.62);
    build.box(0.03, 0.03, 0.22, red, end * (saloon / 2 - 0.1), 3.2, 0.62);
  }
}

/**
 * Builds everything inside one coach.
 *
 * @param {THREE.Group} group - gets the parts
 * @param {number} length - length of the coach
 * @param {number[]} windows - middle of every pair of windows
 * @param {number} saloon - length of the saloon
 */
export function buildCoachInterior(group, length, windows, saloon) {
  const build = createBuilder(0, 0, 0, 0);
  build.box(length - 0.06, 0.04, 2.92, indoorPaint(LAMPS, '#6a3a2b', { roughness: 0.7 }), 0, FLOOR - 0.04, 0);
  addCeiling(build, length, windows);
  addRacks(build, saloon, windows);
  for (const X of benchPlaces(saloon, windows.length)) for (const bench of BENCHES) addBench(build, X, bench);
  const pipe = indoorPaint(LAMPS, '#8d8a80', { metalness: 0.4 });
  for (const side of [-1, 1])
    build.add(
      new THREE.CylinderGeometry(0.035, 0.035, saloon, 8),
      pipe,
      0,
      FLOOR + 0.12,
      side * 1.38,
      0,
      0,
      Math.PI / 2,
    );
  const brass = indoorPaint(LAMPS, '#a98f56', { metalness: 0.6, roughness: 0.4 });
  const ends = [-1, 1].map((e) => e * (length / 2 - 1.05));
  for (const X of [...windows.filter((_, i) => i % 2 == 0), ...ends]) {
    build.add(new THREE.SphereGeometry(0.1, 14, 10), lampGlobe(LAMPS), X, 3.68, 0);
    build.add(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 12), brass, X, 3.8, 0);
  }
  addNotices(build, saloon);
  build.finish(group);
  for (const part of group.children) part.castShadow = false;
}
