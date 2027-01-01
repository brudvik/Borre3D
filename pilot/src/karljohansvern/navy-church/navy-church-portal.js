/**
 * @file The front of the tower of Horten church: the door and the tall window above it in one deep, pointed recess,
 * with a curved hood that ends in a cross.
 */
import { flatWall, rectangle, reveal, tube } from '../../church/rooms/church-shapes.js';
import { alongWall, foil, pointedOutline } from '../gothic-walls.js';
import { NAVY_TOWER } from './navy-church-plan.js';

/** The recess steps inwards: half the width, where the arch starts, its top, and how deep it is there. */
const PORTAL_STEPS = [
  [1.72, 11.2, 14.15, 0],
  [1.5, 11.1, 13.7, 0.18],
  [1.28, 11, 13.25, 0.36],
  [1.08, 10.9, 12.85, 0.54],
  [0.92, 10.8, 12.5, 0.72],
];

/** The door of the church: half its width, its sill, where its arch starts, and its top. */
export const CHURCH_DOOR = { half: 0.78, low: 0.35, spring: 2.75, top: 3.75 };

/** Where the door hangs, along the church. */
export const DOOR_AT = NAVY_TOWER.X - NAVY_TOWER.lower + 0.95;

/** The tall window above the door. */
const TALL_WINDOW = { half: 0.78, low: 5, spring: 10.7, top: 12.15 };

/**
 * The holes in the stonework of the tall window: a rose with twelve petals above two lights with two parts each.
 */
function tallLights() {
  const { low, spring } = TALL_WINDOW;
  const holes = [-1, 1].map((e) => pointedOutline(e * 0.38, 0.32, [low + 0.08, 9.2, 9.95], 4));
  const middle = [0, spring + 0.15];
  for (let i = 0; i < 12; i++) {
    const turn = (i / 12) * 2 * Math.PI;
    const at = (r, t) => [middle[0] + r * Math.sin(turn + t), middle[1] + r * Math.cos(turn + t)];
    holes.push([at(0.2, 0), at(0.42, 0.18), at(0.6, 0.17), at(0.66, 0), at(0.6, -0.17), at(0.42, -0.18)]);
  }
  holes.push(foil(...middle, 0.13, 6));
  return holes;
}

/**
 * Builds the front.
 *
 * @param {Object} builds - `outer` and `inner`
 * @param {Object} looks - materials
 */
export function buildNavyPortal({ outer, inner }, looks) {
  const { X, lower, stage } = NAVY_TOWER;
  const front = X - lower;
  const line = [
    [front, -lower],
    [front, lower],
  ];
  const wall = alongWall(outer, ...line);
  // the coordinates along the wall start in its middle
  const put = (geometry, material) => wall.add(geometry.translate(lower, 0, 0), material);
  const arch = ([half, spring, top]) => pointedOutline(0, half, [-0.8, spring, top], 10);
  put(flatWall('l', 0, rectangle(-lower, lower, -0.8, stage), [arch(PORTAL_STEPS[0])]), looks.brick);
  PORTAL_STEPS.forEach((step, i) => {
    const [, , , deep] = step;
    const next = PORTAL_STEPS[i + 1];
    if (!next) return;
    put(reveal('l', -deep, arch(step), -next[3], arch(step)), looks.edge);
    put(flatWall('l', -next[3], arch(step), [arch(next)]), i % 2 ? looks.brick : looks.edge);
    for (const e of [-1, 1]) {
      const rod = new THREE.CylinderGeometry(0.055, 0.055, next[1] + 0.8, 8);
      rod.translate(e * (next[0] + 0.07), (next[1] - 0.8) / 2, -next[3] + 0.05);
      put(rod, looks.edge);
    }
  });
  const inmost = PORTAL_STEPS[PORTAL_STEPS.length - 1];
  const back = -inmost[3] - 0.22;
  put(reveal('l', -inmost[3], arch(inmost), back, arch(inmost)), looks.edge);
  const pane = pointedOutline(
    0,
    TALL_WINDOW.half,
    [TALL_WINDOW.low, TALL_WINDOW.spring, TALL_WINDOW.top],
    10,
  );
  const { half, low, spring, top } = CHURCH_DOOR;
  const door = pointedOutline(0, half, [low, spring, top], 8);
  put(flatWall('l', back, arch(inmost), [pane, door]), looks.brick);
  put(reveal('l', back, door, back - 0.3, door), looks.edge);
  const holes = tallLights();
  put(reveal('l', back, pane, back - 0.2, pane), looks.edge);
  put(flatWall('l', back - 0.14, pane, holes), looks.trace);
  for (const hole of holes) put(reveal('l', back - 0.14, hole, back - 0.24, hole), looks.trace);
  put(flatWall('l', back - 0.24, pane), looks.glass);
  for (let y = 5.5; y < 9.6; y += 0.42)
    put(flatWall('l', back - 0.2, rectangle(-0.74, 0.74, y, y + 0.03)), looks.lead);
  for (const e of [-1, 1])
    put(flatWall('l', back - 0.2, rectangle(e * 0.38, e * 0.38 + 0.03, 5, 9.9)), looks.lead);
  const sill = new THREE.BoxGeometry(1.84, 0.18, 0.5);
  put(sill.translate(0, 4.88, back + 0.1), looks.stone);
  if (inner) {
    const inside = alongWall(inner, ...line);
    inside.add(
      flatWall(
        'l',
        back - 0.26,
        pane.map(([u, y]) => [u + lower, y]),
      ),
      looks.paneIn,
    );
  }
  hoodOver(put, looks);
  // the frieze under the roof between the stages
  for (let i = 0; i < 14; i++) {
    const brick = new THREE.BoxGeometry(0.13, 0.45, 0.14);
    put(brick.translate(-2.02 + i * 0.311, stage - 0.55, 0.03), looks.edge);
  }
  const cover = new THREE.BoxGeometry(4.3, 0.14, 0.34);
  put(cover.translate(0, stage - 0.1, 0.1), looks.copper);
  for (const [width, high, out] of [
    [3.6, 0.17, 1.2],
    [3, 0.34, 0.8],
  ]) {
    const step = new THREE.BoxGeometry(width, high + 0.3, out + 1);
    put(step.translate(0, (high - 0.3) / 2, out / 2 - 0.5), looks.stone);
  }
}

/**
 * The hood over the recess: it bends outwards near the top, with leaves along its back and a cross.
 *
 * @param {function(THREE.BufferGeometry, THREE.Material): void} put - puts a part in front of the wall
 * @param {Object} looks - materials
 */
function hoodOver(put, looks) {
  const path = [
    [1.9, 10.9],
    [1.88, 11.7],
    [1.66, 12.6],
    [1.2, 13.5],
    [0.66, 14.2],
    [0.26, 14.8],
    [0.08, 15.5],
  ];
  for (const e of [-1, 1]) {
    const points = path.map(([u, y]) => [e * u, y, 0.1]);
    put(tube(points, 0.13, 8, 24), looks.edge);
    for (let i = 0; i < 9; i++) {
      const at = (i + 1.3) / 10.4;
      const k = Math.min(path.length - 2, Math.floor(at * (path.length - 1)));
      const share = at * (path.length - 1) - k;
      const [u, y] = [0, 1].map((j) => path[k][j] + (path[k + 1][j] - path[k][j]) * share);
      const leaf = new THREE.IcosahedronGeometry(0.13, 0);
      put(leaf.translate(e * (u + 0.16), y + 0.14, 0.14), looks.edge);
    }
    const foot = new THREE.ConeGeometry(0.2, 0.45, 8);
    put(foot.rotateX(Math.PI).translate(e * 1.9, 10.7, 0.1), looks.edge);
  }
  const post = new THREE.CylinderGeometry(0.1, 0.14, 1.5, 8);
  put(post.translate(0, 16.1, 0.12), looks.edge);
  for (const [width, y] of [
    [0.62, 15.75],
    [0.5, 16.45],
  ]) {
    const arm = new THREE.BoxGeometry(width, 0.17, 0.3);
    put(arm.translate(0, y, 0.12), looks.edge);
  }
  put(new THREE.IcosahedronGeometry(0.15, 0).translate(0, 16.9, 0.12), looks.edge);
}
