/**
 * @file The middle part of Verftsporten, with the gateway, the great blind arch and the stepped gables.
 */
import { circleOutline, flatWall, rectangle } from '../../church/rooms/church-shapes.js';
import { archRing, backStepped, brickWall, openingOutline, steppedOutline } from '../brick-walls.js';
import { alongWall, roofPiece } from '../gothic-walls.js';
import { YARD_ARCH, GATE_HEIGHTS, GATE_WALLS, HIGH_STEPS } from './yard-gate-plan.js';

/** The blind arch over the gateway, measured from the middle. */
const GREAT_ARCH = { half: 2.1, low: 0, spring: 7.5, top: 9.6 };

/** How deep the blind arch is. */
const ARCH_DEPTH = 0.14;

/**
 * One of the two fronts: towards the street, or towards the yard.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 * @param {number} out - 1 for the street and -1 for the yard
 */
function buildGateFront(build, looks, out) {
  const { middle, yard, street } = GATE_WALLS;
  const Z = out > 0 ? street : yard;
  const corners = [
    [-middle * out, Z],
    [middle * out, Z],
  ];
  const at = middle;
  const arch = { at, ...GREAT_ARCH };
  const upper = { half: 0.62, low: 5.35, spring: 7.75, top: 8.35 };
  const openings = [{ ...arch, low: -0.8, kind: 'bare', deep: ARCH_DEPTH }];
  for (const e of [-1, 1]) {
    openings.push({ at: at + e * 3.55, ...upper });
    const glass = e < 0 && out > 0 ? looks.clear : undefined;
    openings.push({ at: at + e * 3.55, half: 0.6, low: 0.95, spring: 2.1, top: 2.7, rows: 3, glass });
    openings.push({
      at: at + e * 2.7,
      half: 0.13,
      low: 10.2,
      spring: 11.2,
      top: 11.2,
      columns: 1,
      rows: 2,
      edge: 0.04,
    });
  }
  HIGH_STEPS.forEach(([reach, top], i) => {
    const inner = HIGH_STEPS[i + 1]?.[0] ?? -reach;
    const place = (reach + inner) / 2;
    for (const e of place ? [-1, 1] : [1]) {
      const shift = i == 2 ? 0.27 : 0;
      const niche = {
        half: 0.27,
        low: top - 2.05,
        spring: top - 0.75,
        top: top - 0.48,
        kind: 'niche',
        deep: 0.12,
      };
      if (i != 2) openings.push({ at: at + e * (place + shift), ...niche });
    }
  });
  const outline = steppedOutline(at, -0.8, HIGH_STEPS);
  brickWall(build, corners, { outline }, openings, looks);
  // the wall in the blind arch stands a little further in
  const behind = corners.map(([X, z]) => [X, z - out * ARCH_DEPTH]);
  const gateway = {
    at,
    half: YARD_ARCH.half,
    low: -0.8,
    spring: YARD_ARCH.spring,
    top: YARD_ARCH.top,
    kind: 'bare',
    deep: 0.5,
  };
  const pair = [-1, 1].map((e) => ({ at: at + e * 1.02, ...upper }));
  brickWall(build, behind, { outline: openingOutline({ ...arch, low: -0.8 }) }, [gateway, ...pair], looks);
  archRing(build, corners, arch, 0.16, 0.05, looks.ring);
  for (const [wide, far] of [
    [0.2, 0.16],
    [0.42, 0.08],
  ])
    archRing(build, behind, { ...gateway, low: 0.3 }, wide, far, looks.ring);
  const along = alongWall(build, ...behind);
  along.add(flatWall('l', 0.06, circleOutline(at, 8.75, 0.55), [circleOutline(at, 8.75, 0.34)]), looks.ring);
  along.add(flatWall('l', 0.03, circleOutline(at, 8.75, 0.2)), looks.ring);
  for (const [a, b] of [
    [0, middle - 1.9],
    [middle + 1.9, middle * 2],
  ])
    along.add(flatWall('l', ARCH_DEPTH + 0.05, rectangle(a, b, -0.8, 0.3)), looks.plinth);
  backStepped(build, corners, { middle: at, steps: HIGH_STEPS, from: 8.6, thick: 0.45 }, looks);
}

/**
 * Builds the middle part with its roof.
 *
 * @param {Object} build - builder from createBuilder
 * @param {Object} looks - from gateLooks
 */
export function buildGateMiddle(build, looks) {
  buildGateFront(build, looks, 1);
  buildGateFront(build, looks, -1);
  const { middle, yard, front, street } = GATE_WALLS;
  const { ridge } = GATE_HEIGHTS;
  const top = ridge + 0.05;
  const low = top - 0.7 * middle;
  // the sides in front of the wings
  brickWall(
    build,
    [
      [middle, street],
      [middle, front],
    ],
    { low: -0.8, high: low },
    [],
    looks,
  );
  brickWall(
    build,
    [
      [-middle, front],
      [-middle, street],
    ],
    { low: -0.8, high: low },
    [],
    looks,
  );
  const [far, near] = [yard + 0.4, street - 0.4];
  const across = (yard + front) / 2;
  for (const e of [-1, 1]) {
    const edge = e * (middle + 0.25);
    const foot = low - 0.25 * 0.7;
    for (const [a, b, material] of [
      [far, across, e < 0 ? looks.redTile : looks.tile],
      [across, near, looks.tile],
    ])
      roofPiece(build, material, [
        [edge, foot, a],
        [edge, foot, b],
        [0, top, b],
        [0, top, a],
      ]);
  }
  build.box(0.3, 0.1, near - far, looks.cap, 0, top - 0.03, (far + near) / 2);
}
