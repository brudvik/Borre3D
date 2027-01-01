/**
 * @file The fountain on Torget by Carl E. Paulsen, unveiled on 5 December 1954: a bear cub that plays with a ball on a
 * pillar, and a child on each side of it, in a round basin of granite.
 *
 * It follows postcards from the 1960s in Nasjonalbiblioteket. The place and the width of the basin are measured in the
 * aerial photo of 18 May 1964.
 */
import { paint, standardMaterial } from '../core/materials.js';
import { raiseFigure } from '../monuments/cast-figures.js';
import { STONE } from '../shading/masonry.js';
import { startHouse } from './drawn-house.js';

/** Light granite in the basin and the steps around it. */
const FOUNTAIN_BASIN_STONE = paint('#a8a297', { kind: STONE.granite });

/** Dark, reddish and rough stone in the pillar, wet from the water. */
const FOUNTAIN_DARK_STONE = paint('#43362f', { roughness: 0.5 });

/** Wet bronze, darker than the statues that stand dry. */
const FOUNTAIN_WET_BRONZE = paint('#443f33', {
  metalness: 0.5,
  roughness: 0.25,
  envMapIntensity: 0.9,
  vertexColors: true,
});

/** Water in the basin. */
const FOUNTAIN_BASIN_WATER = paint('#5f7f7c', { roughness: 0.06, envMapIntensity: 1.1 });

/** Water in the air. */
const FOUNTAIN_SPRAY = standardMaterial({
  color: '#eef5f6',
  transparent: true,
  opacity: 0.38,
  roughness: 0.2,
  depthWrite: false,
});

/** Height of the pillar and half its width, and of the shelf where the children sit, in metres. */
const FOUNTAIN_COLUMN = { high: 2.02, half: 0.32, shelf: 1.17 };

/**
 * A thin jet of water.
 *
 * @param {Object} build - from createBuilder
 * @param {Function} way - X, Y and Z at a share of the way, from 0 to 1
 */
export function layJet(build, way) {
  const points = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => new THREE.Vector3(...way(u)));
  const jet = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 10, 0.0075, 5);
  build.add(jet, FOUNTAIN_SPRAY, 0, 0, 0);
}

/**
 * One side of the pillar: a shelf with a curved bracket below, the child on it, and the jet that falls into the basin.
 *
 * @param {Object} build - from createBuilder
 * @param {number[]} box - of the fountain, with its height at the end
 * @param {number} turn - which side of the pillar, in quarters of a turn
 */
function seatChild(build, box, turn) {
  const around = (turn * Math.PI) / 2;
  const { half, shelf } = FOUNTAIN_COLUMN;
  const at = (out, Y, aside = 0) => [
    Math.sin(around) * out + Math.cos(around) * aside,
    Y,
    Math.cos(around) * out - Math.sin(around) * aside,
  ];
  build.box(0.32, 0.05, 0.3, FOUNTAIN_DARK_STONE, ...at(half + 0.14, shelf - 0.05), 0, around);
  build.box(half * 2 + 0.05, 0.05, 0.05, FOUNTAIN_DARK_STONE, ...at(half + 0.01, shelf - 0.05), 0, around);
  const bracket = new THREE.Shape();
  bracket.moveTo(0, 0);
  bracket.lineTo(0.27, 0);
  bracket.quadraticCurveTo(0.07, -0.12, 0, -0.52);
  const stone = new THREE.ExtrudeGeometry(bracket, { depth: 0.2, bevelEnabled: false, curveSegments: 8 });
  stone.translate(half, 0, -0.1).rotateY(around - Math.PI / 2);
  build.add(stone, FOUNTAIN_DARK_STONE, 0, shelf - 0.05, 0);

  const [x, y, angle, base] = box;
  const [X, , Z] = at(half, 0);
  const spot = [
    x + X * Math.cos(angle) + Z * Math.sin(angle),
    y + X * Math.sin(angle) - Z * Math.cos(angle),
    base + shelf,
  ];
  raiseFigure('fountain-child', spot, angle + around, 1, FOUNTAIN_WET_BRONZE);
  // the water comes out below the shelf and spreads
  for (let i = -3; i <= 3; i++)
    layJet(build, (u) =>
      at(half + 0.25 + (0.56 - Math.abs(i) * 0.03) * u, shelf - 0.09 - 0.43 * u * u, i * (0.012 + 0.055 * u)),
    );
}

/**
 * Builds the fountain.
 */
export function buildFountain() {
  const { build, length, deep, box } = startHouse('HORTEN-063');
  const spot = [...box.slice(0, 3), box[5]];
  const radius = length / 2;
  const ring = (top, bottom, high, Y, sides, mat) =>
    build.add(new THREE.CylinderGeometry(top, bottom, high, sides), mat, 0, Y, 0, 0, Math.PI / 8);
  // an octagon of slabs with one more step, which shows where Torget is lower
  ring(radius + 2.42, radius + 2.42, deep, -0.06 - deep / 2, 8, FOUNTAIN_BASIN_STONE);
  ring(radius + 2, radius + 2, deep + 0.12, 0.12 - (deep + 0.12) / 2, 8, FOUNTAIN_BASIN_STONE);
  ring(radius + 0.12, radius + 0.18, 0.2, 0.2, 48, FOUNTAIN_BASIN_STONE);
  const wall = [
    [radius - 0.38, 0.3],
    [radius, 0.3],
    [radius + 0.03, 0.72],
    [radius + 0.1, 0.76],
    [radius + 0.1, 0.86],
    [radius + 0.02, 0.94],
    [radius - 0.34, 0.94],
    [radius - 0.42, 0.86],
    [radius - 0.38, 0.3],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  build.add(new THREE.LatheGeometry(wall, 56), FOUNTAIN_BASIN_STONE, 0, 0, 0);
  build.add(new THREE.CircleGeometry(radius - 0.36, 48), FOUNTAIN_BASIN_WATER, 0, 0.74, 0, -Math.PI / 2);
  build.box(
    FOUNTAIN_COLUMN.half * 2,
    FOUNTAIN_COLUMN.high,
    FOUNTAIN_COLUMN.half * 2,
    FOUNTAIN_DARK_STONE,
    0,
    0.2,
    0,
  );
  // a plinth in the water, and the two slabs on the top of the pillar
  build.box(0.8, 0.12, 0.8, FOUNTAIN_DARK_STONE, 0, 0.66, 0);
  for (const turn of [0, 1, 2, 3]) seatChild(build, spot, turn);
  const [x, y, angle, base] = spot;
  const top = FOUNTAIN_COLUMN.high + 0.2;
  raiseFigure('bear-cub', [x, y, base + top], angle + Math.PI / 4, 0.86, FOUNTAIN_WET_BRONZE);
  // the jets from the top of the ball rise like a fan and fall apart
  for (let i = 0; i < 16; i++) {
    const [turn, reach, high] = [i * 2.4, 0.08 + (i % 4) * 0.05, 0.8 - (i % 3) * 0.1];
    layJet(build, (u) => {
      const out = reach * (0.15 + 1.5 * u);
      return [Math.cos(turn) * out, top + 0.85 + high * (1.9 * u - 1.05 * u * u), Math.sin(turn) * out];
    });
  }
  build.obstruct(0, 0, radius + 0.1, radius * 0.45);
  build.obstruct(0, 0, radius * 0.45, radius + 0.1);
  build.obstruct(0, 0, radius * 0.78, radius * 0.78);
}
