/**
 * @file The Horten line around 1960: alignment, and the order in which it is built.
 */
import { buildClocks } from './station-clock.js';
import { ADAL_MAST, buildAdalStation } from './adal-station.js';
import {
  ADAL_LOOP,
  ADAL_SIDING,
  NYKIRKE_GOODS,
  NYKIRKE_LOOP,
  GOODS_LINE,
  LOOP_LINE,
  MAIN_LINE,
  NORTH_LINE,
  RAILWAY,
  SKOPPUM_SIDING,
  YARD_TRACKS,
  trackAt,
} from './alignment.js';
import { buildBridges } from './bridges.js';
import { buildDepartureBoards } from './departure-board.js';
import { buildHalts } from './halts.js';
import { buildHortenYard, YARD_START } from './horten-yard.js';
import { buildNykirkeStation } from './nykirke-station.js';
import { VALLEY_CROSSINGS } from './crossings.js';
import { buildLevelCrossing, layPlanks } from './level-crossing.js';
import { buildMainLineTrain } from './main-line-train.js';
import { runTrain } from './moving-train.js';
import {
  buildLampPost,
  buildOverheadLine,
  finishOverheadLine,
  hangWires,
  lineMaterials,
  wireBeside,
} from './overhead-line.js';
import { buildLeftPlatform, buildNarrowPlatform, buildPlatform, layRails, laySleepers } from './track.js';
import { buildTrain } from './train.js';

/** The part of the platforms at Skoppum along the tracks: from south to north, metres east and north. */
const SKOPPUM_PLATFORM = {
  main: [
    [-2627.5, 1099.6],
    [-2598.4, 1281.8],
  ],
  branch: [
    [-2595, 1210],
    [-2609.5, 1110],
  ],
  between: [
    [-2628.9, 1100],
    [-2597.8, 1296],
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
  [-2606.5, 1106, 1],
  [-2611.5, 1184, 1],
];

/**
 * Builds track, wires, platforms, bridges, crossing and train.
 */
export function buildRailway() {
  const dummy = new THREE.Object3D();

  const tracks = [
    RAILWAY,
    NORTH_LINE,
    MAIN_LINE,
    LOOP_LINE,
    GOODS_LINE,
    SKOPPUM_SIDING,
    ADAL_LOOP,
    ADAL_SIDING,
    NYKIRKE_LOOP,
    NYKIRKE_GOODS,
    ...YARD_TRACKS,
  ];
  layRails(tracks);
  for (const track of tracks) laySleepers(dummy, track);
  const firstMast = RAILWAY.distanceAtX(122),
    spacing = (RAILWAY.distanceAtX(235) - firstMast) / 2;
  const yardStart = RAILWAY.distanceAt(...YARD_START);
  const branch = buildOverheadLine(RAILWAY, firstMast, spacing, yardStart + 5);
  buildHortenYard(branch.at(-1));
  // the masts north of Skoppum go on at the same distances
  const northMast = (NORTH_LINE.length + firstMast) % spacing;
  const north = buildOverheadLine(NORTH_LINE, NORTH_LINE.length + (firstMast % spacing), spacing);
  hangWires(north.at(-1), branch[0]);
  const adalMast = MAIN_LINE.distanceAt(...ADAL_MAST);
  buildOverheadLine(MAIN_LINE, adalMast, spacing);
  wireBeside(ADAL_LOOP, MAIN_LINE, adalMast % spacing, spacing);
  for (const track of [NYKIRKE_LOOP, NYKIRKE_GOODS]) wireBeside(track, NORTH_LINE, northMast, spacing);
  wireBeside(SKOPPUM_SIDING, RAILWAY, firstMast % spacing, spacing);
  for (const post of LAMP_POSTS) buildLampPost(...post);
  buildPlatform(false, RAILWAY, RAILWAY.distanceAtX(186), RAILWAY.distanceAtX(244));
  buildLeftPlatform(RAILWAY, ...HORTEN_PLATFORM.map((end) => RAILWAY.distanceAt(...end)));
  for (const [track, ends] of [
    [MAIN_LINE, SKOPPUM_PLATFORM.main],
    [RAILWAY, SKOPPUM_PLATFORM.branch],
  ])
    buildPlatform(true, track, ...ends.map((end) => track.distanceAt(...end)));
  buildNarrowPlatform(MAIN_LINE, ...SKOPPUM_PLATFORM.between.map((end) => MAIN_LINE.distanceAt(...end)));
  buildBridges();
  buildHalts();
  buildAdalStation();
  buildNykirkeStation();
  for (const { at, width } of VALLEY_CROSSINGS) {
    const [track, s] = trackAt([MAIN_LINE, ADAL_LOOP, RAILWAY, NORTH_LINE, NYKIRKE_LOOP, NYKIRKE_GOODS], at);
    layPlanks(s, width, track);
  }
  const crossing = buildLevelCrossing();
  finishOverheadLine();
  runTrain(buildTrain(lineMaterials.insulator), crossing);
  buildMainLineTrain(lineMaterials.insulator);
  buildDepartureBoards();
  buildClocks();
}
