/**
 * @file The wooden coaches of the train: a hollow body with windows, and doors that open.
 *
 * From photos of the last regular passenger train in 1967. In the coordinates of a coach, X is towards Horten when the
 * coach stands on the line, Z is to the right, and heights are above the rails.
 */
import { createBuilder } from '../core/builder.js';
import { indoorPaint } from '../core/indoor-light.js';
import { paint } from '../core/materials.js';
import { openWall, oneWayPane } from '../core/open-walls.js';
import { clearGlass } from '../core/clear-glass.js';
import { coachGlassOptions } from '../shading/coach-interior.js';
import { buildCoachInterior } from './coach-seats.js';
import { arch, extrudeProfile } from './vehicle-parts.js';

/** Half the width of a coach in metres. */
export const COACH_HALF_WIDTH = 1.5;

/** Height of the floor above the rails. */
export const COACH_FLOOR = 1.25;

/** Metres from the end of a coach to the middle of the side doors, and to the wall of the saloon. */
export const COACH_ENDS = { door: 1.05, saloon: 2.1 };

/** Lower and upper edge of the windows, and half the width of a pair of panes. */
const WINDOW = { sill: 2.11, top: 3.09, half: 0.5 };

/** Lower and upper edge of the doors, and half their width. */
const SIDE_DOOR = { sill: 1.25, top: 3.25, half: 0.37 };

/** Lower and upper edge of the walls. */
const WALL = { bottom: 1.2, top: 3.46 };

/** Name of the lamps in the coaches. */
export const COACH_LAMPS = 'coach';

/**
 * Middle of every pair of windows along the saloon.
 *
 * @param {number} length - length of the coach in metres
 * @param {number} count - pairs of windows
 */
function windowPlaces(length, count) {
  const saloon = length - 2 * COACH_ENDS.saloon;
  return Array.from({ length: count }, (_, i) => -saloon / 2 + ((i + 0.5) * saloon) / count);
}

/**
 * One long wall, with windows and door openings: boards outside, and panels inside.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 1 for the right wall and -1 for the left one
 * @param {{length: number, windows: number[], boards: THREE.Material, trim: THREE.Material}} coach - what it is made of
 * @param {THREE.Material} glass - glass of the saloon
 */
function addSideWall(build, side, { length, windows, boards, trim }, glass) {
  const at = side * COACH_HALF_WIDTH;
  const openings = windows.map((X) => [X - WINDOW.half, X + WINDOW.half, WINDOW.sill, WINDOW.top]);
  const doors = [-1, 1].map((e) => e * (length / 2 - COACH_ENDS.door));
  for (const X of doors)
    openings.push([X - SIDE_DOOR.half, X + SIDE_DOOR.half, SIDE_DOOR.sill, SIDE_DOOR.top]);
  const wall = { side: 'l', at, from: -length / 2, to: length / 2, openings };
  openWall(build, { ...wall, ...WALL }, [{ material: boards, thickness: 0.04, offset: -side * 0.02 }]);
  const [lower, upper] = [indoorPaint(COACH_LAMPS, '#6b4022'), indoorPaint(COACH_LAMPS, '#d3cbb0')];
  const cut = (from, to) => openings.map(([a, b, y0, y1]) => [a, b, Math.max(from, y0), Math.min(to, y1)]);
  const lining = (material) => [{ material, thickness: 0.02, offset: -side * 0.055 }];
  const parts = { bottom: WALL.bottom, middle: 2.05, top: WALL.top };
  const isDoor = ([, , y0]) => y0 < parts.middle;
  openWall(
    build,
    {
      ...wall,
      bottom: parts.bottom,
      top: parts.middle,
      openings: cut(parts.bottom, parts.middle).filter(isDoor),
    },
    lining(lower),
  );
  openWall(
    build,
    { ...wall, bottom: parts.middle, top: parts.top, openings: cut(parts.middle, 9) },
    lining(upper),
  );
  const bar = (w, h, d, X, Y, o, material) => build.box(w, h, d, material, X, Y, at + side * o);
  const inner = indoorPaint(COACH_LAMPS, '#5d3519');
  for (const X of windows)
    for (const [o, material, d] of [
      [0.012, trim, 0.05],
      [-0.07, inner, 0.03],
    ]) {
      for (const e of [-1, 1]) bar(0.08, 1.14, d, X + e * 0.52, 2.03, o, material);
      bar(1.12, 0.08, d, X, 2.03, o, material);
      bar(1.12, 0.08, d, X, WINDOW.top, o, material);
      bar(0.07, 0.98, d, X, WINDOW.sill, o, material);
      bar(1, 0.03, d, X, 2.82, o, material);
    }
  for (const X of windows)
    for (const k of [-0.265, 0.265])
      oneWayPane(build, 'l', X + k, WINDOW.sill, [0.47, 0.98], at + side * 0.02, side, glass);
}

/**
 * One end wall with its door opening, and the wall between the vestibule and the saloon.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} end - 1 for the end towards Horten, and -1 for the other
 * @param {{length: number, boards: THREE.Material, trim: THREE.Material}} coach - what it is made of
 * @param {boolean} isOpen - can one walk on to the next coach?
 */
function addEndWalls(build, end, { length, boards, trim }, isOpen) {
  const cream = indoorPaint(COACH_LAMPS, '#d3cbb0');
  const brown = indoorPaint(COACH_LAMPS, '#6b4022');
  const at = end * (length / 2);
  const across = { side: 'g', from: -COACH_HALF_WIDTH + 0.03, to: COACH_HALF_WIDTH - 0.03, ...WALL };
  const opening = [-0.36, 0.36, SIDE_DOOR.sill, 3.2];
  openWall(build, { ...across, at, openings: [opening] }, [
    { material: boards, thickness: 0.04, offset: -end * 0.02 },
    { material: cream, thickness: 0.02, offset: -end * 0.05 },
  ]);
  const gable = arch(1.44, WALL.top, 3.9);
  extrudeProfile(build, gable, at - 0.02, at + 0.02, boards);
  extrudeProfile(build, gable, at - end * 0.05 - 0.02, at - end * 0.05 + 0.02, cream);
  if (!isOpen) {
    build.box(0.05, 1.98, 0.72, boards, at, SIDE_DOOR.sill, 0);
    build.box(0.03, 1.98, 0.72, brown, at - end * 0.04, SIDE_DOOR.sill, 0);
    build.box(0.04, 0.8, 0.5, vestibuleGlass.material, at + end * 0.03, 2.25, 0);
  }
  for (const Z of [-0.4, 0.4]) build.box(0.09, 2.05, 0.08, trim, at + end * 0.03, 1.24, Z);
  build.box(0.5, 0.06, 1.1, paint('#23221f'), at + end * 0.25, 1.14, 0);
  const inner = end * (length / 2 - COACH_ENDS.saloon);
  const passage = [-0.48, 0.12, SIDE_DOOR.sill, 3.2];
  for (const [bottom, top, material, cutFrom] of [
    [WALL.bottom, 2.05, brown, SIDE_DOOR.sill],
    [2.05, WALL.top, cream, 2.05],
  ])
    openWall(
      build,
      {
        ...across,
        at: inner,
        bottom,
        top,
        openings: [[passage[0], passage[1], cutFrom, Math.min(top, 3.2)]],
      },
      [{ material, thickness: 0.06, offset: 0 }],
    );
  extrudeProfile(build, arch(1.44, WALL.top, 3.88), inner - 0.03, inner + 0.03, cream);
}

/** Glass in the doors: nothing behind it but the vestibule. */
export const vestibuleGlass = clearGlass(0.5);

/**
 * One door in the side of a coach, which turns on its hinges.
 *
 * @param {THREE.Group} group - the coach
 * @param {number} X - middle of the door
 * @param {number} side - 1 for the right side and -1 for the left one
 * @param {THREE.Material} boards - boards outside
 * @returns {{leaf: THREE.Group, side: number, swing: number}}
 */
function addSideDoor(group, X, side, boards) {
  const end = Math.sign(X);
  const leaf = new THREE.Group();
  const build = createBuilder(0, 0, 0, 0);
  const width = 2 * SIDE_DOOR.half - 0.02;
  // the hinge is on the side towards the end of the coach, and the leaf lies on the other side of it
  const [from, to] = end > 0 ? [-width, 0] : [0, width];
  const middle = (from + to) / 2;
  const glazed = [middle - 0.24, middle + 0.24, 0.95, 1.8];
  openWall(build, { side: 'l', at: 0, from, to, bottom: 0, top: 1.98, openings: [glazed] }, [
    { material: boards, thickness: 0.03, offset: side * 0.01 },
    { material: indoorPaint(COACH_LAMPS, '#6b4022'), thickness: 0.02, offset: -side * 0.015 },
  ]);
  oneWayPane(build, 'l', middle, 0.95, [0.48, 0.85], side * 0.01, side, vestibuleGlass.material);
  const brass = paint('#a98f56', { metalness: 0.6, roughness: 0.4 });
  build.box(0.12, 0.03, 0.05, brass, end > 0 ? from + 0.1 : to - 0.1, 0.85, side * 0.05);
  build.box(0.12, 0.03, 0.05, brass, end > 0 ? from + 0.1 : to - 0.1, 0.85, -side * 0.05);
  build.finish(leaf);
  leaf.position.set(X + end * SIDE_DOOR.half, SIDE_DOOR.sill, side * (COACH_HALF_WIDTH - 0.02));
  group.add(leaf);
  return { leaf, side, swing: side * end };
}

/**
 * Steps, handrails, frame and springs outside the body.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} length - length of the coach
 * @param {Object} materials - blackMat, metalMat and trim
 */
function addOutside(build, length, { blackMat, metalMat, trim }) {
  const [half, w] = [length / 2, COACH_HALF_WIDTH];
  build.box(length, 0.22, 2.5, blackMat, 0, 0.98, 0);
  build.box(2, 0.4, 0.7, blackMat, 0.6, 0.55, 0);
  for (const q of [-1, 1]) {
    build.box(length + 0.2, 0.09, 0.05, trim, 0, 3.42, q * (w + 0.06));
    build.box(length, 0.1, 0.05, trim, 0, 1.14, q * (w + 0.015));
    const between = length - 2 * COACH_ENDS.saloon + 0.5;
    build.box(between, 0.07, 0.04, trim, 0, 1.96, q * (w + 0.012));
    build.box(length - 9, 0.07, 0.07, blackMat, 0, 0.42, q * 0.9);
    for (const e of [-1, 1]) {
      build.box(2.28, 0.07, 0.07, blackMat, e * (half - 5.5), 0.66, q * 0.9, 0, 0, e * 0.27);
      const X = e * (half - COACH_ENDS.door);
      for (const k of [-0.47, 0.47]) build.box(0.04, 1.1, 0.05, metalMat, X + k, 1.45, q * (w + 0.06));
      for (const i of [0, 1])
        build.box(0.8, 0.04, 0.28, blackMat, X, 0.5 + i * 0.36, q * (w - 0.02 + (1 - i) * 0.12));
      for (const k of [-0.41, 0.41]) build.box(0.07, 2.08, 0.05, trim, X + k, 1.22, q * (w + 0.01));
      build.box(0.86, 0.07, 0.05, trim, X, SIDE_DOOR.top, q * (w + 0.01));
    }
    for (const X of [-1.4, 1.4]) build.box(0.08, 0.55, 0.08, blackMat, X, 0.42, q * 0.9);
  }
}

/**
 * The covered passage to the next coach.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} length - length of the coach
 * @param {number} end - the end where it is
 */
function addPassage(build, length, end) {
  const bellows = indoorPaint(COACH_LAMPS, '#37332d', { side: 2 });
  const X = end * (length / 2 + 0.55);
  build.box(
    1.15,
    0.04,
    0.9,
    indoorPaint(COACH_LAMPS, '#5e5c57', { metalness: 0.3 }),
    X,
    COACH_FLOOR - 0.03,
    0,
  );
  for (let i = 0; i < 9; i++) {
    const at = X - 0.52 + i * 0.13;
    const out = i % 2 ? 0.06 : 0;
    for (const e of [-1, 1]) build.box(0.14, 2.05, 0.05, bellows, at, COACH_FLOOR, e * (0.46 + out));
    build.box(0.14, 0.05, 1.05, bellows, at, COACH_FLOOR + 2 + out, 0);
  }
}

/**
 * Builds one coach.
 *
 * @param {THREE.Group} group - the coach
 * @param {{length: number, pairs: number, passage: number}} type - length, pairs of windows, and the end where one can
 *   walk on to the next coach
 * @param {Object} materials - boards, trim, roof, blackMat and metalMat
 * @returns {{doors: Object[], inside: THREE.Group, glass: Object}} with the glass from clearGlass
 */
export function buildCoach(group, { length, pairs, passage }, materials) {
  const build = createBuilder(0, 0, 0, 0);
  const windows = windowPlaces(length, pairs);
  const saloon = length - 2 * COACH_ENDS.saloon;
  const coach = { length, windows, boards: materials.boards, trim: materials.trim };
  addOutside(build, length, materials);
  const glass = clearGlass(1.1, coachGlassOptions(saloon / pairs, saloon / 2, WINDOW.sill));
  for (const side of [-1, 1]) addSideWall(build, side, coach, glass.material);
  for (const end of [-1, 1]) addEndWalls(build, end, coach, end == passage);
  if (passage < 0) addPassage(build, length, passage);
  const outer = arch(COACH_HALF_WIDTH + 0.08, WALL.top, 3.98);
  const inner = arch(COACH_HALF_WIDTH - 0.04, WALL.top, 3.92).reverse();
  extrudeProfile(build, [...outer, ...inner], -length / 2 - 0.12, length / 2 + 0.12, materials.roof);
  const vents = Math.round(length / 2.4);
  for (let i = 0; i < vents; i++) {
    const X = -length / 2 + 1.4 + (i * (length - 2.8)) / (vents - 1);
    const Z = i % 2 ? 0.45 : -0.45;
    build.add(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), materials.blackMat, X, 3.98, Z);
    build.add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 12), materials.blackMat, X, 4.12, Z);
  }
  build.finish(group);
  const inside = new THREE.Group();
  buildCoachInterior(inside, length, windows, saloon);
  group.add(inside);
  const doors = [];
  for (const side of [-1, 1])
    for (const end of [-1, 1])
      doors.push(addSideDoor(group, end * (length / 2 - COACH_ENDS.door), side, materials.boards));
  return { doors, inside, glass };
}
