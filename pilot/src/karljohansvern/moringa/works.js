/**
 * @file What stands on and around the workshops of Horten Flyfabrikk at Møringa: the lights on the roofs, the chimneys
 * and the tanks of the mechanical workshop, the large crane «St. Helena», the rails and the things in the open.
 *
 * Places are from the aerial photo of 18 May 1964, and the looks from Widerøe 191466 of 1969.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { layBar } from '../ships/ship-hull.js';
import { layLattice } from '../yard/cranes.js';
import { SHOP_LOOKS, hangPanes, layRoofLight, spread } from '../yard/workshop-parts.js';

/** Paint of the works. */
const WORKS_LOOKS = {
  crane: paint('#3f4547', { roughness: 0.8 }),
  rust: paint('#6b4a3d', { roughness: 0.95 }),
  rail: paint('#5d5650', { roughness: 0.6, metalness: 0.4 }),
  tank: paint('#b9bcb4', { roughness: 0.6 }),
  blue: paint('#4d6f80', { roughness: 0.6 }),
  brick: paint('#8a5646', { kind: 6 }),
  canvas: paint('#6e7263', { roughness: 1 }),
  timber: paint('#a98a5f', { kind: 1 }),
  yellow: paint('#b9953f', { roughness: 0.7 }),
};

/**
 * A builder that stands on the ground.
 *
 * @param {number[]} at - metres east and north
 * @param {number} degrees - its direction
 * @param {Map} parts - materials and geometries that are shared
 */
function onGround([x, y], degrees, parts) {
  return createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, parts);
}

/**
 * The mechanical workshop: three lights across the flat roof, one along each old hall, three chimneys and two tanks.
 *
 * @param {Map} parts - materials and geometries that are shared
 */
function dressMechanicalShop(parts) {
  const engines = onGround([2231, 5313], 80.5, parts);
  for (const X of [-7.3, -1, 5.4])
    layRoofLight(engines, { at: [X, 0], long: 21, wide: 2.6, base: 6.3, high: 1.2, turned: true });
  const front = { looks: 'left', wall: 15.5, wide: 2.1, low: 1.2, high: 4.6 };
  hangPanes(engines, { ...front, at: [-9.6, -6.8, 2.2, 5.2, 8.2] });
  hangPanes(engines, { ...front, at: [-2.4], low: 0.05, high: 4, wide: 3, of: SHOP_LOOKS.white });
  const old = onGround([2235, 5337.6], 80.5, parts);
  for (const [Z, base] of [
    [-7.3, 7.1],
    [6.6, 7.1],
  ])
    layRoofLight(old, { at: [0.5, Z], long: 18, wide: 2.2, base, high: 1.3 });
  for (const [X, Z, high] of [
    [11.6, -10.6, 11.5],
    [5.5, -11.5, 10.8],
    [11.6, 3.4, 12.5],
  ])
    old.box(0.95, high, 0.95, WORKS_LOOKS.brick, X, 0, Z);
  // two round tanks lie by the north wall
  for (const [Z, long, look] of [
    [-5.5, 4.6, WORKS_LOOKS.tank],
    [0, 4, WORKS_LOOKS.blue],
  ]) {
    const tank = new THREE.CylinderGeometry(1.15, 1.15, long, 22).rotateZ(Math.PI / 2);
    old.add(tank, look, 15.2, 1.6, Z);
    for (const X of [14, 16.4]) old.box(0.4, 0.8, 1.7, WORKS_LOOKS.rust, X, 0, Z);
    old.obstruct(15.2, Z, long / 2, 1.2);
  }
  old.box(3.4, 2.5, 3, SHOP_LOOKS.white, 15.2, 0, 11.5);
  old.obstruct(15.2, 11.5, 1.7, 1.5);
}

/**
 * The large crane that the Germans left on the north-western point: a mast with two stays, and a long jib.
 *
 * @param {Map} parts - materials and geometries that are shared
 */
function raiseSaintHelena(parts) {
  const build = onGround([2177, 5574.5], -56, parts);
  const { crane, rust } = WORKS_LOOKS;
  const mast = 17;
  build.add(new THREE.CylinderGeometry(1.5, 1.7, 0.9, 20), rust, 0, 0.45, 0);
  layLattice(build, crane, [0, 0.9, 0], [0, mast, 0], [1.6, 1]);
  for (const s of [-1, 1]) {
    layLattice(build, crane, [-7, 0.6, s * 5.4], [0, mast - 0.3, 0], [0.9, 0.7]);
    layLattice(build, crane, [0, 0.7, 0], [-7, 0.7, s * 5.4], [0.8, 0.8]);
    build.box(2.6, 1.4, 2.2, rust, -7, 0, s * 5.4);
    build.obstruct(-7, s * 5.4, 1.3, 1.1);
  }
  const tip = [19.5, 15, 0];
  layLattice(build, crane, [0.9, 1.6, 0], tip, [1.3, 0.6]);
  for (const Z of [-0.25, 0.25]) layBar(build, crane, [0, mast, Z], [tip[0], tip[1], Z], 0.07);
  layBar(build, crane, tip, [tip[0], 5, 0], 0.06);
  build.box(0.5, 0.8, 0.4, rust, tip[0], 4.2, 0);
  // the winch in its small house behind the mast
  build.box(3, 2.3, 2.4, rust, -3.2, 0.3, 0);
  build.obstruct(0, 0, 1.6, 1.6);
  build.obstruct(-3.2, 0, 1.5, 1.2);
}

/** The rails from the slips to the hangars: points on the line in the middle. */
const SLIP_RAILS = [
  [
    [2134, 5467],
    [2165, 5465],
    [2198, 5464.5],
  ],
  [
    [2145, 5558.5],
    [2185, 5552],
    [2207, 5549],
  ],
];

/**
 * Lays the rails in the ground.
 *
 * @param {Map} parts - materials and geometries that are shared
 */
function laySlipRails(parts) {
  const build = createBuilder(0, 0, 0, 0, parts);
  for (const line of SLIP_RAILS)
    for (let i = 1; i < line.length; i++) {
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      const long = Math.hypot(bx - ax, by - ay);
      const [nx, ny] = [-(by - ay) / long, (bx - ax) / long];
      const count = Math.ceil(long / 4);
      for (let k = 0; k < count; k++)
        for (const s of [-1.2, 1.2]) {
          const point = (n) => {
            const [x, y] = [ax + ((bx - ax) * n) / count + nx * s, ay + ((by - ay) * n) / count + ny * s];
            return [x, Math.max(groundHeight(x, y), -0.6) + 0.02, -y];
          };
          layBar(build, WORKS_LOOKS.rail, point(k), point(k + 1), 0.09);
        }
    }
}

/**
 * The things in the open: crates, stacks of timber by the sheds, drums, and a tarpaulin over something by the shore.
 *
 * @param {Map} parts - materials and geometries that are shared
 */
function layOutMoringa(parts) {
  const { rust, timber, canvas, yellow } = WORKS_LOOKS;
  const stacks = [
    [2166.5, 5488, -65, 5, 2, 1.1, canvas],
    [2158, 5443, 80, 4.5, 1.6, 1.3, canvas],
    [2159.5, 5433.5, 5, 3.6, 2, 1.1, timber],
    [2154.5, 5438.5, 20, 2, 1.6, 1, rust],
    [2194, 5537, 80, 6, 1.2, 1, rust],
    [2190, 5516, 80, 7, 1.3, 0.9, rust],
    [2188, 5505, 80, 3, 2.4, 1.3, timber],
    [2187.5, 5500, 80, 2.6, 2.2, 1.2, rust],
    [2188, 5481, 20, 3, 0.9, 0.7, yellow],
    [2196, 5582, 70, 3.5, 2, 1, timber],
    [2235, 5455, -5, 9, 2, 1.6, timber],
    [2231, 5460, -5, 4, 1.8, 1.3, canvas],
    [2321, 5455, 85, 12, 2, 1.5, timber],
    [2306, 5456, -8, 30, 2, 1.3, timber],
    [2312, 5482, -8, 24, 1.8, 1.2, timber],
    [2319, 5519, 12, 9, 6, 1.4, timber],
    [2322, 5526, -8, 6, 2.5, 1.5, timber],
    [2310, 5507, -8, 7, 2, 1.3, timber],
    [2310, 5559, 10, 2.2, 1.2, 0.8, rust],
    [2313, 5563.5, 70, 3, 0.8, 0.5, timber],
    [2315.5, 5558, 35, 1.8, 1.4, 0.7, canvas],
    [2318, 5566, 80, 2.4, 0.6, 0.5, rust],
    [2319.5, 5561, -20, 2.6, 0.9, 0.6, timber],
    [2312, 5566.5, -40, 1.5, 1.2, 0.6, rust],
    [2308.5, 5563, 55, 1.6, 0.5, 0.4, canvas],
    [2288, 5425, -5, 5, 5, 2.4, rust],
    [2277, 5427, 80, 9, 1, 1.5, rust],
  ];
  for (const [x, y, degrees, long, wide, high, look] of stacks) {
    const build = onGround([x, y], degrees, parts);
    const isPile = look == timber;
    if (isPile) {
      const layers = Math.max(3, Math.round(high / 0.28));
      for (let i = 0; i < layers; i++) {
        const shift = ((i * 37) % 7) * 0.05;
        build.box(
          long - shift * 2,
          0.2,
          wide - shift,
          timber,
          shift - 0.1,
          0.15 + (i * (high - 0.15)) / layers,
          0,
        );
      }
      for (const X of spread(-long / 2 + 0.4, long / 2 - 0.4, 3)) build.box(0.15, 0.15, wide, rust, X, 0, 0);
    } else {
      build.box(long, high * 0.8, wide, look, 0, 0, 0);
      build.box(long * 0.6, high * 0.35, wide * 0.7, look, long * 0.08, high * 0.75, 0);
    }
    build.obstruct(0, 0, long / 2, wide / 2);
  }
}

/**
 * Builds what belongs to the works at Møringa.
 *
 * @param {Map} parts - materials and geometries that are shared
 */
export function dressAircraftWorks(parts) {
  dressMechanicalShop(parts);
  raiseSaintHelena(parts);
  laySlipRails(parts);
  layOutMoringa(parts);
}
