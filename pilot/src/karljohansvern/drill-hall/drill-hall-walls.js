/**
 * @file The walls, gables and roof of Ekserserhuset. The west gable and the south side are from a photo by Jensens from
 * 2008 (Commons, public domain), and the heights from the laser model. The east gable is assumed to be like the west.
 */
import { circleOutline, flatWall, reveal } from '../../church/rooms/church-shapes.js';
import { canvasTexture, standardMaterial } from '../../core/materials.js';
import { archRing, brickWall } from '../brick-walls.js';
import { alongWall, roofPiece } from '../gothic-walls.js';
import {
  CLOSED_BAYS,
  DRILL_DOOR,
  HALL_BAYS,
  HALL_SHELL,
  HALL_WINDOW,
  bayMiddles,
} from './drill-hall-plan.js';

/** The round window in a gable: the height of its middle, and its radius. */
const GABLE_EYE = { y: 6.95, radius: 0.95 };

/** How far from the middle the two windows in a gable are. */
const ASIDE = 5;

/** The outline of a gable, with a pier at each corner and a short chimney-like top in the middle. */
function gableOutline() {
  const { wide, ridge } = HALL_SHELL;
  const left = [
    [0, -0.8],
    [0, 5.95],
    [1.15, 5.95],
    [1.15, 5.65],
    [wide - 0.85, ridge + 0.1],
    [wide - 0.85, ridge + 1.15],
  ];
  const right = left.map(([u, y]) => [2 * wide - u, y]).reverse();
  return [...left, ...right];
}

/**
 * Builds one gable.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from drillHallLooks, with the glass `clear`
 * @param {number} e - -1 for the west, where the door is, and 1 for the east
 */
function buildHallGable(build, looks, e) {
  const { long, wide, ridge } = HALL_SHELL;
  const X = e * long;
  const corners = [
    [X, e * wide],
    [X, -e * wide],
  ];
  const window = { ...HALL_WINDOW, glass: looks.clear, deep: 0.24, rows: 3 };
  const openings = [-ASIDE, ASIDE].map((u) => ({ ...window, at: wide + u }));
  const middle = { at: wide, half: DRILL_DOOR.half, low: 0, spring: DRILL_DOOR.spring, top: DRILL_DOOR.top };
  openings.push(e < 0 ? { ...middle, kind: 'bare', deep: 0.3 } : { ...window, at: wide });
  const along = alongWall(build, ...corners);
  const eye = circleOutline(wide, GABLE_EYE.y, GABLE_EYE.radius);
  brickWall(build, corners, { outline: gableOutline() }, [...openings], looks);
  // the eye: a ring of bricks, a white pane and the half round glass above
  const outer = circleOutline(wide, GABLE_EYE.y, GABLE_EYE.radius + 0.26);
  along.add(flatWall('l', 0.05, outer, [eye]), looks.ring);
  along.add(reveal('l', 0.05, outer, 0, outer, 1), looks.ring);
  along.add(flatWall('l', 0.025, eye), looks.frame);
  const glass = eye
    .filter(([, y]) => y > GABLE_EYE.y + 0.05)
    .map(([u, y]) => [wide + (u - wide) * 0.8, y - 0.1]);
  along.add(flatWall('l', 0.035, glass), looks.iron);
  for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) {
    const bar = new THREE.BoxGeometry(0.035, 0.8, 0.02).translate(wide + u, GABLE_EYE.y + 0.44, 0.04);
    along.add(bar, looks.frame);
  }
  // wide, blind arches around the windows and the door
  for (const u of [-ASIDE, ASIDE])
    archRing(
      build,
      corners,
      { at: wide + u, half: 1.35, low: 2.95, spring: 2.95, top: 4.3 },
      0.24,
      0.05,
      looks.ring,
    );
  archRing(build, corners, { at: wide, half: 1.2, low: 3.3, spring: 3.3, top: 4.5 }, 0.3, 0.07, looks.ring);
  for (const [u, half] of [
    [-ASIDE, 1.35],
    [ASIDE, 1.35],
    [0, 1.2],
  ])
    for (const s of [-1, 1]) {
      const y = u ? 2.85 : 3.2;
      const corbel = new THREE.BoxGeometry(0.5, 0.2, 0.3).translate(wide + u + s * (half + 0.12), y, 0.05);
      along.add(corbel, looks.ring);
    }
  // covers on the slopes, the piers and the top
  const slope = Math.atan((ridge - 5.65) / (wide - 2));
  const reach = Math.hypot(ridge - 5.55, wide - 2);
  for (const s of [-1, 1]) {
    const Z = s * ((wide - 1.15 + 0.85) / 2);
    build.box(0.62, 0.1, reach, looks.cap, X - e * 0.15, (ridge + 5.75) / 2, Z, s * slope);
    build.box(0.72, 5.9, 1.2, looks.brick, X - e * 0.28, 0, s * (wide - 0.58));
    build.box(0.85, 0.12, 1.35, looks.cap, X - e * 0.28, 5.92, s * (wide - 0.58));
  }
  build.box(0.5, ridge + 1.1 - 8.5, 1.68, looks.brick, X - e * 0.27, 8.5, 0);
  build.box(0.7, 0.12, 1.95, looks.cap, X - e * 0.22, ridge + 1.15, 0);
  const half = [wide / 2 + DRILL_DOOR.half / 2, wide / 2 - DRILL_DOOR.half / 2];
  if (e < 0) for (const s of [-1, 1]) build.obstruct(X + 0.2, s * half[0], 0.22, half[1], -1, 12);
  else build.obstruct(X - 0.2, 0, 0.22, wide, -1, 12);
}

/**
 * Hangs the year over the door, in iron.
 *
 * @param {Object} build - builder from createBuilder
 */
function hangYear(build) {
  const map = canvasTexture(256, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#26282a';
    c.font = '700 84px Georgia,serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('1862', w / 2, h / 2 + 4);
  });
  const ink = standardMaterial({ map, alphaTest: 0.5, roughness: 0.7 });
  const plane = new THREE.PlaneGeometry(1.75, 0.66);
  build.add(plane, ink, -HALL_SHELL.long - 0.06, 5.25, 0, 0, -Math.PI / 2);
}

/**
 * Builds a long side with its pillars of brick and its windows.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from drillHallLooks, with the glass `clear`
 * @param {number} e - 1 for the south and -1 for the north
 */
function buildHallSide(build, looks, e) {
  const { long, wide, eaves } = HALL_SHELL;
  const corners = [
    [-e * long, e * wide],
    [e * long, e * wide],
  ];
  const isClosed = (i) => e < 0 && CLOSED_BAYS.includes(i);
  const openings = bayMiddles()
    .map((X, i) => ({ ...HALL_WINDOW, at: long + e * X, glass: looks.clear, deep: 0.24, rows: 4, i }))
    .filter(({ i }) => !isClosed(i));
  brickWall(build, corners, { low: -0.8, high: eaves }, openings, looks);
  for (const opening of openings) archRing(build, corners, { ...opening, low: 2.75 }, 0.24, 0.04, looks.ring);
  for (let i = 1; i < HALL_BAYS; i++) {
    const X = -long + (2 * long * i) / HALL_BAYS;
    if (isClosed(i) || isClosed(i - 1)) continue;
    build.box(0.6, eaves - 0.35, 0.28, looks.brick, X, 0, e * (wide + 0.02));
    build.box(0.72, 0.14, 0.36, looks.ring, X, 2.68, e * (wide + 0.03));
  }
  build.box(2 * long - 1, 0.55, 0.3, looks.plinth, 0, -0.35, e * (wide + 0.03));
  for (const [y, out] of [
    [eaves - 0.5, 0.06],
    [eaves - 0.25, 0.12],
  ])
    build.box(2 * long - 1, 0.14, 0.3, looks.ring, 0, y, e * (wide - 0.1 + out));
  build.obstruct(0, e * (wide - 0.2), long, 0.22, -1, eaves);
}

/**
 * Builds the walls and the roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from drillHallLooks, with the glass `clear`
 */
export function buildDrillHallWalls(build, looks) {
  const { long, wide, eaves, ridge } = HALL_SHELL;
  for (const e of [-1, 1]) {
    buildHallGable(build, looks, e);
    buildHallSide(build, looks, e);
    const edge = e * (wide + 0.35);
    const foot = eaves - (0.35 * (ridge - eaves)) / wide + 0.1;
    roofPiece(build, looks.tile, [
      [0.5 - long, foot, edge],
      [long - 0.5, foot, edge],
      [long - 0.5, ridge, 0],
      [0.5 - long, ridge, 0],
    ]);
    build.box(2 * long - 1, 0.1, 0.14, looks.cap, 0, foot - 0.12, edge);
  }
  build.box(2 * long - 1, 0.12, 0.3, looks.tile, 0, ridge - 0.03, 0);
  hangYear(build);
}
