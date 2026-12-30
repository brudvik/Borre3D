/**
 * @file The saloons of the ferry: light panels on walls and ceiling, a floor of large tiles, curtains, pillars and
 * lamps. The seats are in ship-seats.js, and the cafeteria and the kiosk in ship-cafeteria.js.
 *
 * They are drawn from a photo of the saloon of Bastø II in Moss Avis, 29 May 1961. The article says that she was
 * furnished much as Bastø I. Where each thing stood is assumed; the photo shows only a corner of one room.
 */
import { indoorPicture, lampGlobe } from '../core/indoor-light.js';
import { canvasTexture } from '../core/materials.js';
import {
  CASING,
  DECKS,
  HULL_HALF,
  PILLARS,
  SALOON_PANE,
  SHIP_ROOMS,
  WINDOW_PAIR,
  windowPairs,
  windowWallParts,
} from './ship-plan.js';
import { SHIP_LAMPS, shipPaint } from './ship-paint.js';
import { addCafeteria, addKiosk } from './ship-cafeteria.js';
import { addShipSeats } from './ship-seats.js';

/** Height of the saloons in metres. */
const SALOON_HIGH = DECKS.upper - 0.32 - DECKS.passengers;

/** Metres along the side of a tile on the floor. */
const TILE = 0.55;

/**
 * Panels on the inside of the outer walls and the walls across the ship, around the windows and the doors.
 *
 * @param {Object} build - from createBuilder
 */
function lineSaloons(build) {
  const [panel, joint] = [shipPaint('panel'), shipPaint('joint')];
  const low = DECKS.passengers;
  const beam = HULL_HALF.beam - 0.06;
  for (const [from, to] of [SHIP_ROOMS.aft, SHIP_ROOMS.fore]) {
    for (const side of [-1, 1]) {
      const Z = side * (beam - 0.054);
      for (const part of windowWallParts(from, to, SALOON_HIGH))
        build.box(part.long, part.high, 0.012, panel, part.middle, low + part.low, Z);
      // a joint between two pairs of windows
      for (const X of windowPairs(from, to).slice(1))
        build.box(0.012, SALOON_HIGH, 0.014, joint, X - WINDOW_PAIR.pitch / 2, low, Z - side * 0.002);
    }
    for (const [X, inwards] of [
      [from, 1],
      [to, -1],
    ]) {
      const half = Math.abs(X) > 10 ? 0.75 : 0.95;
      const left = X == SHIP_ROOMS.aft[1] ? -CASING.inner : beam;
      const place = X + inwards * 0.054;
      build.box(0.012, SALOON_HIGH, left - half, panel, place, low, -(left + half) / 2);
      build.box(0.012, SALOON_HIGH, beam - half, panel, place, low, (beam + half) / 2);
      build.box(0.012, SALOON_HIGH - 2.15, 2 * half, panel, place, low + 2.15, 0);
    }
  }
  // the walls around the stairs from the car deck
  const { from, to, inner } = CASING;
  build.box(to - from + 0.1, SALOON_HIGH, 0.06, panel, (from + to) / 2, low, inner + 0.02);
  build.box(0.06, SALOON_HIGH, beam + inner, panel, from - 0.02, low, (inner - beam) / 2);
}

/**
 * The floor of large tiles, light and dark by turns.
 *
 * @param {Object} build - from createBuilder
 */
function layTiles(build) {
  const map = canvasTexture(256, 256, (c) => {
    for (let i = 0; i < 4; i++) {
      const [x, y] = [(i % 2) * 128, i > 1 ? 128 : 0];
      const isDark = i == 1 || i == 2;
      c.fillStyle = isDark ? '#6d6f64' : '#c2bca6';
      c.fillRect(x, y, 128, 128);
      // the marbled look of linoleum
      for (let k = 0; k < 90; k++) {
        const at = (n) => (Math.sin(k * n + i * 5.1) * 0.5 + 0.5) * 112;
        c.fillStyle = k % 2 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.08)';
        c.fillRect(x + at(12.9), y + at(78.2), 4 + (k % 5) * 3, 2 + (k % 3));
      }
      c.strokeStyle = 'rgba(30,30,28,.45)';
      c.strokeRect(x, y, 128, 128);
    }
  });
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const tiles = indoorPicture(SHIP_LAMPS, map);
  tiles.roughness = 0.35;
  const wide = HULL_HALF.beam - 0.14;
  const lay = (from, to, left, right) => {
    const plane = new THREE.PlaneGeometry(to - from, right - left);
    const { uv } = plane.attributes;
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (from + uv.getX(i) * (to - from)) / (2 * TILE),
        -(left + (1 - uv.getY(i)) * (right - left)) / (2 * TILE),
      );
    build.add(plane, tiles, (from + to) / 2, DECKS.passengers + 0.012, (left + right) / 2, -Math.PI / 2);
  };
  const { aft, fore } = SHIP_ROOMS;
  lay(...fore, -wide, wide);
  lay(...aft, CASING.inner, wide);
  lay(aft[0], CASING.from, -wide, CASING.inner);
}

/**
 * The ceiling of light panels, with large round lamps that lie flat against it.
 *
 * @param {Object} build - from createBuilder
 */
function hangSaloonCeiling(build) {
  const [ceiling, joint, edge] = ['ceiling', 'joint', 'edge'].map(shipPaint);
  const lamp = lampGlobe(SHIP_LAMPS);
  const Y = DECKS.passengers + SALOON_HIGH;
  const wide = 2 * HULL_HALF.beam - 0.3;
  for (const [from, to] of [SHIP_ROOMS.aft, SHIP_ROOMS.fore]) {
    const [middle, long] = [(from + to) / 2, to - from - 0.1];
    build.box(long, 0.03, wide, ceiling, middle, Y, 0);
    for (let Z = -5.2; Z < 5.3; Z += 1.3) build.box(long, 0.004, 0.014, joint, middle, Y - 0.003, Z);
    for (const X of windowPairs(from, to))
      for (const e of [-1, 1])
        build.box(0.014, 0.004, wide, joint, X + (e * WINDOW_PAIR.pitch) / 4, Y - 0.003, 0);
    for (const X of windowPairs(from, to))
      for (const Z of [-4.05, 0, 4.05]) {
        build.add(new THREE.CylinderGeometry(0.27, 0.25, 0.05, 28), lamp, X, Y - 0.026, Z);
        build.add(new THREE.CylinderGeometry(0.29, 0.29, 0.022, 28), edge, X, Y - 0.012, Z);
      }
  }
  for (const X of [-2.4, 2.4])
    build.add(new THREE.CylinderGeometry(0.2, 0.18, 0.08, 20), lamp, X, DECKS.upper - 0.27, 0);
}

/**
 * Dark frames around the windows, and pleated curtains on both sides of each pair.
 *
 * @param {Object} build - from createBuilder
 */
function hangShipCurtains(build) {
  const [cloth, frame, tube] = ['curtain', 'black', 'tube'].map(shipPaint);
  const { apart, wide, pitch } = WINDOW_PAIR;
  const Y = DECKS.passengers;
  const { low, high } = SALOON_PANE;
  for (const [from, to] of [SHIP_ROOMS.aft, SHIP_ROOMS.fore])
    for (const middle of windowPairs(from, to))
      for (const side of [-1, 1]) {
        const Z = side * (HULL_HALF.beam - 0.125);
        const [below, above] = [Y + low - 0.03, Y + high];
        for (const X of [middle - apart / 2, middle + apart / 2]) {
          for (const up of [below, above]) build.box(wide + 0.06, 0.03, 0.03, frame, X, up, Z);
          for (const e of [-1, 1])
            build.box(0.03, high - low + 0.03, 0.03, frame, X + (e * (wide + 0.03)) / 2, below, Z);
        }
        build.box(pitch - 0.1, 0.018, 0.018, tube, middle, Y + high + 0.1, Z - side * 0.06);
        for (const e of [-1, 1])
          for (let i = 0; i < 7; i++)
            build.box(
              0.05,
              high - low + 0.24,
              0.03,
              cloth,
              middle + e * (apart / 2 + wide / 2 + 0.05 + i * 0.046),
              Y + low - 0.13,
              Z - side * (0.05 + (i % 2) * 0.028),
              0,
              (i % 2 ? 1 : -1) * 0.5,
            );
      }
}

/**
 * A thick pillar with a tall narrow mirror in two parts, and a plant in a pot above it.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} place - along the ship and across it
 */
function raisePillar(build, [X, Z]) {
  const [panel, black, edge, mirror, leaf] = ['panel', 'black', 'edge', 'mirror', 'leaf'].map(shipPaint);
  const { half } = PILLARS;
  const Y = DECKS.passengers;
  build.box(2 * half, SALOON_HIGH, 2 * half, panel, X, Y, Z);
  build.box(2 * half + 0.02, 0.1, 2 * half + 0.02, black, X, Y, Z);
  for (const e of [-1, 1])
    for (const f of [-1, 1]) build.box(0.025, SALOON_HIGH, 0.025, edge, X + e * half, Y, Z + f * half);
  for (const e of [-1, 1]) {
    const out = X + e * (half + 0.012);
    build.box(0.03, 1.3, 0.36, black, out, Y + 0.6, Z);
    for (const [up, high] of [
      [0.63, 0.78],
      [1.44, 0.43],
    ])
      build.box(0.036, high, 0.31, mirror, out, Y + up, Z);
    const pot = [out + e * 0.09, Y + 2.02, Z];
    build.add(new THREE.CylinderGeometry(0.08, 0.055, 0.13, 14), black, ...pot);
    for (let i = 0; i < 16; i++) {
      const [turn, long] = [i * 2.4, 0.16 + (i % 4) * 0.05];
      const blade = new THREE.PlaneGeometry(0.035, long, 1, 3).translate(0, long / 2, 0);
      const { position } = blade.attributes;
      for (let k = 0; k < position.count; k++) {
        const up = position.getY(k) / long;
        position.setXYZ(k, position.getX(k) * (1.2 - up), up * long * (1 - up * 0.9), up * long * 0.8);
      }
      blade.computeVertexNormals();
      build.add(blade, leaf, pot[0], pot[1] + 0.05, pot[2], 0, turn);
    }
  }
}

/**
 * Builds what is inside the saloons.
 *
 * @param {Object} build - from createBuilder
 */
export function furnishSaloons(build) {
  lineSaloons(build);
  layTiles(build);
  hangSaloonCeiling(build);
  hangShipCurtains(build);
  for (const place of PILLARS.places) raisePillar(build, place);
  addShipSeats(build);
  addCafeteria(build);
  addKiosk(build);
}
