/**
 * @file The large workshops of the naval yard at Karljohansvern: their windows, gates and roof lights. The walls
 * and roofs are in `data/karljohansvern/038.json` to `043.json`. Seen in Widerøe 181761 of 7 September 1967.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { sharedTile } from '../../houses/house-types.js';
import { SHOP_LOOKS, archRoof, hangPanes, layRoofLight, spread } from './workshop-parts.js';

/** The frame of each workshop: metres east and north, degrees, and the height of the ground. */
const SHOPS = {
  plates: [1710.3, 4936, -59.5, 2.8],
  machines: [1811.4, 4835.9, 28, 2.9],
  foundry: [1796.8, 4776.9, 29.2, 2.6],
  smithy: [1903, 4934, 30, 4.4],
  storehouse: [1909.9, 4851.4, -60.4, 3.8],
  sheds: [1953.8, 5061.7, 46.7, 2.8],
};

/** Brick of the top of the plate hall, its dark sheets, and the blue-grey sheets by the shore. */
const TOP_LOOKS = {
  brick: paint('#8a5646', { kind: 6 }),
  felt: paint('#6a6a68', { roughness: 0.95 }),
  shoreWall: paint('#93a3a8', { kind: 1 }),
  shoreRoof: paint('#93988d', { kind: 1 }),
};

/**
 * A builder in the frame of a workshop.
 *
 * @param {string} name - which of `SHOPS`
 */
function builderFor(name) {
  const [x, y, degrees, ground] = SHOPS[name];
  return createBuilder(x, y, ground, (degrees * Math.PI) / 180, sharedTile(x, y));
}

/** The plate hall: white pilasters with windows in groups of three, the raised middle of the roof and its lights. */
function dressPlateHall() {
  const build = builderFor('plates');
  const { white, gate } = SHOP_LOOKS;
  for (const end of [-1, 1]) {
    const X = end * 60.3;
    for (const Z of spread(-50.6, 50.6, 8)) build.box(0.3, 12, 0.8, white, X, 0, Z);
    build.box(0.3, 0.9, 101.6, white, X, 11.5, 0);
    for (const middle of spread(-43.4, 43.4, 7)) {
      if (end < 0 && Math.abs(middle) < 30 && Math.abs(middle) > 10) {
        hangPanes(build, {
          looks: 'back',
          wall: 60.25,
          at: [middle],
          wide: 9,
          low: 0.05,
          high: 7.5,
          of: gate,
        });
        continue;
      }
      const row = { looks: end > 0 ? 'ahead' : 'back', wall: 60.25, low: 3.6, high: 8.8 };
      hangPanes(build, { ...row, at: [middle], wide: 3.6 });
      hangPanes(build, { ...row, at: [middle - 3.6, middle + 3.6], wide: 1.9 });
    }
  }
  for (const side of [-1, 1]) {
    for (const X of spread(-60, 60, 15)) build.box(0.8, 12, 0.3, white, X, 0, side * 50.9);
    const row = { looks: side > 0 ? 'right' : 'left', wall: 50.85, at: spread(-55.7, 55.7, 14) };
    hangPanes(build, { ...row, wide: 5.6, low: 5.6, high: 9.6 });
  }
  build.box(120, 0.14, 4.2, SHOP_LOOKS.sheets, 0, 4.2, 53, 0.06);
  for (const X of spread(-58, 58, 15)) build.box(0.14, 4.1, 0.14, SHOP_LOOKS.frame, X, 0, 54.9);
  build.box(83, 5.1, 18, TOP_LOOKS.brick, 7.5, 13.2, 1);
  build.box(84, 0.5, 19, TOP_LOOKS.felt, 7.5, 18.3, 1);
  for (let i = 0; i < 5; i++) {
    layRoofLight(build, { at: [-24 + i * 14.5, 24], long: 15, wide: 3, base: 13.1, high: 1.3, turned: true });
    layRoofLight(build, {
      at: [-28 + i * 14.5, -24],
      long: 15,
      wide: 3,
      base: 13.1,
      high: 1.3,
      turned: true,
    });
    for (const Z of [-36, 36])
      build.add(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 12), SHOP_LOOKS.sheets, -30 + i * 15, 13.6, Z);
  }
}

/** The machine works: a row of tall, narrow windows, the blue gate of the erecting hall, and glass along the roofs. */
function dressMachineWorks() {
  const build = builderFor('machines');
  const { white, gate } = SHOP_LOOKS;
  const tall = { looks: 'right', wall: 24, wide: 1.7 };
  hangPanes(build, { ...tall, at: spread(-71, -21, 11), low: 3, high: 15.5 });
  hangPanes(build, { ...tall, at: spread(-16, 14, 7), low: 11, high: 15.5 });
  hangPanes(build, { ...tall, at: spread(19, 34, 4), low: 12.6, high: 15.8 });
  const west = { looks: 'back', wall: 75 };
  hangPanes(build, { ...west, at: [10.6], wide: 8, low: 0.05, high: 13, of: gate });
  hangPanes(build, { ...west, at: [10.6], wide: 7.4, low: 9.2, high: 12.8 });
  for (const Z of [6.4, 14.8]) build.box(0.3, 13.5, 0.45, white, -75.1, 0, Z);
  build.box(0.3, 0.5, 8.9, white, -75.1, 13.1, 10.6);
  for (const [low, high] of [
    [1.6, 5],
    [6.4, 9],
    [10.2, 12.8],
  ]) {
    hangPanes(build, { ...west, at: [-7.4, -4.6, -1.8, 0.6], wide: 1.6, low, high });
    hangPanes(build, {
      looks: 'left',
      wall: 23.5,
      at: spread(-55, 32, 18),
      wide: 3,
      low: low * 0.9,
      high: high * 0.9,
    });
  }
  hangPanes(build, { looks: 'ahead', wall: 37.95, at: [6, 13, 20], wide: 3, low: 11, high: 17 });
  layRoofLight(build, { at: [-18, 13], long: 88, wide: 4.4, base: 20.7, high: 1.7 });
  layRoofLight(build, { at: [-20, -4], long: 92, wide: 3.4, base: 15.3, high: 1.3 });
  for (const X of [-42, -6, 22])
    layRoofLight(build, { at: [X, -17], long: 14, wide: 2.6, base: 13.8, high: 1.1 });
  const foundry = builderFor('foundry');
  hangPanes(foundry, { looks: 'right', wall: 19, at: spread(-0.6, 32, 8), wide: 2.6, low: 1.4, high: 3.6 });
  hangPanes(foundry, { looks: 'back', wall: 3.3, at: [-14, -9, 8, 13], wide: 2, low: 1.4, high: 3.4 });
  hangPanes(foundry, { looks: 'back', wall: 3.3, at: [-2], wide: 3.6, low: 0.05, high: 4.4, of: gate });
  for (const X of [9, 22])
    layRoofLight(foundry, { at: [X, -6], long: 17, wide: 2.4, base: 9.35, high: 1.5, turned: true });
}

/** The old smithy: small windows in the brick, a light along each side of the ridge, and three across the wing. */
function dressSmithy() {
  const build = builderFor('smithy');
  for (const Z of [-8.6, 15.9]) {
    const high = Z > 0 ? 8.9 : 11.1;
    layRoofLight(build, { at: [0, Z], long: 92, wide: 2, base: high, high: 1 });
  }
  hangPanes(build, { looks: 'back', wall: 48.5, at: [-10, -5, 5, 10], wide: 2.2, low: 1.6, high: 3.6 });
  hangPanes(build, { looks: 'back', wall: 48.5, at: [-5, 0, 5], wide: 2, low: 5.4, high: 7.2 });
  hangPanes(build, {
    looks: 'back',
    wall: 48.5,
    at: [0],
    wide: 4,
    low: 0.05,
    high: 4.4,
    of: SHOP_LOOKS.gate,
  });
  hangPanes(build, { looks: 'right', wall: 15, at: spread(-46, -8, 12), wide: 2, low: 4.9, high: 6.3 });
  hangPanes(build, { looks: 'right', wall: 15, at: [-44, -36, -28, -20, -12], wide: 2, low: 1.4, high: 3.3 });
  for (const X of [2, 17, 32])
    layRoofLight(build, { at: [X, 25], long: 15, wide: 2, base: 8.5, high: 1, turned: true });
}

/** The storehouse in four storeys: small windows in rows and a blue gate. */
function dressStorehouse() {
  const build = builderFor('storehouse');
  for (const low of [1.5, 4.9, 7.7, 10.1]) {
    const row = { wide: 1, low, high: low + 1.5 };
    for (const looks of ['left', 'right'])
      hangPanes(build, { ...row, looks, wall: 9.9, at: spread(-18.6, 18.6, 12) });
    hangPanes(build, {
      ...row,
      looks: 'ahead',
      wall: 20.8,
      at: [-7.6, -4.6, ...(low > 3 ? [-1.5, 1.5] : []), 4.6, 7.6],
    });
    hangPanes(build, { ...row, looks: 'back', wall: 20.8, at: [-7.6, -4.6, -1.5, 1.5, 4.6, 7.6] });
  }
  hangPanes(build, {
    looks: 'ahead',
    wall: 20.8,
    at: [0],
    wide: 2.8,
    low: 0.05,
    high: 3.2,
    of: SHOP_LOOKS.gate,
  });
}

/** The two joined sheds with arched roofs by the shore. */
function roofShoreSheds() {
  const build = builderFor('sheds');
  const looks = { roof: TOP_LOOKS.shoreRoof, wall: TOP_LOOKS.shoreWall };
  for (const Z of [-6.5, 6.5]) archRoof(build, { Z, long: 42, wide: 13, base: 7, rise: 3.2 }, looks);
  for (const Z of spread(-10.8, 10.8, 8))
    hangPanes(build, { looks: 'back', wall: 21, at: [Z], wide: 1, low: 2.4, high: 4.4 });
}

/**
 * Builds what the workshops have on their walls and roofs.
 */
export function dressWorkshops() {
  dressPlateHall();
  dressMachineWorks();
  dressSmithy();
  dressStorehouse();
  roofShoreSheds();
}
