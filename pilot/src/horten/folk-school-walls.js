/**
 * @file The walls of Horten folkeskole: a drawing board for a wall between two places, windows with many panes, arches
 * and string courses.
 */
import { SCHOOL_MIDDLE } from './folk-school-plan.js';

/** A place in metres east and north, and a height, as the builder of the school wants it. */
export const inSchool = ([x, y, Y]) => [x - SCHOOL_MIDDLE[0], Y, SCHOOL_MIDDLE[1] - y];

/**
 * A wall as a drawing board: metres from its left end seen from outside, height, and distance out.
 *
 * @param {Object} build - the builder of the school, which stands at `SCHOOL_MIDDLE` with no turn
 * @param {number[]} from - the left end, metres east and north
 * @param {number[]} to - the right end
 */
export function wallBoard(build, from, to) {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [east, north] = [(to[0] - from[0]) / long, (to[1] - from[1]) / long];
  const turn = Math.atan2(north, east);
  const point = (at, Y, out = 0) =>
    inSchool([from[0] + east * at + north * out, from[1] + north * at - east * out, Y]);
  return {
    build,
    long,
    turn,
    point,
    box: (a, b, low, high, deep, mat, out = 0) => {
      const [X, , Z] = point((a + b) / 2, 0, out);
      build.box(b - a, high - low, deep, mat, X, low, Z, 0, turn, 0);
    },
    face: (mat, out, ...points) => build.face(mat, ...points.map(([at, Y]) => point(at, Y, out))),
    add: (geometry, mat, at, Y, out) => build.add(geometry, mat, ...point(at, Y, out), 0, turn, 0),
  };
}

/**
 * A wall as a drawing board, with another behind it for the glass.
 *
 * @param {Object} build - the builder of the school
 * @param {number[]} from - the left end, metres east and north
 * @param {number[]} to - the right end
 * @param {THREE.Material} pane - the glass
 * @param {Object} glazing - the builder for the glass, at the same place
 */
export const glazedBoard = (build, from, to, pane, glazing) => ({
  ...wallBoard(build, from, to),
  glass: wallBoard(glazing, from, to),
  pane,
});

/**
 * A window with white bars between the panes, and a thicker bar where the upper windows begin. The glass goes in a
 * builder of its own, since what is seen through it is measured from the middle of the school.
 *
 * @param {Object} board - from wallBoard, with `glass`, the board for the glass, and `pane`, the glass
 * @param {number[]} hole - middle, sill, width, height, and rows of panes
 * @param {Object} paints - the materials
 */
export function glazeSchoolWindow({ box, glass, pane }, [at, sill, wide, high, rows], { frame, ledge }) {
  const [a, b, top] = [at - wide / 2, at + wide / 2, sill + high];
  const columns = wide > 2.6 ? 4 : wide > 1.5 ? 3 : 2;
  box(a - 0.02, b + 0.02, sill, top, 0.05, frame, 0.005);
  box(a - 0.1, b + 0.1, sill - 0.1, sill, 0.18, ledge, 0.07);
  glass.box(a + 0.06, b - 0.06, sill + 0.06, top - 0.06, 0.05, pane, 0.02);
  for (let i = 1; i < columns; i++) {
    const bar = a + (wide * i) / columns;
    box(bar - 0.045, bar + 0.045, sill, top, 0.05, frame, 0.035);
  }
  // with three rows, the upper windows are one pane high, and otherwise half of the whole
  const transom = rows == 3 ? 2 : rows / 2;
  for (let i = 1; i < rows; i++) {
    const [bar, half] = [sill + (high * i) / rows, i == transom ? 0.055 : 0.018];
    box(a, b, bar - half, bar + half, 0.045, frame, 0.035);
  }
}

/**
 * A window in the basement with a round top. The wall is thick there, so that it lies in the shade.
 *
 * @param {Object} board - from wallBoard
 * @param {number} at - its middle, metres from the left
 * @param {number[]} size - half its width, where the round top begins, and how far down it goes
 * @param {Object} paints - the materials
 */
export function archSchoolWindow({ box, add, glass, pane }, at, [half, spring, low], { frame, shade }) {
  const arch = (radius) => new THREE.CircleGeometry(radius, 20, 0, Math.PI);
  add(arch(half), shade, at, spring, 0.015);
  box(at - half, at + half, low, spring, 0.02, shade, 0.005);
  glass.add(arch(half - 0.22), pane, at, spring - 0.05, 0.03);
  glass.box(at - half + 0.22, at + half - 0.22, low, spring - 0.05, 0.03, pane, 0.015);
  for (let i = -1; i <= 1; i++) {
    const off = i * half * 0.42;
    const top = spring + Math.sqrt((half - 0.22) ** 2 - off * off) - 0.05;
    box(at + off - 0.045, at + off + 0.045, low, top, 0.05, frame, 0.03);
  }
  box(at - half + 0.22, at + half - 0.22, spring - 0.09, spring, 0.05, frame, 0.03);
}

/**
 * One wall with everything on it.
 *
 * @param {Object} build - the builder of the school
 * @param {Object} wall - from SCHOOL_WALLS
 * @param {number} eaves - where the wall ends
 * @param {Object} paints - the materials
 */
export function raiseSchoolWall(build, wall, eaves, paints) {
  const board = glazedBoard(build, wall.from, wall.to, paints[wall.room ?? 'plainGlass'], paints.glazing);
  const { long, face, box, add } = board;
  const sheet = (mat, low, high) => face(mat, 0, [0, low], [long, low], [long, high], [0, high]);
  sheet(paints.stone, -2, wall.stone);
  sheet(paints.grey, wall.stone, wall.grey);
  sheet(paints.cream, wall.grey, eaves);
  if (wall.gable) face(paints.cream, 0, [0, eaves], [long, eaves], [long / 2, wall.gable]);
  if (wall.stone) box(-0.02, long + 0.02, wall.stone - 0.1, wall.stone + 0.06, 0.1, paints.ledge, 0.03);
  for (const [sill, high, rows, places] of wall.rows ?? [])
    for (const [at, wide] of places) glazeSchoolWindow(board, [at, sill, wide, high, rows], paints);
  for (const at of wall.arches ?? []) archSchoolWindow(board, at, [1.4, 0.55, -1], paints);
  for (const at of wall.lowArches ?? []) archSchoolWindow(board, at, [0.75, 1.05, 0.4], paints);
  for (const [a, b, low] of wall.courses ?? []) {
    box(a, b, low, low + 0.12, 0.1, paints.cream, 0.04);
    box(a, b, low + 0.12, low + 0.19, 0.17, paints.cream, 0.07);
  }
  // two raised strips that lean together over each window of the second floor
  for (const at of wall.peaks ?? [])
    for (const side of [-1, 1]) {
      const strip = new THREE.BoxGeometry(1.6, 0.08, 0.09).rotateZ(-side * Math.atan2(0.75, 1.4));
      add(strip, paints.cream, at + side * 0.7, 13.62, 0.04);
    }
  for (const at of wall.blindArches ?? [])
    add(new THREE.TorusGeometry(0.5, 0.045, 5, 14, Math.PI), paints.cream, at, 13.95, 0.02);
}
