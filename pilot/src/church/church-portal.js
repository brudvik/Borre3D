/**
 * @file The west door of Borre church: a tall niche with a door, a cornice, a carved head and a lantern.
 *
 * Drawn after a photo from 1950 (Riksantikvaren, A078-0004), where all of it can be seen between the branches.
 */
import { paint, standardMaterial } from '../core/materials.js';
import { PORTAL_NICHE } from './rooms/church-plan.js';
import { OUTER_DOOR } from './rooms/church-porch.js';
import { flatWall, nicheOutline, rectangle, reveal, turned } from './rooms/church-shapes.js';

/** The face of the west wall. */
const WEST_FACE = -15.9;

/**
 * The carved head of brown stone on the cornice.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} place - X, its foot, and Z
 */
function carvedHead(build, [X, y, Z]) {
  const stone = paint('#6b5145', { kind: 4 });
  // shoulders and neck, then the head with hair and beard, and the nose
  const bust = [
    [0.27, 0],
    [0.26, 0.06],
    [0.17, 0.14],
    [0.13, 0.2],
    [0.13, 0.3],
  ];
  build.add(turned(bust, 12), stone, X, y, Z);
  const part = (size, [wide, high, deep], rise, out) => {
    const shape = new THREE.SphereGeometry(size, 12, 9);
    build.add(shape.scale(deep, high, wide), stone, X - out, y + rise, Z);
  };
  part(0.2, [0.95, 1.2, 1], 0.47, 0);
  part(0.15, [0.95, 1.15, 0.9], 0.31, 0.08);
  part(0.22, [1.05, 0.7, 1], 0.57, -0.03);
  build.box(0.05, 0.12, 0.045, stone, X - 0.2, y + 0.4, Z);
}

/**
 * The lantern on its bracket of wrought iron above the niche.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} Z - middle of the door
 */
function portalLantern(build, Z) {
  const iron = paint('#1f2022');
  const pane = standardMaterial({ color: '#cfc7ae', roughness: 0.3 });
  const X = WEST_FACE - 0.5;
  build.box(0.52, 0.03, 0.03, iron, WEST_FACE - 0.26, 4.58, Z);
  for (let i = -2; i <= 2; i++) build.box(0.02, 0.42, 0.022, iron, WEST_FACE - 0.02, 4.24, Z + i * 0.085);
  for (const y of [4.3, 4.58]) build.box(0.025, 0.025, 0.4, iron, WEST_FACE - 0.02, y, Z);
  build.box(0.015, 0.5, 0.015, iron, X, 4.1, Z);
  build.add(new THREE.ConeGeometry(0.19, 0.14, 4, 1, false, Math.PI / 4), iron, X, 4.06, Z);
  build.box(0.2, 0.32, 0.2, pane, X, 3.66, Z);
  build.box(0.25, 0.04, 0.25, iron, X, 3.62, Z);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) build.box(0.025, 0.34, 0.025, iron, X + a * 0.1, 3.66, Z + b * 0.1);
}

/**
 * Builds the niche with everything in it. The door itself belongs to the rooms inside.
 *
 * @param {Object} build - builder from createBuilder, standing where the church stands
 * @param {THREE.Material} plaster - of the walls
 */
export function buildPortal(build, plaster) {
  const { Z, half, top } = OUTER_DOOR;
  const { back } = PORTAL_NICHE;
  const [granite, slab] = [paint('#8b857d', { kind: 4 }), paint('#4d4742', { kind: 4 })];
  const niche = nicheOutline(PORTAL_NICHE);
  const stones = rectangle(Z - half - 0.28, Z + half + 0.28, -0.5, top + 0.3);
  build.add(reveal('g', WEST_FACE, niche, back, niche), plaster, 0, 0, 0);
  build.add(flatWall('g', back, niche, [rectangle(Z - half, Z + half, 0.1, top)]), plaster, 0, 0, 0);
  build.add(flatWall('g', back - 0.03, stones, [rectangle(Z - half, Z + half, 0.1, top)]), granite, 0, 0, 0);
  build.box(back - WEST_FACE + 0.16, 0.11, 3.5, slab, (back + WEST_FACE - 0.16) / 2, PORTAL_NICHE.spring, Z);
  build.box(back - WEST_FACE + 0.3, 0.5, 2 * PORTAL_NICHE.half, granite, back - 0.35, -0.4, Z);
  carvedHead(build, [WEST_FACE + 0.12, PORTAL_NICHE.spring + 0.11, Z]);
  portalLantern(build, Z);
}
