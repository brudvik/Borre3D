/**
 * @file The stadium in Lystlunden: the rail around the running track, the edge of the grass, the scoreboard, the pit
 * with sand, and the small huts at the gates. The stands are in `stadium-stands.js`, and the chalk lines and the goals
 * in data/horten/335.json.
 *
 * The rail, the huts and the scoreboard are placed after the aerial photo of 18 May 1964, and look as on an oblique
 * photo from August 1951. The writing on the scoreboard and the colours of the huts are assumed.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture, whitePaint } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { drawChalk } from '../houses/garden-details.js';
import { sharedTile } from '../houses/house-types.js';
import { STONE } from '../shading/masonry.js';
import { STADIUM, STADIUM_ANGLE, stadiumPoint } from './stadium-frame.js';
import { buildStadiumStands } from './stadium-stands.js';

/** Height of the rail in metres. */
const RAIL_HEIGHT = 0.92;

/** Where the rail is open: at the gate in the north-west, and at the one beside the clubhouse. */
const RAIL_GATES = [
  [1903.4, 4100.6, 2],
  [1945.6, 3953.4, 2.2],
];

/** The huts: metres east and north, degrees, length, width, height, colour of the walls and the roof, and a hatch. */
const STADIUM_HUTS = [
  [1834.8, 4026.6, -8, 4.6, 3.6, 2.4, '#e2ddcc', '#b9b7b0', true],
  [1841.9, 4037.6, -12, 2.6, 2.1, 2.2, '#c9a95e', '#a9a69e', false],
  [1941.2, 3927.7, -40, 3.8, 3, 2.4, '#e2ddcc', '#bdbab2', true],
  [1966.2, 3940.2, -35, 2.4, 2, 2.2, '#c9a95e', '#8f8c86', false],
  [1982, 3829.8, 14, 3, 2.5, 2.4, '#ddd6bd', '#a39f97', false],
  [1976.7, 3925.2, 62, 2.8, 1.6, 2.1, '#8b5a3c', '#a9a69e', false],
];

/** Sand to land in, and the ring where they throw: metres east and north, radius. */
const [LANDING_PIT, THROWING_RING] = [
  [1990.2, 4007, 3.6],
  [1954, 3966.4, 1.07],
];

/**
 * Metres along a line that is given as points, cut in pieces: calls back for each piece with its middle, length and
 * direction.
 *
 * @param {number[][]} line - points in metres
 * @param {Function} visit - called with x, y, length and angle
 */
function eachPiece(line, visit) {
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    const [long, angle] = [Math.hypot(bx - ax, by - ay), Math.atan2(by - ay, bx - ax)];
    const count = Math.max(1, Math.round(long / 2.4));
    for (let k = 0; k < count; k++) {
      const at = (k + 0.5) / count;
      visit(ax + (bx - ax) * at, ay + (by - ay) * at, long / count, angle);
    }
  }
}

/** The white rail on posts all around the track. */
function buildRail() {
  eachPiece([...STADIUM.rail, STADIUM.rail[0]], (x, y, long, angle) => {
    if (RAIL_GATES.some(([a, b, reach]) => Math.hypot(a - x, b - y) < reach)) return;
    const build = createBuilder(x, y, STADIUM.level, angle, sharedTile(x, y));
    build.box(0.08, RAIL_HEIGHT + 0.3, 0.08, whitePaint, -long / 2, -0.3, 0);
    build.box(long + 0.03, 0.12, 0.045, whitePaint, 0, RAIL_HEIGHT - 0.14, 0.05);
    build.box(long + 0.03, 0.035, 0.12, whitePaint, 0, RAIL_HEIGHT, 0.02);
    obstacles.push([x, y, angle, long / 2 + 0.05, 0.22]);
  });
}

/** The low edge of boards between the grass and the cinders. */
function buildInnerEdge() {
  const board = paint('#a39c8a', { kind: 1 });
  eachPiece([...STADIUM.edge, STADIUM.edge[0]], (x, y, long, angle) => {
    createBuilder(x, y, STADIUM.level, angle, sharedTile(x, y)).box(
      long + 0.03,
      0.14,
      0.05,
      board,
      0,
      -0.07,
      0,
    );
  });
}

/** The scoreboard on two tall posts, on top of the bank behind the goal in the north-west. */
function buildScoreboard() {
  const [x, y] = [1853.4, 4093.8];
  const angle = STADIUM_ANGLE + Math.PI / 2;
  const build = createBuilder(x, y, groundHeight(x, y), angle, sharedTile(x, y));
  const back = paint('#2d3a33', { kind: 1 });
  for (const side of [-1.7, 1.7]) build.box(0.16, 4.6, 0.16, whitePaint, side, -0.5, 0);
  build.box(4.4, 1.7, 0.08, back, 0, 2.3, 0.12);
  build.box(4.7, 0.06, 0.5, whitePaint, 0, 4.02, 0.12);
  for (const [i, text] of ['HJEMMELAG   0', 'BORTELAG    0'].entries()) {
    const map = signTexture(text, '#2d3a33', '#f1efe6', 1024, 176, '600 112px Arial,sans-serif');
    const board = standardMaterial({ map });
    build.add(new THREE.PlaneGeometry(4.1, 0.7), board, 0, 3.58 - i * 0.82, 0.17);
  }
  // the board to stand on when the numbers are changed
  build.box(3.6, 0.05, 0.4, paint('#8d877b', { kind: 1 }), 0, 1.35, 0.3);
  build.obstruct(0, 0, 2, 0.3);
}

/**
 * A small hut of boards with a roof that slopes to the back.
 *
 * @param {Array} hut - from STADIUM_HUTS
 */
function buildStadiumHut([x, y, degrees, long, wide, high, wall, roof, hasHatch]) {
  const build = createBuilder(x, y, groundHeight(x, y), (degrees * Math.PI) / 180, sharedTile(x, y));
  const boards = paint(wall, { kind: 1 });
  build.box(long, high + 0.4, wide, boards, 0, -0.4, 0);
  build.box(long + 0.5, 0.1, wide + 0.6, paint(roof, { kind: 5 }), 0, high + 0.04, 0, 0.09);
  for (const X of [-long / 2, long / 2])
    for (const Z of [-wide / 2, wide / 2]) build.box(0.12, high + 0.4, 0.12, whitePaint, X, -0.4, Z);
  if (hasHatch) {
    // two hatches for tickets, with a shelf, and a door on the other side
    for (const X of [-long / 4, long / 4]) {
      build.box(0.95, 0.75, 0.05, whitePaint, X, 1.05, wide / 2 + 0.01);
      build.box(0.81, 0.61, 0.05, paint('#3a4038', { roughness: 0.6 }), X, 1.12, wide / 2 + 0.025);
      build.box(1.05, 0.04, 0.28, whitePaint, X, 1, wide / 2 + 0.12);
    }
    const sign = standardMaterial({
      map: signTexture('BILLETTER', '#f1efe6', '#27303a', 512, 96, '600 62px Arial,sans-serif'),
    });
    build.add(new THREE.PlaneGeometry(1.7, 0.32), sign, 0, 2.05, wide / 2 + 0.03);
    build.box(0.85, 1.95, 0.05, paint('#5d6b57', { kind: 1 }), 0, 0.02, -wide / 2 - 0.01);
  } else build.box(0.8, 1.85, 0.05, paint('#4f5a4c', { kind: 1 }), 0, 0.02, wide / 2 + 0.01);
  build.obstruct(0, 0, long / 2 + 0.2, wide / 2 + 0.2);
}

/** The small white shelter with a round roof, on top of the bank behind the benches in the north-east. */
function buildRoundShelter() {
  const [x, y] = stadiumPoint(8, 54.6);
  const build = createBuilder(x, y, groundHeight(x, y), STADIUM_ANGLE, sharedTile(x, y));
  const boards = paint('#e9e6db', { kind: 1 });
  for (const X of [-1.25, 1.25]) build.box(0.09, 2.15, 1.9, boards, X, -0.3, 0);
  build.box(2.5, 2.3, 0.08, boards, 0, -0.3, -0.92);
  build.box(2.4, 0.08, 1.8, paint('#8d877b', { kind: 1 }), 0, 0, 0);
  build.box(2.3, 0.05, 0.4, paint('#8d877b', { kind: 1 }), 0, 0.48, -0.66);
  const roof = new THREE.CylinderGeometry(1.75, 1.75, 2.3, 20, 1, true, -0.87, 1.74).rotateX(-Math.PI / 2);
  build.add(roof, paint('#e4e1d6', { kind: 5, side: 2 }), 0, 0.72, 0.1);
  build.obstruct(0, 0, 1.4, 1.1);
}

/** The heap of sand where the jumpers land, and the ring of concrete where they put the shot. */
function buildFieldEvents() {
  const build = createBuilder(...LANDING_PIT.slice(0, 2), STADIUM.level, 0, sharedTile(...LANDING_PIT));
  const sand = paint('#cdbf9f', { kind: 4 });
  build.add(new THREE.CylinderGeometry(LANDING_PIT[2] * 0.86, LANDING_PIT[2], 0.34, 24), sand, 0, 0.12, 0);
  const upright = (X, Z) => {
    build.box(0.07, 3.6, 0.07, whitePaint, X, 0, Z);
    build.box(0.5, 0.06, 0.5, paint('#5b5348', { kind: 1 }), X, 0, Z);
  };
  upright(-3.2, 2.6);
  upright(0.4, 4.4);
  const ring = createBuilder(...THROWING_RING.slice(0, 2), STADIUM.level, 0, sharedTile(...THROWING_RING));
  ring.add(
    new THREE.CylinderGeometry(THROWING_RING[2], THROWING_RING[2], 0.12, 28),
    paint('#b8b4a8', { kind: STONE.concrete }),
    0,
    0,
    0,
  );
  ring.box(1.2, 0.1, 0.11, whitePaint, 1.05, 0.05, -0.1, 0, Math.PI / 2);
}

/** Width of a lane in metres. */
const LANE_WIDTH = 1.22;

/**
 * The white lines on the cinders: six lanes around the field, three more where the sprinters run, and the marks where
 * they start and finish. The lines are as on the photo of 1951.
 */
function drawLanes() {
  const { straight, inner, outer, sprint } = STADIUM;
  for (let lane = 0; lane < 7; lane++) {
    const radius = Math.min(inner + 0.35 + lane * LANE_WIDTH, outer - 0.4);
    const line = [];
    for (const end of [1, -1])
      for (let degrees = 90; degrees >= -90; degrees -= 2) {
        const turn = (degrees * Math.PI) / 180;
        line.push(stadiumPoint(end * (straight + radius * Math.cos(turn)), end * radius * Math.sin(turn)));
      }
    drawChalk([[...line, line[0]], 0.05]);
  }
  for (let lane = 1; lane < 4; lane++) {
    const across = -(outer - 0.4 + lane * LANE_WIDTH);
    drawChalk([[stadiumPoint(-57, across), stadiumPoint(57, across)], 0.05]);
  }
  for (const along of [-54, 46])
    drawChalk([[stadiumPoint(along, -inner - 0.3), stadiumPoint(along, -sprint + 1.3)], 0.08]);
}

/**
 * Builds everything at the stadium that stands on the ground.
 */
export function buildStadium() {
  buildStadiumStands();
  buildRail();
  buildInnerEdge();
  drawLanes();
  buildScoreboard();
  buildFieldEvents();
  buildRoundShelter();
  STADIUM_HUTS.forEach(buildStadiumHut);
}
