/**
 * @file The memorial park by the town hall in Åsgårdstrand, laid out in 1950: seven steps of slate from the harbour,
 * the flagstones up to the memorial, the low wall along the road, and white benches.
 *
 * Everything is measured in Widerøe's colour photos of 19 July 1960 (002627, 002628 and 002655), which were laid on
 * the ground with the help of the houses around and the vertical photo of the same year. Tønsbergs Blad 22 July 1950
 * shows the steps from the front, and a photo of 20 July 1963 (115472) that nearly all was still there.
 */
import { layWalk } from '../church/flagstones.js';
import { createBuilder } from '../core/builder.js';
import { whitePaint } from '../core/building-parts.js';
import { paint } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { createRandom } from '../core/random.js';
import { groundHeight } from '../core/terrain.js';
import { buildWhiteBench } from '../crossroads/white-benches.js';
import { sharedTile } from '../houses/house-types.js';
import { raiseSeamenStone } from '../monuments/seamen-stone.js';
import { STONE } from '../shading/masonry.js';

/** The lowest step from its southern end, metres east and north, and the height of the road there. */
const PARK_STEPS = {
  from: [463.4, -3779.5],
  to: [462.95, -3774.4],
  foot: 4.5,
  rise: 0.14,
  tread: 0.29,
  count: 7,
};

/** The flagstones from the uppermost step to behind the memorial, as a walk for `layWalk`. */
const PARK_FLAGS = {
  line: [
    [461.42, -3776.95],
    [449.1, -3779.95],
  ],
  half: () => 2.5,
  joint: 0.03,
  lift: 0.03,
  rows: 6,
  covered: 0,
  seed: 1950,
};

/** The wall along the road: metres east and north, height of the road, and of the wall above it. */
const PARK_WALLS = [
  [
    [463.95, -3782.5, 4.4, 0.9],
    [463.42, -3779.65, 4.5, 0.87],
  ],
  [
    [462.94, -3774.25, 4.55, 0.87],
    [462.6, -3770.8, 4.7, 0.85],
    [462, -3767.6, 4.75, 0.75],
    [460.8, -3764.6, 5.05, 0.5],
    [459, -3762.2, 5.22, 0.4],
    [456.4, -3760, 5.47, 0.35],
    [453, -3758.3, 5.8, 0.3],
    [449, -3757.1, 6.2, 0.28],
    [443.9, -3756.05, 6.72, 0.25],
    [437.4, -3754.5, 7.45, 0.2],
  ],
];

/** The low edge of stone between the park and the yard to the south, from the gatepost. */
const PARK_EDGE = [
  [463.8, -3782.85],
  [460.1, -3783.9],
  [455.7, -3785.7],
  [447.5, -3789],
];

/** The two garden benches by the memorial: metres east and north, and the direction along the seat. */
const PARK_BENCHES = [
  [449.75, -3780.85, -1.33],
  [450.95, -3777.5, 3.38],
];

/** The two long benches in front of the wall: their ends. */
const ROAD_BENCHES = [
  [
    [463.05, -3771.45],
    [462.62, -3768.5],
  ],
  [
    [462.35, -3767.1],
    [461.2, -3764.35],
  ],
];

/** The builder for what is given in metres east and north. */
const parkBuilder = () => createBuilder(0, 0, 0, 0, sharedTile(460, -3777));

/** Direction and length of the line between two points. */
const reachBetween = ([x0, y0], [x1, y1]) => [Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0)];

/**
 * The steps, each of a few slabs that jut out over the stone below, and the low walls beside them.
 *
 * @param {Object} build - from parkBuilder
 * @param {THREE.Material[]} slates - the kinds of stone
 * @param {THREE.Material} masonry - of the walls
 */
function layHarbourSteps(build, slates, masonry) {
  const { from, to, foot, rise, tread, count } = PARK_STEPS;
  const [angle, long] = reachBetween(from, to);
  const [along, inward] = [
    [Math.cos(angle), Math.sin(angle)],
    [-Math.sin(angle), Math.cos(angle)],
  ];
  const place = (u, v) => [0, 1].map((k) => from[k] + along[k] * u + inward[k] * v);
  const random = createRandom(1951);
  const box = (size, mat, u, v, Y) => {
    const [x, y] = place(u, v);
    build.box(...size, mat, x, Y, -y, 0, angle);
  };
  const riser = paint('#5d5c5b', { kind: STONE.rubble });
  for (let i = 0; i < count; i++) {
    const [top, v] = [foot + rise * (i + 1), i * tread];
    box([long, rise + 0.3, tread + 0.1], riser, long / 2, v + tread / 2 + 0.07, top - rise - 0.36);
    for (let u = 0; u < long - 0.01;) {
      const rest = long - u;
      const wide = rest < 1.7 ? rest : 0.75 + random() * 0.8;
      const slate = slates[Math.floor(random() * slates.length)];
      box(
        [wide - 0.012, 0.06, tread + 0.05],
        slate,
        u + wide / 2,
        v + tread / 2,
        top - 0.06 + random() * 0.006,
      );
      u += wide;
    }
  }
  for (const u of [-0.17, long + 0.17]) box([0.32, 1.27, 2.2], masonry, u, 1.05, foot - 0.4);
}

/**
 * A wall of hewn blocks that follows a line.
 *
 * @param {Object} build - from parkBuilder
 * @param {number[][]} line - from PARK_WALLS
 * @param {THREE.Material} masonry - of the blocks
 */
function layParkWall(build, line, masonry) {
  for (const [i, [x0, y0, road0, high0]] of line.slice(0, -1).entries()) {
    const [x1, y1, road1, high1] = line[i + 1];
    const [angle, long] = reachBetween([x0, y0], [x1, y1]);
    const blocks = Math.max(1, Math.round(long / 0.8));
    for (let k = 0; k < blocks; k++) {
      const share = (k + 0.5) / blocks;
      const [x, y] = [x0 + (x1 - x0) * share, y0 + (y1 - y0) * share];
      const [road, high] = [road0 + (road1 - road0) * share, high0 + (high1 - high0) * share];
      // the face is on the line, and the stones reach in under the soil of the park
      const [east, north] = [x - Math.sin(angle) * 0.26, y + Math.cos(angle) * 0.26];
      build.box(long / blocks + 0.03, high + 0.45, 0.58, masonry, east, road - 0.45, -north, 0, angle);
    }
    obstacles.push([(x0 + x1) / 2, (y0 + y1) / 2, angle, long / 2, 0.2]);
  }
}

/**
 * A long bench by the road: a plank to sit on and one to lean against, on three legs.
 *
 * @param {number[][]} ends - from ROAD_BENCHES. The road is to the right of the line
 */
function setRoadBench([from, to]) {
  const [angle, long] = reachBetween(from, to);
  const [x, y] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const box = (size, u, Y, out, rx = 0) => build.box(...size, whitePaint, u, Y, out, rx);
  box([long, 0.05, 0.3], 0, 0.44, 0.16);
  box([long, 0.13, 0.04], 0, 0.72, -0.05, -0.12);
  for (const u of [-long / 2 + 0.3, 0, long / 2 - 0.3]) {
    box([0.07, 0.6, 0.09], u, -0.16, 0.24);
    box([0.07, 1, 0.07], u, -0.16, -0.01, -0.1);
    box([0.06, 0.07, 0.34], u, 0.37, 0.13);
  }
  obstacles.push([x, y, angle, long / 2, 0.25]);
}

/**
 * The gatepost, the low edge towards the yard, and the stake with red bands at the corner of the wall.
 *
 * @param {Object} build - from parkBuilder
 * @param {THREE.Material} masonry - of the post and the edge
 */
function setParkBounds(build, masonry) {
  const [x, y] = [464.02, -3782.72];
  build.box(0.34, 2.3, 0.34, masonry, x, 4, -y, 0, 0.1);
  build.box(0.4, 0.08, 0.4, masonry, x, 6.3, -y, 0, 0.1);
  obstacles.push([x, y, 0, 0.2, 0.2]);
  for (const [i, from] of PARK_EDGE.slice(0, -1).entries()) {
    const to = PARK_EDGE[i + 1];
    const [angle, long] = reachBetween(from, to);
    const pieces = Math.round(long / 1.1);
    for (let k = 0; k < pieces; k++) {
      const [east, north] = [0, 1].map((n) => from[n] + ((to[n] - from[n]) * (k + 0.5)) / pieces);
      // each stone lies along the slope
      const [low, high] = [-0.5, 0.5].map((n) => {
        const reach = (long * n) / pieces;
        return groundHeight(east + Math.cos(angle) * reach, north + Math.sin(angle) * reach);
      });
      const tilt = Math.atan2(high - low, long / pieces);
      const stone = [long / pieces / Math.cos(tilt) + 0.02, 0.6, 0.2];
      build.box(...stone, masonry, east, (low + high) / 2 - 0.46, -north, 0, angle, tilt);
    }
  }
  const [red, floor] = [paint('#b5382e'), groundHeight(463.35, -3773.6)];
  for (let i = 0; i < 5; i++)
    build.add(
      new THREE.CylinderGeometry(0.03, 0.03, 0.32, 8),
      i % 2 ? red : whitePaint,
      463.35,
      floor + i * 0.32,
      3773.6,
    );
}

/**
 * Builds the park, with the memorial in it.
 */
export function layMemorialPark() {
  const build = parkBuilder();
  const slates = ['#8a8d8f', '#7d8184', '#94958f', '#868583'].map((tone) =>
    paint(tone, { kind: STONE.concrete }),
  );
  const masonry = paint('#a19e97', { kind: STONE.hewn });
  layHarbourSteps(build, slates, masonry);
  layWalk(build, PARK_FLAGS, slates);
  for (const line of PARK_WALLS) layParkWall(build, line, masonry);
  setParkBounds(build, masonry);
  for (const ends of ROAD_BENCHES) setRoadBench(ends);
  for (const place of PARK_BENCHES) buildWhiteBench(place, whitePaint);
  raiseSeamenStone();
}
