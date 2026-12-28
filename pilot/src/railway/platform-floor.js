/**
 * @file What the visitor stands on at the stations.
 */
import { addFloor } from '../core/storeys.js';
import { groundHeight } from '../core/terrain.js';

/**
 * Lets the visitor stand on a platform.
 *
 * @param {number[][]} section - the cross section, metres from the middle of the track and height
 * @param {number} side - 1 to the left of the track, and -1 to the right
 * @param {Object} track - from createTrack
 * @param {number} a - start along the track in metres
 * @param {number} b - end along the track in metres
 */
export function layPlatformFloor(section, side, track, a, b) {
  for (let s = a + 1; s < b; s += 2) {
    const [x, y, z, angle] = track.at(s);
    section.slice(1).forEach(([far, end], i) => {
      const [near, start] = section[i];
      const middle = (side * (near + far)) / 2;
      const at = [x - Math.sin(angle) * middle, y + Math.cos(angle) * middle];
      const ground = groundHeight(...at);
      const heights = [Math.max(ground, z + start), Math.max(ground, z + end)];
      addFloor({
        at,
        angle,
        half: [1.05, (far - near) / 2 + 0.01],
        heights: side > 0 ? heights.reverse() : heights,
        along: 'z',
      });
    });
  }
}
