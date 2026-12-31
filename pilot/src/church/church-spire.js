/**
 * @file The spire of Borre church: black boards that lie, from a square at the eaves to eight sides, with raised boards
 * along the edges, and the iron on top with three whorls of scrolls, a ball, a weathercock and a cross.
 *
 * Measured in slides from 1964 and 1974 (Olden, PA_AMO_1_115 and 2_338), and in close photographs from 2026.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, linearColour, paint, standardMaterial } from '../core/materials.js';
import { buildGeometry } from '../core/meshes.js';
import { churchPlace } from './rooms/church-plan.js';
import { tube, turned } from './rooms/church-shapes.js';

/** Height of the eaves above the floor of the church. */
const SPIRE_FOOT = 15.85;

/** Half the width at the eaves, where the slope changes and at the top, and the heights of the last two. */
const SPIRE_SHAPE = { eaves: 2.5, bend: 1.42, bendAt: 1.85, tip: 0.17, tipAt: 8.05 };

/** Height of a board that can be seen, in metres. */
const LAP = 0.17;

/** One board from its lower edge to where the next one covers it, with the shade of that one. */
function boardShade() {
  const map = canvasTexture(4, 64, (c, width, height) => {
    const tone = c.createLinearGradient(0, height, 0, 0);
    tone.addColorStop(0, '#ffffff');
    tone.addColorStop(0.72, '#e2e2e2');
    tone.addColorStop(0.86, '#6a6a6a');
    tone.addColorStop(1, '#303030');
    c.fillStyle = tone;
    c.fillRect(0, 0, width, height);
  });
  map.anisotropy = 8;
  return map;
}

/** What the spire is made of. */
const SPIRE_METALS = {
  boards: standardMaterial({ map: boardShade(), color: linearColour('#36363b'), roughness: 0.8 }),
  edges: paint('#1e1e21', { roughness: 0.7 }),
  lead: paint('#74777a', { metalness: 0.3, roughness: 0.55 }),
  iron: paint('#1f2022', { metalness: 0.4, roughness: 0.6 }),
  gilded: paint('#a8904f', { metalness: 0.5, roughness: 0.45 }),
};

/** A point between two others. */
const between = (from, to, share) => from.map((value, i) => value + (to[i] - value) * share);

/**
 * Boards that lie across a face, each of them with its lower edge a little out from the one below.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[][]} foot - the two lower corners
 * @param {number[][]} head - the two upper corners
 * @param {number[]} outward - which way is out: X, Y and Z
 */
function lapBoards(build, foot, head, outward) {
  const slope = Math.hypot(...[0, 1, 2].map((i) => (head[0][i] + head[1][i] - foot[0][i] - foot[1][i]) / 2));
  const rows = Math.round(slope / LAP);
  const out = (point, by) => point.map((value, i) => value + outward[i] * by);
  const [positions, uvs] = [[], []];
  // the corners go around so that the front of every board is outside: seen from there, the foot goes to the right
  const [across, up] = [0, 1].map((k) =>
    [0, 1, 2].map((i) => (k ? head[0][i] + head[1][i] - foot[0][i] - foot[1][i] : head[1][i] - head[0][i])),
  );
  const normal = [0, 1, 2].map((i) => {
    const [j, k] = [(i + 1) % 3, (i + 2) % 3];
    return across[j] * up[k] - across[k] * up[j];
  });
  const isOutside = normal.reduce((sum, value, i) => sum + value * outward[i], 0) > 0;
  if (!isOutside) return lapBoards(build, [foot[1], foot[0]], [head[1], head[0]], outward);
  for (let row = 0; row < rows; row++) {
    const [low, high] = [row / rows, (row + 1) / rows];
    const lower = [0, 1].map((side) => between(foot[side], head[side], low));
    const upper = [0, 1].map((side) => between(foot[side], head[side], high));
    const [a, b] = lower.map((point) => out(point, 0.026));
    const front = [a, b, upper[1], a, upper[1], upper[0]];
    const edge = [lower[0], lower[1], b, lower[0], b, a];
    positions.push(...front.flat(), ...edge.flat());
    uvs.push(...[0.02, 0.02, 0.98, 0.02, 0.98, 0.98].flatMap((v) => [0.5, v]));
    uvs.push(...edge.flatMap(() => [0.5, 0.98]));
  }
  build.add(buildGeometry(positions, uvs), SPIRE_METALS.boards, 0, SPIRE_FOOT, 0);
}

/**
 * A raised board along an edge.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number[]} from - lower end: X, Y and Z
 * @param {number[]} to - upper end
 * @param {number} wide - width in metres
 */
function edgeBoard(build, from, to, wide) {
  const [start, end] = [from, to].map((point) => new THREE.Vector3(...point));
  const along = end.clone().sub(start);
  const board = new THREE.BoxGeometry(wide, along.length() + 0.06, 0.06);
  const up = along.clone().normalize();
  const middle = start.clone().add(end).multiplyScalar(0.5);
  const out = new THREE.Vector3(middle.x, 0, middle.z).normalize();
  const side = new THREE.Vector3().crossVectors(up, out).normalize();
  out.crossVectors(side, up);
  board.applyMatrix4(new THREE.Matrix4().makeBasis(side, up, out).setPosition(middle));
  build.add(board, SPIRE_METALS.edges, 0, SPIRE_FOOT, 0);
}

/**
 * The spire itself. The four sides that follow the walls go all the way down. Those between them end in a point at the
 * corners.
 *
 * @param {Object} build - builder from createBuilder
 */
function boardSpire(build) {
  const { eaves, bend, bendAt, tip, tipAt } = SPIRE_SHAPE;
  const share = Math.tan(Math.PI / 8);
  const turn = (k, [x, y, z]) => {
    const [cos, sin] = [Math.cos((k * Math.PI) / 2), Math.sin((k * Math.PI) / 2)];
    return [x * cos - z * sin, y, x * sin + z * cos];
  };
  for (let k = 0; k < 4; k++) {
    const at = (x, y, z) => turn(k, [x, y, z]);
    const corner = at(eaves, 0, eaves);
    const [low, low2] = [at(bend, bendAt, bend * share), at(bend * share, bendAt, bend)];
    const [high, high2] = [at(tip, tipAt, tip * share), at(tip * share, tipAt, tip)];
    const out = at(1, 0.45, 0);
    lapBoards(build, [at(eaves, 0, -eaves), corner], [at(bend, bendAt, -bend * share), low], out);
    lapBoards(build, [at(bend, bendAt, -bend * share), low], [at(tip, tipAt, -tip * share), high], out);
    const across = at(Math.SQRT1_2, 0.3, Math.SQRT1_2);
    lapBoards(build, [corner, corner], [low, low2], across);
    lapBoards(build, [low, low2], [high, high2], across);
    for (const [from, to] of [
      [low, high],
      [low2, high2],
    ]) {
      edgeBoard(build, corner, from, 0.17);
      edgeBoard(build, from, to, 0.17);
    }
    // the edge of the roof, and the boards under it
    edgeBoard(build, at(eaves - 0.02, -0.01, -eaves), at(eaves - 0.02, -0.01, eaves), 0.07);
  }
}

/**
 * A whorl of scrolls around the rod: four pairs that curl outwards, one up and one down.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} y - height of its middle
 * @param {number} size - metres from the rod to the outside
 */
function forgeWhorl(build, y, size) {
  const curl = [
    [0, 0],
    [0.35, 0.12],
    [0.75, 0.3],
    [1, 0.62],
    [0.86, 0.95],
    [0.58, 0.96],
    [0.5, 0.74],
    [0.64, 0.64],
  ];
  for (let k = 0; k < 4; k++)
    for (const e of [-1, 1]) {
      const turn = (k * Math.PI) / 2 + 0.4;
      const points = curl.map(([out, up]) => [
        Math.cos(turn) * out * size,
        e * up * size * 0.85,
        Math.sin(turn) * out * size,
      ]);
      build.add(tube(points, 0.009, 4, 12), SPIRE_METALS.iron, 0, y, 0);
    }
}

/**
 * The weathercock. Its tail was pale as gold in 1964. That the rest is dark may be because it is in the shade.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} y - height of its feet
 */
function weathercock(build, y) {
  const plate = (points, material) => {
    const shape = new THREE.Shape(points.map(([x, up]) => new THREE.Vector2(x, up)));
    const metal = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
    build.add(metal, material, 0, y, -0.007, 0, 0.5, 0);
  };
  const body = [
    [-0.03, 0],
    [0.03, 0],
    [0.1, 0.07],
    [0.12, 0.17],
    [0.02, 0.15],
    [-0.07, 0.21],
    [-0.09, 0.3],
    [-0.14, 0.33],
    [-0.16, 0.28],
    [-0.21, 0.25],
    [-0.16, 0.23],
    [-0.17, 0.12],
    [-0.11, 0.04],
  ];
  const tail = [
    [0.07, 0.07],
    [0.15, 0.1],
    [0.21, 0.17],
    [0.29, 0.19],
    [0.24, 0.24],
    [0.3, 0.3],
    [0.22, 0.32],
    [0.15, 0.28],
    [0.1, 0.18],
  ];
  plate(body, SPIRE_METALS.iron);
  plate(tail, SPIRE_METALS.gilded);
}

/**
 * The knob of metal on the tip, and the rod with all that it carries.
 *
 * @param {Object} build - builder from createBuilder
 */
function ironOnTop(build) {
  const { iron, lead } = SPIRE_METALS;
  const foot = SPIRE_FOOT + SPIRE_SHAPE.tipAt;
  const collar = [
    [0.21, -0.1],
    [0.12, 0.42],
    [0.1, 0.44],
  ];
  const knob = [
    [0.1, 0.42],
    [0.19, 0.45],
    [0.19, 0.49],
    [0.13, 0.52],
    [0.13, 0.6],
    [0.2, 0.64],
    [0.2, 0.69],
    [0.12, 0.76],
    [0.1, 0.88],
    [0.05, 0.95],
    [0.05, 1.0],
    [0.09, 1.05],
    [0.07, 1.12],
    [0.02, 1.15],
  ];
  build.add(turned(collar, 8), lead, 0, foot, 0);
  build.add(turned(knob, 14), iron, 0, foot, 0);
  // small teeth around the two rings, like a crown
  for (const [y, reach] of [
    [0.49, 0.18],
    [0.69, 0.19],
  ])
    for (let k = 0; k < 10; k++) {
      const turn = (k * Math.PI) / 5;
      build.box(0.03, 0.05, 0.03, iron, Math.cos(turn) * reach, foot + y, Math.sin(turn) * reach, 0, -turn);
    }
  const base = foot + 0.45;
  build.box(0.032, 4.1, 0.032, iron, 0, base + 0.4, 0);
  for (const [y, size] of [
    [1.45, 0.24],
    [2.3, 0.2],
    [2.75, 0.17],
  ])
    forgeWhorl(build, base + y, size);
  build.add(new THREE.SphereGeometry(0.105, 14, 10), iron, 0, base + 3.3, 0);
  weathercock(build, base + 3.62);
  // the cross, with a small scroll at every end
  build.box(0.34, 0.024, 0.024, iron, 0, base + 4.27, 0, 0, 0.5);
  for (const e of [-1, 1]) {
    build.add(
      new THREE.TorusGeometry(0.035, 0.007, 5, 12),
      iron,
      Math.cos(0.5) * e * 0.18,
      base + 4.3,
      -Math.sin(0.5) * e * 0.18,
      0,
      0.5,
    );
    build.add(
      new THREE.TorusGeometry(0.03, 0.007, 5, 12),
      iron,
      Math.cos(0.5) * e * 0.035,
      base + 4.48,
      -Math.sin(0.5) * e * 0.035,
      0,
      0.5,
    );
  }
}

/**
 * Builds the spire on its turret.
 *
 * @param {number} tx - position of the turret along the nave
 */
export function buildSpire(tx) {
  const [x, y, z, angle] = churchPlace();
  const build = createBuilder(x + Math.cos(angle) * tx, y + Math.sin(angle) * tx, z, angle);
  boardSpire(build);
  ironOnTop(build);
  build.finish();
}
