/**
 * @file The Horten line around 1960: alignment, and the order in which it is built.
 */
import { RAILWAY } from './alignment.js';
import { buildLevelCrossing } from './level-crossing.js';
import { runTrain } from './moving-train.js';
import { buildOverheadLine, buildPlatformLamps } from './overhead-line.js';
import { buildPlatform, layRails, laySleepers } from './track.js';
import { buildTrain } from './train.js';

/**
 * Builds track, wires, platform, crossing and train.
 */
export function buildRailway() {
  const dummy = new THREE.Object3D();
  const P = RAILWAY.points,
    trackLength = P[P.length - 1][3],
    roadX = 334,
    roadY = 219.3,
    roadAngle = (67 * Math.PI) / 180;

  layRails(trackLength);
  laySleepers(dummy);
  const { wood, iron, insulatorMat, addRod, flushRods } = buildOverheadLine(trackLength);
  buildPlatformLamps(addRod, wood, iron);
  buildPlatform();
  const moveBarriers = buildLevelCrossing(roadX, roadAngle, roadY);
  flushRods();
  runTrain(buildTrain(insulatorMat), roadX, trackLength, moveBarriers);
}
