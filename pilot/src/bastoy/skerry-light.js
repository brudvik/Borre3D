/**
 * @file The light on Østenskjær, BASTOY-037: a tower of rough stone with a gallery, and a lantern with six sides.
 *
 * The measures are from three newer photos, set against the laser scan. The paint is from the aerial photo of 1964,
 * where the tower is white with a dark stripe down the middle of its side. Today it is the other way round.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { isStanding } from '../core/period.js';
import { createRandom } from '../core/random.js';
import { STONE } from '../shading/masonry.js';
import { lightShoreLamp } from './shore-lamps.js';

/** The middle of the tower, metres east and north, and the height of the rock there. */
const SKERRY_PLACE = [2776.6, -2681.6, 6.45];

/** The tower: half its width at the foot and at the top, its height, half the width of the slab, and of the stripe. */
const STONE_TOWER = { foot: 1.52, top: 1.3, high: 3.9, slab: 1.58, stripe: 0.42, courses: 13 };

/** The lantern on the slab: radius of the wall, of the glass at the top and of the roof, and the heights. */
const SKERRY_LANTERN = { radius: 0.95, head: 1.1, roof: 1.2, sill: 5.5, eaves: 5.92, cone: 6.85, vent: 7.5 };

/** Whitewash and tar on the stones, and paint on the lantern. */
const SKERRY_PAINT = {
  white: ['#efece2', '#e6e2d6', '#dfdacd'].map((colour) => paint(colour, { kind: STONE.boulder })),
  dark: ['#2d2c2a', '#35332f', '#262523'].map((colour) => paint(colour, { kind: STONE.boulder })),
  core: paint('#6f6b62', { kind: STONE.concrete, side: 2 }),
  slab: paint('#3a3835', { kind: STONE.concrete }),
  lantern: paint('#f0eee6', { side: 2 }),
  roof: paint('#e3e0d6', { side: 2, metalness: 0.1, roughness: 0.6 }),
  iron: paint('#5a3d33', { metalness: 0.3, roughness: 0.7 }),
};

/** The stones of the tower are drawn with numbers of their own. */
const pickStone = createRandom(1937);

/**
 * A number between two others, for the stones.
 *
 * @param {number} low - the smallest
 * @param {number} high - the largest
 */
function towerStone(low, high) {
  return low + (high - low) * pickStone();
}

/**
 * Lays the stones of one course on one side of the tower.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} side - 0..3, a quarter turn for each
 * @param {number} course - number of the course, from the ground
 */
function layCourse(build, side, course) {
  const { foot, top, high, stripe, courses } = STONE_TOWER;
  const tall = high / courses;
  const half = foot + ((top - foot) * (course + 0.5)) / courses;
  const turn = (side * Math.PI) / 2;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  for (const [from, to, colours] of [
    [-half, -stripe, SKERRY_PAINT.white],
    [-stripe, stripe, SKERRY_PAINT.dark],
    [stripe, half, SKERRY_PAINT.white],
  ]) {
    const count = pickStone() < 0.55 ? 2 : 3;
    const cuts = [from];
    for (let i = 1; i < count; i++) cuts.push(from + ((to - from) * (i + towerStone(-0.22, 0.22))) / count);
    cuts.push(to);
    for (let i = 0; i < count; i++) {
      const [u, wide] = [(cuts[i] + cuts[i + 1]) / 2, cuts[i + 1] - cuts[i] - 0.015];
      const out = half - 0.13 + towerStone(-0.025, 0.04);
      const colour = colours[Math.floor(towerStone(0, colours.length - 0.01))];
      const lift = course * tall + towerStone(0, 0.02);
      build.box(wide, tall - 0.015, 0.28, colour, u * cos + out * sin, lift, out * cos - u * sin, 0, turn);
    }
  }
}

/**
 * The tower: a core, the stones around it, and the slab on top.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseStoneTower(build) {
  const { top, high, slab, courses } = STONE_TOWER;
  build.box(2 * top - 0.12, high + 1.2, 2 * top - 0.12, SKERRY_PAINT.core, 0, -1.2, 0);
  for (let course = -3; course < courses; course++)
    for (let side = 0; side < 4; side++) layCourse(build, side, course);
  build.box(2 * slab - 0.24, 0.12, 2 * slab - 0.24, SKERRY_PAINT.slab, 0, high, 0);
  build.box(2 * slab, 0.12, 2 * slab, SKERRY_PAINT.slab, 0, high + 0.12, 0);
}

/**
 * The rails around the slab, and the ladder on the west side.
 *
 * @param {Object} build - builder from createBuilder
 */
function railSkerryLight(build) {
  const { high, slab, foot } = STONE_TOWER;
  const { iron } = SKERRY_PAINT;
  const [edge, deck] = [slab - 0.05, high + 0.24];
  for (const y of [0.5, 1])
    for (const e of [-1, 1]) {
      build.box(2 * edge, 0.03, 0.03, iron, 0, deck + y, e * edge);
      build.box(0.03, 0.03, 2 * edge, iron, e * edge, deck + y, 0);
    }
  for (const u of [-1, -0.33, 0.33, 1])
    for (const e of [-1, 1]) {
      build.box(0.035, 1.02, 0.035, iron, u * edge, deck, e * edge);
      if (Math.abs(u) < 1) build.box(0.035, 1.02, 0.035, iron, e * edge, deck, u * edge);
    }
  const [low, up] = [-foot - 0.85, -slab - 0.03];
  const [rise, run] = [deck + 1.3, up - low];
  const long = Math.hypot(rise, run);
  const lean = Math.atan2(run, rise);
  for (const Z of [-0.22, 0.22])
    build.add(new THREE.BoxGeometry(0.05, long, 0.05), iron, (low + up) / 2, rise / 2 - 0.3, Z, 0, 0, -lean);
  for (let i = 1; i < 16; i++)
    build.box(0.03, 0.03, 0.44, iron, low + (run * i) / 16, (rise * i) / 16 - 0.3, 0);
}

/**
 * The lantern: plates below, panes that lean out, a cone and a pipe that lets out the heat.
 *
 * @param {Object} build - builder from createBuilder
 */
function raiseSkerryLantern(build) {
  const { radius, head, roof, sill, eaves, cone, vent } = SKERRY_LANTERN;
  const { lantern, roof: sheet } = SKERRY_PAINT;
  const deck = STONE_TOWER.high + 0.24;
  const ring = (low, high, from, to, material) =>
    build.add(new THREE.CylinderGeometry(high, low, to - from, 6, 1, true), material, 0, (from + to) / 2, 0);
  ring(radius, radius, deck, sill, lantern);
  ring(radius + 0.03, radius + 0.03, sill - 0.05, sill, lantern);
  const pane = paint('#b9cccb', {
    transparent: true,
    opacity: 0.3,
    roughness: 0.05,
    side: 2,
    depthWrite: false,
  });
  ring(radius - 0.02, head - 0.02, sill, eaves, pane);
  for (let i = 0; i < 6; i++) {
    const turn = (i * Math.PI) / 3;
    const [cos, sin] = [Math.sin(turn), Math.cos(turn)];
    const post = (r, y, side) => [r * cos - 0.04 * side * sin, y, r * sin + 0.04 * side * cos];
    build.face(
      lantern,
      post(radius, sill, -1),
      post(radius, sill, 1),
      post(head, eaves, 1),
      post(head, eaves, -1),
    );
  }
  build.add(new THREE.CylinderGeometry(0.1, roof, cone - eaves, 6), sheet, 0, (cone + eaves) / 2, 0);
  build.add(new THREE.CylinderGeometry(roof, head, 0.05, 6), sheet, 0, eaves - 0.02, 0);
  build.add(new THREE.CylinderGeometry(0.09, 0.09, vent - cone, 10), sheet, 0, (cone + vent) / 2, 0);
  build.add(new THREE.CylinderGeometry(0.03, 0.15, 0.16, 10), sheet, 0, vent + 0.06, 0);
  // the lens
  const glass = paint('#bcd0c4', { roughness: 0.08, metalness: 0.35 });
  build.add(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 14), glass, 0, sill + 0.19, 0);
  build.box(0.34, sill - deck, 0.34, sheet, 0, deck, 0);
}

/**
 * Builds the light on Østenskjær.
 */
export function buildSkerryLight() {
  if (!isStanding('BASTOY-037')) return;
  const [x, y, z] = SKERRY_PLACE;
  const build = createBuilder(x, y, z, 0);
  raiseStoneTower(build);
  railSkerryLight(build);
  raiseSkerryLantern(build);
  build.finish();
  obstacles.push([x, y, 0, STONE_TOWER.foot + 0.1, STONE_TOWER.foot + 0.1]);
  const { sill, eaves } = SKERRY_LANTERN;
  lightShoreLamp({ at: [x, y, z + (sill + eaves) / 2], round: 6, dark: [[0, 1.4]] });
}
