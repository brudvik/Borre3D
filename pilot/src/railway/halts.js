/**
 * @file The halts Vestre Sande, Langgrunn and Steinsnes, and the crossings with gates between Borre and Horten.
 *
 * Steinsnes had a gravel platform with a concrete edge north of the crossing in St. Halvards vei, and dark gates that
 * stood open (Widerøe's photos of 1960). The gates were old and sagging, and the signs were rusty (Gjengangeren 1964).
 * Vestre Sande and the other crossings are assumed to look the same. What the photos show of Steinsnes alone is in
 * `steinsnes-halt.js`. Langgrunn had a platform of planks, see `langgrunn-halt.js`.
 */
import { createBuilder } from '../core/builder.js';
import { signTexture } from '../core/building-parts.js';
import { paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { RAILWAY } from './alignment.js';
import { layPlanks } from './level-crossing.js';
import { LANGGRUNN_CROSSING, OPEN_CROSSINGS } from './crossings.js';
import { STATIONS } from './stations.js';
import { buildLanggrunnHalt } from './langgrunn-halt.js';
import { buildSteinsnesHalt } from './steinsnes-halt.js';
import { buildHaltPlatform } from './track.js';

/** Half the length of the platform at a halt in metres. */
const HALF_PLATFORM = 24;

/**
 * A point beside the line.
 *
 * @param {number} s - metres along the line
 * @param {number} beside - metres to the left of the middle of the track
 * @param {Object} [track] - from createTrack
 * @returns {number[]} east, north, and the direction of the line in radians
 */
function besideTrack(s, beside, track = RAILWAY) {
  const [x, y, , r] = track.at(s);
  return [x - Math.sin(r) * beside, y + Math.cos(r) * beside, r];
}

/**
 * The name of a halt on a board between two posts, seen from the train.
 *
 * @param {string} name - name of the halt
 * @param {number} s - metres along the line
 * @param {number} side - 1 to the left of the track, and -1 to the right
 * @param {boolean} hasBench - is there a bench beside the board?
 * @param {Object} [track] - from createTrack
 */
export function addNameBoard(name, s, side, hasBench, track = RAILWAY) {
  const [x, y, angle] = besideTrack(s, side * 3.5, track);
  const build = createBuilder(x, y, groundHeight(x, y), angle);
  const wood = paint('#5b4a3a', { kind: 1 });
  for (const X of [-1.05, 1.05]) build.box(0.11, 2.5, 0.11, wood, X, 0, 0);
  const text = signTexture(name, '#efece1', '#1d1c1a', 512, 96, '600 66px Arial,sans-serif', '#1d1c1a');
  const board = standardMaterial({ map: text });
  board.userData.isGlass = 1;
  build.box(2.3, 0.46, 0.13, wood, 0, 1.95, 0); // in front of the posts, so that they do not cover the name
  for (const q of [-1, 1])
    build.add(new THREE.PlaneGeometry(2.2, 0.41), board, 0, 2.18, q * 0.068, 0, q > 0 ? 0 : Math.PI);
  if (hasBench) {
    build.box(1.8, 0.05, 0.36, paint('#7a5a3c', { kind: 1 }), 4, 0.72, 0);
    for (const X of [3.3, 4.7]) build.box(0.08, 0.72, 0.32, wood, X, 0, 0);
  }
  build.finish();
  obstacles.push([x, y, angle, 1.2, 0.2]);
}

/**
 * A crossing without barriers: planks, a warning cross, and an old gate that stands open on each side.
 *
 * @param {number} s - metres along the line
 * @param {number} number - number of the crossing, so that the gates do not all sag the same way
 */
function buildGatedCrossing(s, number) {
  layPlanks(s, 5.2);
  const brown = paint('#4a3a36', { kind: 1 });
  const [white, rust] = [paint('#dcd6c6'), paint('#8c4b35')];
  for (const side of [-1, 1]) {
    const [x, y, r] = besideTrack(s - 4.4, side * 4.4);
    const away = r + (side * Math.PI) / 2;
    const build = createBuilder(x, y, groundHeight(x, y), away);
    build.box(0.16, 1.45, 0.16, brown, 0, 0, 0);
    const sag = -0.03 - 0.015 * ((number + (side > 0 ? 1 : 0)) % 3);
    for (const height of [0.3, 0.65, 1]) build.box(3.4, 0.09, 0.04, brown, 1.8, height - 0.06, 0, 0, 0, sag);
    build.box(3.4, 0.08, 0.04, brown, 1.8, 0.6, 0.03, 0, 0, 0.2);
    build.box(0.09, 0.95, 0.05, brown, 3.45, 0.12, 0);
    build.finish();
    obstacles.push([x + Math.cos(away) * 1.8, y + Math.sin(away) * 1.8, away, 1.8, 0.15]);
    const [u, v] = besideTrack(s + side * 3.4, side * 3.4);
    const sign = createBuilder(u, v, groundHeight(u, v), r);
    sign.box(0.09, 2.7, 0.09, rust, 0, 0, 0);
    for (const tilt of [-0.55, 0.55])
      sign.box(1.25, 0.17, 0.03, white, 0, 2.4, side * 0.06 + tilt * 0.03, 0, 0, tilt);
    sign.finish();
    obstacles.push([u, v, 0, 0.15, 0.15]);
  }
}

/**
 * Builds the halts and the crossings.
 */
export function buildHalts() {
  for (const { name, at, side, isStaffed, hasOwnLook, board = 0 } of STATIONS) {
    if (isStaffed || hasOwnLook) continue;
    const s = RAILWAY.distanceAt(...at);
    buildHaltPlatform(side, RAILWAY, s - HALF_PLATFORM, s + HALF_PLATFORM);
    addNameBoard(name.toUpperCase(), s + board, side, !board);
  }
  buildSteinsnesHalt();
  buildLanggrunnHalt(RAILWAY.distanceAt(...STATIONS.find(({ name }) => name == 'Langgrunn').at));
  OPEN_CROSSINGS.forEach((place, i) => {
    const s = RAILWAY.distanceAt(...place);
    // at Langgrunn a photo shows neither gates nor crosses beside the track, only the navy's gate farther east
    if (i == LANGGRUNN_CROSSING) layPlanks(s, 5.2);
    else buildGatedCrossing(s, i);
  });
}
