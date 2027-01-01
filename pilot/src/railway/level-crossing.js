/**
 * @file The level crossing on Raveien: guard rails in the asphalt, road signals, barriers, and planks for other roads.
 *
 * The asphalt itself is the ground: `ground/track-bed.js` lets the road run up to the rails and over them.
 */
import { paint } from '../core/materials.js';
import { addBox } from '../core/meshes.js';
import { RAILWAY } from './alignment.js';
import { buildBarrier } from './barrier.js';
import { buildCrossingSignals } from './crossing-signals.js';
import { ASPHALT_TOP, RAVEIEN_CROSSING, besideCrossingRoad } from './crossings.js';
import { sweepAlongTrack } from './sweep.js';

/** Metres from the middle of the track to the barriers, clear of the masts of the overhead line. */
const BARRIER_FROM_TRACK = 3.5;

/** Metres from the middle of the road to the post of a barrier, and to the tip of its arm. */
const [POST_FROM_MIDDLE, TIP_FROM_MIDDLE] = [4.25, 0.15];

/** Where a signal stands: metres to the right of the middle of the road, and back from the middle of the crossing. */
const SIGNAL = { right: 5, back: 0.4 };

/** Metres to each side of the crossing where a point beside the road is looked for. */
const SEARCH = 25;

/**
 * Lays planks between and beside the rails, where a road crosses.
 *
 * @param {number} s - distance along the line in metres
 * @param {number} width - width of the road in metres
 * @param {Object} [track] - from createTrack
 */
export function layPlanks(s, width, track = RAILWAY) {
  const [x, y, z, r] = track.at(s);
  const planks = paint('#5c4d40');
  for (const v of [-1.25, -0.5, -0.25, 0, 0.25, 0.5, 1.25]) {
    const [east, north] = [x - Math.sin(r) * v, y + Math.cos(r) * v];
    addBox(east, north, z + 0.2, width, 0.165, v * v > 1 ? 0.55 : 0.23, r, planks, false);
  }
}

/**
 * Lays a guard rail inside each rail, with a groove for the wheels, as far as the asphalt goes. The guard rails and the
 * asphalt came in August 1959 (Gjengangeren, 15 and 26 August 1959).
 *
 * @param {number} middle - distance along the line in metres
 */
function layGuardRails(middle) {
  const steel = paint('#7d6a5c', { metalness: 0.5, roughness: 0.5, side: 2 });
  const groove = paint('#17140f', { side: 2 });
  const grooveTop = ASPHALT_TOP + 0.008;
  for (const side of [-1, 1]) {
    let [from, to] = [Infinity, -Infinity];
    for (let s = middle - SEARCH; s <= middle + SEARCH; s += 0.25) {
      const [x, y, , r] = RAILWAY.at(s);
      const place = [x - Math.sin(r) * side * 0.68, y + Math.cos(r) * side * 0.68];
      if (besideCrossingRoad(RAVEIEN_CROSSING, ...place) < -0.3)
        [from, to] = [Math.min(from, s), Math.max(to, s)];
    }
    const lay = (inner, outer, top, material, more) =>
      sweepAlongTrack(
        (side > 0 ? [outer, inner] : [-inner, -outer]).map((v) => [v, top]),
        from - more,
        to + more,
        1,
        material,
        false,
      );
    lay(0.664, 0.717, grooveTop, groove, 0);
    lay(0.604, 0.664, ASPHALT_TOP + 0.014, steel, 0.5);
  }
}

/**
 * The point at a distance from the track that is a number of metres to the right of the middle of the road.
 *
 * @param {number} fromTrack - metres to the left of the track, seen towards Horten
 * @param {number} right - metres to the right, seen towards the north
 */
function pointBesideTrack(fromTrack, right) {
  const { at, heading } = RAVEIEN_CROSSING;
  const middle = RAILWAY.distanceAt(...at);
  let best = null;
  for (let s = middle - SEARCH; s <= middle + SEARCH; s += 0.02) {
    const [x, y, , r] = RAILWAY.at(s);
    const place = [x - Math.sin(r) * fromTrack, y + Math.cos(r) * fromTrack];
    const off = (place[0] - at[0]) * Math.sin(heading) - (place[1] - at[1]) * Math.cos(heading);
    if (!best || Math.abs(off - right) < best.error) best = { place, error: Math.abs(off - right) };
  }
  return best.place;
}

/**
 * The level crossing on Raveien. The barriers became automatic on 2 September 1960, together with the road signals
 * (Gjengangeren, 1 September 1960). Cathrine Holt recalls them in Borreminne 2018. Each barrier stands to the right of
 * those who come, runs along the track, and closes their half of the road. That, and the design, is assumed.
 *
 * @returns {{moveBarriers: function(number): void, lightSignals: function(boolean, number): void}} moves the barriers,
 *   where 0 is open and 1 is closed, and lights the signals: is the road closed, and the time in seconds
 */
export function buildLevelCrossing() {
  const { at, heading } = RAVEIEN_CROSSING;
  layGuardRails(RAILWAY.distanceAt(...at));
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  const arms = [];
  const signals = [];
  // 1 is for those who drive towards Horten, and -1 for those who come from there
  for (const way of [1, -1]) {
    const place = (right) => pointBesideTrack(-way * BARRIER_FROM_TRACK, way * right);
    arms.push(buildBarrier(place(POST_FROM_MIDDLE), place(TIP_FROM_MIDDLE)));
    signals.push([
      at[0] + way * (sin * SIGNAL.right - cos * SIGNAL.back),
      at[1] - way * (cos * SIGNAL.right + sin * SIGNAL.back),
      heading - (way * Math.PI) / 2,
    ]);
  }
  return {
    moveBarriers: (closed) => {
      for (const move of arms) move(closed);
    },
    lightSignals: buildCrossingSignals(signals),
  };
}
