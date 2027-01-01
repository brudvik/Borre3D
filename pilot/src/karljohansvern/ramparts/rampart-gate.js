/**
 * @file Vollporten: where Nedre vei goes through the earth rampart, with a wall of stone on both sides. The gates are
 * gone, and the opening was made wider in the 1920s.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { turfGround } from '../../park/turf-roof.js';
import { STONE } from '../../shading/masonry.js';
import { ruledSurface } from '../moringa/battery-plan.js';

/**
 * The two walls, from south to north: metres east and north of the foot, and the way to the earth behind, which is -1
 * for west and 1 for east.
 */
const RAMPART_WALLS = [
  {
    line: [
      [2081.5, 4480],
      [2081.3, 4500],
      [2081.2, 4516.2],
    ],
    behind: -1,
  },
  {
    line: [
      [2092.2, 4447],
      [2092.1, 4470],
      [2092, 4500],
      [2092, 4515.6],
    ],
    behind: 1,
  },
];

/** Metres between the places where the height is measured. */
const GATE_STEP = 2;

/** How far behind the foot the height of the earth is read, and how far back the turf goes. */
const EARTH_REACH = { read: 3.4, turf: 3.6 };

/** How many metres from its ends the wall has its full height. */
const GATE_TAPER = 5;

/** How much the wall leans towards the earth for each metre upwards, and how wide its top is. */
const GATE_LEAN = { back: 0.1, top: 0.45 };

/**
 * Points along a line, about GATE_STEP apart.
 *
 * @param {number[][]} line - corners, metres east and north
 */
function stationsAlong(line) {
  const stations = [];
  line.slice(1).forEach(([x1, y1], i) => {
    const [x0, y0] = line[i];
    const count = Math.round(Math.hypot(x1 - x0, y1 - y0) / GATE_STEP);
    for (let k = i ? 1 : 0; k <= count; k++)
      stations.push([x0 + ((x1 - x0) * k) / count, y0 + ((y1 - y0) * k) / count]);
  });
  return stations;
}

/**
 * Builds one of the walls, and the turf that runs from its top to the rampart.
 *
 * @param {Object} build - from createBuilder, with X east and Z south
 * @param {{line: number[][], behind: number}} wall - one of RAMPART_WALLS
 * @param {{stone: THREE.Material, top: THREE.Material, turf: THREE.Material}} looks - materials
 */
function buildGateWall(build, { line, behind }, looks) {
  const edges = { foot: [], head: [], back: [], turf: [], bank: [] };
  const stations = stationsAlong(line);
  stations.forEach(([x, y], i) => {
    const ground = groundHeight(x - behind * 1.4, y);
    const earth = groundHeight(x + behind * EARTH_REACH.read, y);
    // the wall becomes lower towards its ends
    const fromEnd = Math.min(i, stations.length - 1 - i) * GATE_STEP;
    const share = Math.min(1, 0.25 + fromEnd / GATE_TAPER);
    const top = ground + Math.max(earth + 0.02 - ground, 0.3) * share;
    const shift = behind * GATE_LEAN.back * (top - ground);
    edges.foot.push([x, ground - 0.6, -y]);
    edges.head.push([x + shift, top, -y]);
    edges.back.push([x + shift + behind * GATE_LEAN.top, top, -y]);
    edges.turf.push([x + shift + behind * GATE_LEAN.top * 0.8, top + 0.03, -y]);
    const reach = x + behind * EARTH_REACH.turf;
    edges.bank.push([reach, groundHeight(reach, y) - 0.06, -y]);
  });
  build.add(ruledSurface(edges.foot, edges.head), looks.stone, 0, 0, 0);
  build.add(ruledSurface(edges.head, edges.back), looks.top, 0, 0, 0);
  build.add(ruledSurface(edges.turf, edges.bank), looks.turf, 0, 0, 0);
  // the two ends, which go into the earth
  for (const i of [0, stations.length - 1]) {
    const inwards = ([X, Y, Z]) => [X + behind * 2.6, Y, Z];
    const [foot, head] = [edges.foot[i], edges.head[i]];
    const bank = [inwards(foot)[0], edges.head[i][1] - 0.15, head[2]];
    build.face(looks.stone, foot, head, bank, inwards(foot));
  }
  for (let i = 1; i < stations.length; i++) {
    const [[x0, y0], [x1, y1]] = [stations[i - 1], stations[i]];
    const [x, y] = [(x0 + x1) / 2 + behind * 0.45, (y0 + y1) / 2];
    const low = edges.foot[i][1];
    build.obstruct(x, -y, 0.4, GATE_STEP / 2 + 0.05, low, edges.head[i][1] - 0.1);
  }
}

/** Builds the walls of the gate. */
export function buildRampartGate() {
  const turf = turfGround();
  turf.color.setRGB(1.3, 1.48, 2);
  const looks = {
    stone: paint('#7d776e', { kind: STONE.rubble, side: 2 }),
    top: paint('#8a857b', { kind: STONE.granite, side: 2 }),
    turf,
  };
  const build = createBuilder(0, 0, 0, 0);
  for (const wall of RAMPART_WALLS) buildGateWall(build, wall, looks);
  build.finish();
}
