/**
 * @file Inside a hangar: the walls, the steel under the roof, the floor and the lamps. No picture of the inside is
 * found, so the steel, the colours and the lamps are assumed after other hangars of the time.
 */
import { flatWall } from '../../church/rooms/church-shapes.js';
import { lampGlobe } from '../../core/indoor-light.js';
import { canvasTexture } from '../../core/materials.js';
import { layFloorAndCeiling } from '../../indoors/furniture.js';
import { brickWall } from '../brick-walls.js';
import { BACK_WINDOW, hangarBackWindows } from './hangar-shell.js';
import { HANGAR_ARCH, HANGAR_WITHIN, hangarRoofAt, hangarArch, doorGap } from './hangar-plan.js';

/** How high the painted lower part of the walls is. */
const DADO = 1.6;

/** A square of the floor: concrete, with stains and a joint along two sides. */
function hangarConcrete() {
  const map = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#a39d90';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = i % 2 ? 'rgba(60,58,52,.10)' : 'rgba(210,208,198,.10)';
      c.fillRect((i * 97) % w, (i * 61 + ((i * i) % 37)) % h, 2 + (i % 3), 2);
    }
    for (const [x, y, r] of [
      [70, 90, 34],
      [180, 190, 22],
    ]) {
      const stain = c.createRadialGradient(x, y, 2, x, y, r);
      stain.addColorStop(0, 'rgba(50,46,40,.06)');
      stain.addColorStop(1, 'rgba(50,46,40,0)');
      c.fillStyle = stain;
      c.fillRect(0, 0, w, h);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return map;
}

/**
 * The walls on the inside, and the boards under the roof.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} deep - half the way from the doors to the back wall
 */
function lineHangar(house, deep) {
  const build = house.inner;
  const { half, spring } = HANGAR_ARCH;
  const light = house.paint('#cfcabb', { kind: 6, side: 2 });
  const dado = house.paint('#71806f', { kind: 6 });
  const white = house.paint('#dedacd', { side: 2 });
  const [x, back] = [HANGAR_WITHIN, deep - 0.4];
  for (const s of [-1, 1]) {
    build.box(0.06, spring, 2 * deep, light, s * (x + 0.03), 0, 0);
    build.box(0.05, DADO, 2 * deep, dado, s * (x - 0.02), 0, 0);
    build.box(0.07, 0.05, 2 * deep, white, s * (x - 0.02), DADO, 0);
  }
  const openings = hangarBackWindows().map((X) => ({ ...BACK_WINDOW, at: x - X, kind: 'bare', deep: 0.25 }));
  const arch = hangarArch(36, x, HANGAR_ARCH.thick).map(([X, y]) => [x + X, y]);
  const outline = [[0, 0], [2 * x, 0], ...arch.reverse()];
  const corners = [
    [x, back],
    [-x, back],
  ];
  brickWall(build, corners, { outline }, openings, { brick: light, edge: white, frame: white });
  build.add(
    flatWall('l', back - 0.03, [
      [-x, 0],
      [x, 0],
      [x, DADO],
      [-x, DADO],
    ]),
    house.paint('#71806f', { kind: 6, side: 2 }),
  );
  build.box(2 * x, 0.05, 0.07, white, 0, DADO, back - 0.03);
  // boards under the roof
  const boards = house.paint('#b5a687', { kind: 1, side: 2 });
  const points = hangarArch(36, half, HANGAR_ARCH.thick);
  for (let i = 0; i < 36; i++) {
    const [[a, ya], [b, yb]] = [points[i], points[i + 1]];
    build.face(boards, [a, ya, -deep], [b, yb, -deep], [b, yb, deep], [a, ya, deep]);
  }
}

/**
 * Raises one rib of steel: two curved bars with a lattice between them, and a post down the wall at each end.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} steel - of the rib
 * @param {number} Z - where it is
 */
function raiseRib(build, steel, Z) {
  const pieces = 22;
  const upper = hangarArch(pieces, HANGAR_WITHIN - 0.05, HANGAR_ARCH.thick + 0.12);
  const lower = hangarArch(pieces, HANGAR_WITHIN - 0.05, HANGAR_ARCH.thick + 1.15);
  const bar = ([a, ya], [b, yb], thick) => {
    const [long, tilt] = [Math.hypot(b - a, yb - ya), Math.atan2(yb - ya, b - a)];
    build.box(long, thick, thick, steel, (a + b) / 2, (ya + yb) / 2 - thick / 2, Z, 0, 0, tilt);
  };
  for (let i = 0; i < pieces; i++) {
    bar(upper[i], upper[i + 1], 0.13);
    bar(lower[i], lower[i + 1], 0.13);
    bar(i % 2 ? upper[i] : lower[i], i % 2 ? lower[i + 1] : upper[i + 1], 0.07);
  }
  for (const s of [-1, 1]) build.box(0.3, HANGAR_ARCH.spring, 0.26, steel, s * (HANGAR_WITHIN - 0.16), 0, Z);
}

/**
 * Hangs the lamps: wide shades of enamel on long rods.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} deep - half the way from the doors to the back wall
 */
function hangHangarLamps(house, deep) {
  const shade = house.paint('#3d5148', { roughness: 0.45, side: 2 });
  for (const X of [-15, -7.5, 0, 7.5, 15])
    for (const Z of [-deep * 0.55, 0, deep * 0.55]) {
      const top = hangarRoofAt(X, HANGAR_ARCH.thick + 1.1);
      const low = top - 0.9;
      house.inner.box(0.03, top - low, 0.03, shade, X, low + 0.15, Z);
      house.inner.add(new THREE.ConeGeometry(0.42, 0.3, 20, 1, true), shade, X, low, Z);
      house.inner.add(new THREE.SphereGeometry(0.13, 14, 10), lampGlobe(house.name), X, low - 0.1, Z);
    }
}

/**
 * Builds the hall inside.
 *
 * @param {Object} house - from createOpenHouse
 * @param {Object} hangar - from HANGARS
 */
export function buildHangarRooms(house, { deep }) {
  lineHangar(house, deep);
  const x = HANGAR_WITHIN;
  layFloorAndCeiling(house, [-x, x, -deep - 0.2, deep - 0.4], { map: hangarConcrete() });
  const [south, north] = doorGap();
  house.floor(-x, x, -deep - 0.3, deep - 0.4, 0.02);
  house.floor(south - 0.3, north + 0.3, -deep - 1.5, -deep - 0.3, 0.02);
  const steel = house.paint('#6d7a74', { roughness: 0.7 });
  const bays = 6;
  for (let i = 0; i <= bays; i++) raiseRib(house.inner, steel, -deep + 0.9 + (i * (2 * deep - 2.2)) / bays);
  for (let X = -17.5; X <= 17.6; X += 5)
    house.inner.box(0.12, 0.14, 2 * deep - 0.8, steel, X, hangarRoofAt(X, HANGAR_ARCH.thick + 0.2), 0);
  // a yellow line along the floor, where nothing may stand
  const yellow = house.paint('#c9a437', { roughness: 0.7 });
  for (const X of [south - 0.2, north + 0.2])
    house.inner.box(0.1, 0.004, deep * 0.7, yellow, X, 0.025, -deep * 0.62);
  hangHangarLamps(house, deep);
}
