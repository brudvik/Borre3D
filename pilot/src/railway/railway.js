/**
 * @file The Horten line around 1960: alignment, and the order in which it is built.
 */
import { buildClocks } from './station-clock.js';
import { LOOP_LINE, MAIN_LINE, RAILWAY, SKOPPUM_SIDING, YARD_TRACKS } from './alignment.js';
import { buildBridges } from './bridges.js';
import { buildDepartureBoards } from './departure-board.js';
import { buildHalts } from './halts.js';
import { buildHortenYard, YARD_START } from './horten-yard.js';
import { buildLevelCrossing } from './level-crossing.js';
import { runTrain } from './moving-train.js';
import {
  buildLampPost,
  buildOverheadLine,
  finishOverheadLine,
  lineMaterials,
  wireBeside,
} from './overhead-line.js';
import { buildLeftPlatform, buildPlatform, layRails, laySleepers } from './track.js';
import { buildTrain } from './train.js';

/** The part of the platforms at Skoppum along the tracks: from south to north, metres east and north. */
const SKOPPUM_PLATFORM = {
  main: [
    [-2628.1, 1100.6],
    [-2617.4, 1195.9],
  ],
  branch: [
    [-2595.4, 1194.4],
    [-2606.1, 1099],
  ],
};

/** The platform in Horten, on the town side of the first track, from south to north. */
const HORTEN_PLATFORM = [
  [1744, 3110],
  [1785, 3214],
];

/** Lamp posts: metres east and north, and the side of the lamp. The ones at Skoppum are assumed. */
const LAMP_POSTS = [
  [131, 170.5, 1],
  [199.5, 183.6, 1],
  [-2610, 1104.6, 1],
  [-2601, 1185, 1],
];

/**
 * Builds track, wires, platforms, bridges, crossing and train.
 */
export function buildRailway() {
  const dummy = new THREE.Object3D(),
    roadX = 334,
    roadY = 219.3,
    roadAngle = (67 * Math.PI) / 180;

  const tracks = [RAILWAY, MAIN_LINE, LOOP_LINE, SKOPPUM_SIDING, ...YARD_TRACKS];
  layRails(tracks);
  for (const track of tracks) laySleepers(dummy, track);
  const firstMast = RAILWAY.distanceAtX(122),
    spacing = (RAILWAY.distanceAtX(235) - firstMast) / 2;
  const yardStart = RAILWAY.distanceAt(...YARD_START);
  buildHortenYard(buildOverheadLine(RAILWAY, firstMast, spacing, yardStart + 5));
  buildOverheadLine(MAIN_LINE, 20, spacing);
  wireBeside(SKOPPUM_SIDING, RAILWAY, firstMast % spacing, spacing);
  for (const post of LAMP_POSTS) buildLampPost(...post);
  buildPlatform(false, RAILWAY, RAILWAY.distanceAtX(186), RAILWAY.distanceAtX(244));
  buildLeftPlatform(RAILWAY, ...HORTEN_PLATFORM.map((end) => RAILWAY.distanceAt(...end)));
  for (const [track, ends] of [
    [MAIN_LINE, SKOPPUM_PLATFORM.main],
    [RAILWAY, SKOPPUM_PLATFORM.branch],
  ])
    buildPlatform(true, track, ...ends.map((end) => track.distanceAt(...end)));
  buildBridges();
  buildHalts();
  const moveBarriers = buildLevelCrossing(roadX, roadAngle, roadY);
  finishOverheadLine();
  runTrain(buildTrain(lineMaterials.insulator), roadX, moveBarriers);
  buildDepartureBoards();
  buildClocks();
}
