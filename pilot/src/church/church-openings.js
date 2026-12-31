/**
 * @file Small things on the outside of Borre church: the round window and the hatches, the two doors on the south side,
 * the ends of the rafters, and the lightning conductor.
 *
 * Drawn after a photo from 1950 (Riksantikvaren, A078-0005), two postcards from 1952 (Mittet 112 and 113), and measured
 * in Widerøe 141623 and 115415 from 1963.
 */
import { createBuilder } from '../core/builder.js';
import { paint, standardMaterial } from '../core/materials.js';
import { buildPortal } from './church-portal.js';
import { ROUND_WINDOW, SACRISTY_PANE, churchPlace } from './rooms/church-plan.js';
import { archOutline, circleOutline, flatWall, reveal } from './rooms/church-shapes.js';

/**
 * The round window in the porch with its white ring and leaded panes, the small square hole, and the blind arch below.
 *
 * @param {Object} build - builder from createBuilder
 * @param {THREE.Material} plaster - of the walls
 */
function porchWindows(build, plaster) {
  const { X, y, radius, outer, inner } = ROUND_WINDOW;
  const [white, lead, dark] = [paint('#e9e6dc', { kind: 5 }), paint('#33363a'), paint('#15171a')];
  const glass = standardMaterial({
    color: '#7f8c8c',
    roughness: 0.15,
    transparent: true,
    opacity: 0.5,
    side: 2,
  });
  const hole = circleOutline(X, y, radius);
  const ring = circleOutline(X, y, radius + 0.17);
  build.add(reveal('l', outer + 0.05, hole, inner, hole), plaster, 0, 0, 0);
  build.add(flatWall('l', outer + 0.05, ring, [hole]), white, 0, 0, 0);
  build.add(reveal('l', outer - 0.02, ring, outer + 0.05, ring), white, 0, 0, 0);
  build.add(flatWall('l', outer - 0.2, hole), glass, 0, 0, 0);
  for (let d = -0.33; d < 0.34; d += 0.11) {
    const reach = 2 * Math.sqrt(radius ** 2 - d ** 2);
    build.box(0.012, reach, 0.02, lead, X + d, y - reach / 2, outer - 0.2);
    build.box(reach, 0.012, 0.02, lead, X, y + d, outer - 0.2);
  }
  build.box(0.4, 0.44, 0.04, dark, -15.1, 2.1, outer);
  build.add(flatWall('l', outer + 0.012, archOutline(-10.8, 0.24, -0.4, 0.55, 0.8)), white, 0, 0, 0);
}

/**
 * The window with small panes in the west gable, and the pale hatch in the gable of the sacristy.
 *
 * @param {Object} build - builder from createBuilder
 */
function gableOpenings(build) {
  const [frame, bars, glass] = [paint('#57463a'), paint('#a39b8b'), paint('#22272b', { roughness: 0.25 })];
  build.box(0.1, 1.25, 1.24, frame, -9.6, 8.35, 0);
  for (const e of [-1, 1]) {
    build.box(0.06, 1.02, 0.5, glass, -9.65, 8.47, e * 0.28);
    build.box(0.05, 1.02, 0.025, bars, -9.67, 8.47, e * 0.28);
    for (const share of [1 / 3, 2 / 3])
      build.box(0.05, 0.025, 0.5, bars, -9.67, 8.46 + share * 1.02, e * 0.28);
  }
  const [boards, iron] = [paint('#cfc8b8', { kind: 1 }), paint('#2a2826')];
  build.box(0.06, 1.5, 0.84, boards, 27.08, 3.24, 0.7);
  for (const y of [3.5, 4.45]) build.box(0.03, 0.04, 0.3, iron, 27.12, y, 0.97);
}

/**
 * The low door to the chancel with its carved leaf, and the door to the sacristy with a thick lintel and a lantern.
 *
 * @param {Object} build - builder from createBuilder
 */
function southDoors(build) {
  const [tarred, wood, iron] = [paint('#2d2420'), paint('#4b352b'), paint('#1f2022')];
  const [X, face] = [12, 5];
  build.box(0.86, 1.75, 0.06, tarred, X, -0.1, face);
  build.box(0.62, 1.5, 0.05, wood, X, 0, face + 0.03);
  for (const e of [-1, 1]) {
    build.box(0.05, 0.42, 0.03, tarred, X + e * 0.13, 1.06, face + 0.06, 0, 0, e * 0.62);
    build.box(0.05, 0.85, 0.03, tarred, X + e * 0.06, 0.1, face + 0.06);
    build.box(0.05, 0.85, 0.03, tarred, X + e * 0.18, 0.1, face + 0.06);
  }
  build.box(0.62, 0.05, 0.04, tarred, X, 1.0, face + 0.06);

  const { X: middle, y, width, height } = SACRISTY_PANE;
  const pane = paint('#1b1f22', { roughness: 0.2 });
  build.box(1.14, 2.4, 0.08, tarred, middle, -0.1, 4);
  build.box(0.86, 2.15, 0.05, wood, middle, 0, 4.03);
  build.box(width, height, 0.04, pane, middle, y - height / 2, 4.05);
  build.box(0.03, height, 0.05, wood, middle, y - height / 2, 4.06);
  for (const share of [1 / 3, 2 / 3])
    build.box(width, 0.03, 0.05, wood, middle, y + height * (share - 0.5), 4.06);
  build.box(1.44, 0.14, 0.26, tarred, middle, 2.28, 4.06);
  // the lantern hangs from an iron hook under the eaves
  build.box(0.03, 0.03, 0.26, iron, middle, 2.86, 4.13);
  build.box(0.17, 0.05, 0.17, iron, middle, 2.72, 4.26);
  build.box(0.12, 0.2, 0.12, standardMaterial({ color: '#cfc7ae', roughness: 0.3 }), middle, 2.52, 4.26);
  build.box(0.16, 0.03, 0.16, iron, middle, 2.5, 4.26);
}

/**
 * The ends of the rafters under the eaves, the irons in the wall, and the wire that leads lightning to the ground.
 *
 * @param {Object} build - builder from createBuilder
 */
function eavesAndIrons(build) {
  const [tarred, iron] = [paint('#2b2320'), paint('#3a3a3a')];
  for (const [from, to, middle, half, eaves, slope, reach] of [
    [-9.2, 10, 0, 7, 7.2, 0.94, 0.66],
    [-15.6, -9.9, -0.2, 3.3, 5.6, 0.79, 0.47],
  ]) {
    const count = Math.round((to - from) / 0.96);
    for (let i = 0; i <= count; i++)
      for (const e of [-1, 1])
        build.box(
          0.13,
          0.15,
          reach / Math.cos(Math.atan(slope)),
          tarred,
          from + ((to - from) * i) / count,
          eaves - (reach / 2) * slope - 0.2,
          middle + e * (half + reach / 2),
          e * Math.atan(slope),
        );
  }
  build.box(0.025, 6.6, 0.025, iron, 2.1, 0, 7.03);
  build.box(0.05, 0.6, 0.03, iron, -9.2, 5.5, 7.02);
}

/**
 * Builds all of it.
 *
 * @param {THREE.Material} plaster - of the walls
 */
export function buildChurchOpenings(plaster) {
  const [x, y, z, angle] = churchPlace();
  const build = createBuilder(x, y, z, angle);
  buildPortal(build, plaster);
  porchWindows(build, plaster);
  gableOpenings(build);
  southDoors(build);
  eavesAndIrons(build);
  build.finish();
}
