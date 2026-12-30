/**
 * @file The bridge over the canal between Lystlunden and Karljohansvern, HORTEN-342: long walls of granite, a flat
 * arch, railings of iron, and a landing with steps down to the water.
 *
 * Its place and width are measured in the aerial photo of 18 May 1964. Everything else is drawn from two photos by
 * Mittet, 2057 and 2068 (National Library of Norway, public domain).
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { addFloor } from '../core/storeys.js';
import { SEA_LEVEL } from '../ferry/berths.js';
import { STONE } from '../shading/masonry.js';

/** Middle of the bridge in metres east and north, and its direction, from the park to the other side. */
export const CANAL_BRIDGE = [2088.5, 4265.3, 0.487];

/** Ends of the walls along the bridge, half the width, and the height of the road above the sea. */
const DECK_SPAN = { west: -15, east: 14.2, half: 3, deck: 3.56 };

/** The opening: its sides, the height where the arch begins, and at the top. */
const ARCH_OPENING = { from: -4.5, to: 3.7, spring: 2.3, crown: 3.12 };

/** Granite, the light edge of the road, gravel, iron, and timber. */
const [ASHLAR, EDGE_GRANITE, BRIDGE_GRAVEL, BRIDGE_IRON, FLOATING_LOG] = [
  paint('#8f897f', { kind: STONE.blocks, side: 2 }),
  paint('#a8a297', { kind: STONE.granite }),
  paint('#8f8778', { kind: STONE.concrete }),
  paint('#23282a', { metalness: 0.3, roughness: 0.55 }),
  paint('#7a6a55', { kind: 1 }),
];

/** The landing: from and to along the bridge and away from it, and its height. */
const STONE_LANDING = { x: [7, 11], z: [3, 9.6], top: 1.5 };

/**
 * The walls, and the arch between them.
 *
 * @param {Object} build - from createBuilder, with height 0
 */
function buildAbutments(build) {
  const { west, east, half, deck } = DECK_SPAN;
  const { from, to, spring, crown } = ARCH_OPENING;
  const foot = -2.6;
  for (const [a, b] of [
    [west, from],
    [to, east],
  ])
    build.box(b - a, deck - 0.12 - foot, half * 2, ASHLAR, (a + b) / 2, foot, 0);
  const steps = 14;
  const at = (i) => {
    const share = (2 * i) / steps - 1;
    return [from + ((to - from) * i) / steps, crown - (crown - spring) * share * share];
  };
  for (let i = 0; i < steps; i++) {
    const [[x0, y0], [x1, y1]] = [at(i), at(i + 1)];
    const top = deck - 0.12;
    build.face(ASHLAR, [x0, y0, half], [x1, y1, half], [x1, top, half], [x0, top, half]);
    build.face(ASHLAR, [x1, y1, -half], [x0, y0, -half], [x0, top, -half], [x1, top, -half]);
    build.face(ASHLAR, [x0, y0, -half], [x1, y1, -half], [x1, y1, half], [x0, y0, half]);
  }
  const [middle, long] = [(west + east) / 2, east - west];
  build.box(long, 0.12, half * 2 - 0.7, BRIDGE_GRAVEL, middle, deck - 0.12, 0);
  for (const side of [-1, 1])
    build.box(long, 0.16, 0.36, EDGE_GRANITE, middle, deck - 0.14, side * (half - 0.17));
}

/**
 * The railing on one side: stout posts on the walls, and thin ones with one more rail over the arch.
 *
 * @param {Object} build - from createBuilder, with height 0
 * @param {number} side - 1 or -1
 */
function buildBridgeRailing(build, side) {
  const Z = side * (DECK_SPAN.half - 0.17);
  const { deck, west, east } = DECK_SPAN;
  const post = (X, thin) => {
    const [thick, high] = thin ? [0.022, 1.12] : [0.036, 1.02];
    build.add(new THREE.CylinderGeometry(thick, thick, high, 8), BRIDGE_IRON, X, deck + high / 2, Z);
    build.add(new THREE.SphereGeometry(thick * 1.7, 8, 6), BRIDGE_IRON, X, deck + high, Z);
    if (!thin) build.add(new THREE.CylinderGeometry(0.05, 0.07, 0.16, 8), BRIDGE_IRON, X, deck + 0.08, Z);
  };
  const rail = (a, b, high) => build.box(b - a, 0.028, 0.028, BRIDGE_IRON, (a + b) / 2, deck + high, Z);
  const { from, to } = ARCH_OPENING;
  for (const [a, b] of [
    [west + 0.3, from],
    [to, east - 0.3],
  ]) {
    const bays = Math.round((b - a) / 1.95);
    for (let i = 0; i <= bays; i++) post(a + ((b - a) * i) / bays, false);
    rail(a, b, 0.84);
    rail(a, b, 0.34);
  }
  for (let X = from + 1.64; X < to - 0.5; X += 1.64) post(X, true);
  for (const high of [1.04, 0.72, 0.34]) rail(from, to, high);
}

/**
 * The landing in the south-east, with steps down to the water, and up along the wall.
 *
 * @param {Object} build - from createBuilder, with height 0
 */
function buildLanding(build) {
  const { x, z, top } = STONE_LANDING;
  const [X, Z, long, wide] = [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2, x[1] - x[0], z[1] - z[0]];
  build.box(long, top + 2, wide, ASHLAR, X, -2.12, Z);
  build.box(long + 0.06, 0.13, wide + 0.06, EDGE_GRANITE, X, top - 0.13, Z);
  for (let step = 0; step < 4; step++)
    build.box(0.42, top + 1.8 - step * 0.3, 4.4, EDGE_GRANITE, x[0] - 0.24 - step * 0.4, -2.1, z[1] - 2.3);
  // a low bar of iron along the edge
  build.box(0.035, 0.035, 2, BRIDGE_IRON, x[0] + 0.12, top + 0.14, z[0] + 1.1);
  for (const away of [0.15, 1.1, 2.05])
    build.box(0.03, 0.15, 0.03, BRIDGE_IRON, x[0] + 0.12, top, z[0] + away);
  const rise = DECK_SPAN.deck - top;
  for (let step = 0; step < 9; step++) {
    const high = top + (rise * (step + 1)) / 9;
    build.box(0.36, high + 0.6, 1.5, EDGE_GRANITE, x[1] + 0.05 + step * 0.34, -0.6, 3.76);
  }
}

/**
 * Builds the bridge, and lets the visitor walk over it and down to the landing.
 */
export function buildCanalBridge() {
  const [x, y, angle] = CANAL_BRIDGE;
  const build = createBuilder(x, y, 0, angle);
  buildAbutments(build);
  for (const side of [-1, 1]) buildBridgeRailing(build, side);
  buildLanding(build);
  build.add(
    new THREE.CylinderGeometry(0.13, 0.16, 8, 10).rotateZ(Math.PI / 2),
    ...[FLOATING_LOG, -9, SEA_LEVEL + 0.1, 5.4, 0, 0.12, -0.02],
  );
  const { west, east, half, deck } = DECK_SPAN;
  for (const side of [-1, 1])
    build.obstruct(
      (west + east) / 2,
      side * (half - 0.17),
      (east - west) / 2 - 0.3,
      0.06,
      deck - 0.3,
      deck + 1.1,
    );
  build.finish();
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const place = (X, Z) => [x + cos * X + sin * Z, y + sin * X - cos * Z];
  addFloor({
    ...{ at: place((west + east) / 2, 0), angle, along: 'x' },
    half: [(east - west) / 2, half],
    heights: [deck, deck],
  });
  const [a, b] = STONE_LANDING.x;
  const [c, d] = STONE_LANDING.z;
  const { top } = STONE_LANDING;
  addFloor({
    ...{ at: place((a + b) / 2, (c + d) / 2), angle, along: 'x' },
    half: [(b - a) / 2, (d - c) / 2],
    heights: [top, top],
  });
  addFloor({ ...{ at: place(b + 1.5, 3.76), angle, along: 'x' }, half: [1.65, 0.75], heights: [top, deck] });
}
