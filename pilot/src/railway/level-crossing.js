/**
 * @file The level crossing on Raveien: guard rails in the asphalt, road signals, barriers and fences. Planks for other
 * roads.
 *
 * The asphalt itself is the ground: `ground/track-bed.js` lets the road run up to the rails and over them.
 */
import { paint } from '../core/materials.js';
import { addBox } from '../core/meshes.js';
import { RAILWAY } from './alignment.js';
import { buildBarrier } from './barrier.js';
import { buildCrossingSignals } from './crossing-signals.js';
import { fenceCrossing } from './crossing-fences.js';
import { ASPHALT_TOP, RAVEIEN_CROSSING, besideCrossingRoad } from './crossings.js';
import { sweepAlongTrack } from './sweep.js';

/**
 * Where things stand for those who come: metres to the right of the middle of the road, and back from the middle of the
 * crossing. Two arms meet across the road on each side of the track. They are measured in the printed photo of the
 * 1960s from the side towards Horten. The other side is the same, as far as the train leaves it in sight.
 */
const BESIDE_ROAD = {
  rightArm: [4.2, 12.2],
  leftArm: [-4, 13.6],
  cross: [3.65, 12.75],
  repeater: [-4.75, 13.8],
};

/** One more signal beside the barrier, for those who come from the road through the park, and the way it faces. */
const PARK_SIGNAL = { at: [4.9, 12.4], turn: 0.93 };

/** Metres between the tips of two closed arms. */
const TIP_GAP = 0.06;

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
 * A point on the map from a place beside the road.
 *
 * @param {number} way - 1 for those who drive towards Horten, and -1 for those who come from there
 * @param {number[]} stand - metres to their right, and back from the middle of the crossing
 */
function standOnMap(way, [right, back]) {
  const { at, heading } = RAVEIEN_CROSSING;
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)];
  return [at[0] + way * (sin * right - cos * back), at[1] - way * (cos * right + sin * back)];
}

/**
 * The level crossing on Raveien. The barriers became automatic on 2 September 1960, together with the road signals
 * (Gjengangeren, 1 September 1960). Cathrine Holt recalls them in Borreminne 2018.
 *
 * @returns {{moveBarriers: function(number): void, lightSignals: function(boolean, number): void}} moves the barriers,
 *   where 0 is open and 1 is closed, and lights the signals: is the road closed, and the time in seconds
 */
export function buildLevelCrossing() {
  const { at, heading } = RAVEIEN_CROSSING;
  layGuardRails(RAILWAY.distanceAt(...at));
  const arms = [];
  const signals = [];
  for (const way of [1, -1]) {
    const [right, left] = [BESIDE_ROAD.rightArm, BESIDE_ROAD.leftArm].map((stand) => standOnMap(way, stand));
    const long = Math.hypot(right[0] - left[0], right[1] - left[1]);
    const tip = (from, to) => from.map((value, k) => value + (to[k] - value) * (0.5 - TIP_GAP / 2 / long));
    arms.push(buildBarrier(right, tip(right, left), 1), buildBarrier(left, tip(left, right), 0));
    const angle = heading - (way * Math.PI) / 2;
    for (const stand of ['cross', 'repeater']) {
      const [x, y] = standOnMap(way, BESIDE_ROAD[stand]);
      signals.push({ x, y, angle, hasCross: stand == 'cross' });
    }
  }
  const [x, y] = standOnMap(1, PARK_SIGNAL.at);
  signals.push({ x, y, angle: heading + PARK_SIGNAL.turn, hasCross: false });
  fenceCrossing();
  return {
    moveBarriers: (closed) => {
      for (const move of arms) move(closed);
    },
    lightSignals: buildCrossingSignals(signals),
  };
}
