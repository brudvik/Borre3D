/**
 * @file The main line through the model as one track, from Dal in the south to the edge of the model towards Nykirke.
 */
import { MAIN_LINE, NORTH_LINE, RAILWAY } from './alignment.js';

/**
 * The line through the model: the main line, the part that it shares with the Horten line, and the way north.
 *
 * @returns {{at: function(number): number[], distanceAt: function(number, number): number, length: number}} east, north
 *   and height at a distance from the south, the distance to a place, and the length
 */
export function joinTracks() {
  const shared = RAILWAY.distanceAt(...MAIN_LINE.at(MAIN_LINE.length));
  const [first, second] = [MAIN_LINE.length, MAIN_LINE.length + shared];
  const length = second + NORTH_LINE.length;
  const at = (s) => {
    if (s < first) return MAIN_LINE.at(s);
    return s < second ? RAILWAY.at(second - s) : NORTH_LINE.at(length - s);
  };
  const distanceAt = (x, y) => {
    const places = [
      [MAIN_LINE, (s) => s],
      [RAILWAY, (s) => second - Math.min(s, shared)],
      [NORTH_LINE, (s) => length - s],
    ].map(([track, along]) => {
      const s = along(track.distanceAt(x, y));
      const [east, north] = at(s);
      return [s, Math.hypot(east - x, north - y)];
    });
    return places.reduce((best, place) => (place[1] < best[1] ? place : best));
  };
  return { at, distanceAt, length };
}
