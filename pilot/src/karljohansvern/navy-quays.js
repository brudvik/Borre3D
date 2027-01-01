/**
 * @file The quays of the naval yard and the basin between the two magazines. The lines are in
 * `pipeline/config/karljohansvern.json`, and the ground below the decks is cut away there.
 */
import { createBuilder } from '../core/builder.js';
import { paint } from '../core/materials.js';
import { obstacles, walkAlong } from '../core/meshes.js';
import { moveLine } from '../core/outlines.js';
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';
import { STONE } from '../shading/masonry.js';

/** Concrete that has been worn and stained since the war. */
const QUAY_CONCRETE = paint('#8b857a', { kind: STONE.concrete });

/** The granite of the quays from the 1800s. */
const QUAY_GRANITE = paint('#8f8a82', { kind: STONE.granite });

/** Beams, bollards and fenders, dark with tar and rust. */
const DARK_IRON = paint('#35302c', { roughness: 0.7 });

/** Timber along the edge. */
const EDGE_TIMBER = paint('#5f5145', { kind: 1 });

/** Where the walls end, below the bottom of the basin. */
const QUAY_WALL_FOOT = -5.4;

/** Metres of deck behind the edge. */
const DECK = 5.5;

/** How far the deck lies above the ground behind it. */
const DECK_UP = 0.05;

/**
 * The line of a quay with the water on its left.
 *
 * @param {number[][]} line - the edge
 */
function withWaterOnTheLeft(line) {
  const middle = Math.floor((line.length - 1) / 2);
  const [[x, y], [nextX, nextY]] = [line[middle], line[middle + 1]];
  const long = Math.hypot(nextX - x, nextY - y);
  const aside = [(-(nextY - y) / long) * 8, ((nextX - x) / long) * 8];
  const beside = (way) => groundHeight((x + nextX) / 2 + aside[0] * way, (y + nextY) / 2 + aside[1] * way);
  return beside(1) < beside(-1) ? line : [...line].reverse();
}

/**
 * Lays a flat or upright band between two lines with as many points.
 *
 * @param {Object} build - from createBuilder, standing at the origin
 * @param {THREE.Material} material - what it is made of
 * @param {number[][]} near - points in metres, with the height last
 * @param {number[][]} far - the same for the other edge
 */
export function layBand(build, material, near, far) {
  const at = ([x, y, z]) => [x, z, -y];
  for (let i = 0; i + 1 < near.length; i++)
    build.face(material, at(near[i]), at(near[i + 1]), at(far[i + 1]), at(far[i]));
}

/**
 * Builds one quay: the wall, the deck, the beam along the edge, bollards, and fenders where ships lie.
 *
 * @param {Object} quay - `line`, `level`, and whether it is of `granite`
 * @param {Map} parts - materials and geometries of the naval base
 */
function buildQuay({ line: drawn, level, granite }, parts) {
  const line = withWaterOnTheLeft(drawn);
  const stone = granite ? QUAY_GRANITE : QUAY_CONCRETE;
  const build = createBuilder(0, 0, 0, 0, parts);
  const high = level + DECK_UP;
  const lift = (points, z) => points.map(([x, y]) => [x, y, z]);
  layBand(build, stone, lift(line, high), lift(line, QUAY_WALL_FOOT));
  layBand(build, stone, lift(moveLine(line, DECK), high), lift(line, high));
  layBand(build, stone, lift(moveLine(line, DECK), high - 0.5), lift(moveLine(line, DECK), high));
  let count = 0;
  walkAlong(
    line,
    (x, y, long, angle) => {
      const piece = createBuilder(x, y, 0, angle, parts);
      piece.box(long - 0.06, 0.22, 0.26, granite ? QUAY_GRANITE : EDGE_TIMBER, 0, high, 0.2);
      if (!granite) piece.box(0.28, 2.3, 0.28, EDGE_TIMBER, 0, high - 2.2, -0.14);
      if (count++ % 4 == 1) {
        piece.add(new THREE.CylinderGeometry(0.2, 0.26, 0.55, 12), DARK_IRON, 0, high + 0.27, 0.9);
        piece.add(new THREE.CylinderGeometry(0.33, 0.3, 0.14, 12), DARK_IRON, 0, high + 0.6, 0.9);
        piece.obstruct(0, 0.9, 0.35, 0.35, high - 1, high + 1);
      }
      const [right, back] = [Math.sin(angle), -Math.cos(angle)];
      addFloor({
        at: [x + (right * DECK) / 2, y + (back * DECK) / 2],
        angle,
        half: [long / 2 + 0.6, DECK / 2],
        heights: [high, high],
        along: 'x',
      });
      obstacles.push([x + right * 0.2, y + back * 0.2, angle, long / 2, 0.25, high - 3, high + 2]);
    },
    5,
  );
}

/**
 * Builds all quays.
 *
 * @param {Map} parts - materials and geometries of the naval base
 */
export function buildNavyQuays(parts) {
  for (const quay of DATA['karljohansvern-land'].quays) buildQuay(quay, parts);
}
