/**
 * @file How the cloth of a flag moves in the wind.
 */

/** Points along the flag and down it, counted from zero. */
export const FLAG_GRID = [22, 6];

/** Wind in metres per second where a flag hangs along its pole, and where it flies straight out. */
const [CALM, STRONG] = [1.5, 17];

/** Seconds before the cloth has followed a gust up, sunk in a lull, and turned with the wind. */
const FOLLOWS = { up: 0.9, down: 1.9, turn: 1.3 };

/** Seconds before the free end has followed the part that is tied to the pole. */
const FREE_END_LAG = 0.55;

/** The longest step in time, so that nothing jumps when the page has been asleep, in seconds. */
const CLOTH_STEP = 0.1;

/**
 * How much of the flag a steady wind lifts: 0 hangs down, and 1 flies straight out.
 *
 * @param {number} speed - of the wind in metres per second
 */
export function flagLift(speed) {
  const share = Math.max(0, Math.min(1, (speed - CALM) / (STRONG - CALM)));
  return 0.03 + 0.94 * share ** 1.15;
}

/**
 * The cloth of a flag that has hung in a steady wind for a while.
 *
 * @param {{speed: number, heading: number}} wind - from windAt
 * @param {number} way - how far its waves have come, different for each flag
 * @returns {Object} `tied` and `free` are the lift at the pole and at the free end, `heading` is the way it points
 */
export function restingCloth({ speed, heading }, way) {
  const lift = flagLift(speed);
  return { tied: lift, free: lift, heading, way };
}

/**
 * Lets the wind work on the cloth for a moment. Cloth is heavy: it is slower to sink than to rise, and the free end
 * comes after. A stronger wind drives the waves faster, so their way is added up.
 *
 * @param {Object} cloth - from restingCloth, which is changed
 * @param {{speed: number, heading: number}} wind - at the flag now
 * @param {number} dt - seconds
 */
export function moveCloth(cloth, wind, dt) {
  const step = Math.min(dt, CLOTH_STEP);
  const share = (seconds) => 1 - Math.exp(-step / seconds);
  const lift = flagLift(wind.speed);
  cloth.tied += (lift - cloth.tied) * share(lift > cloth.tied ? FOLLOWS.up : FOLLOWS.down);
  cloth.free += (cloth.tied - cloth.free) * share(FREE_END_LAG);
  // the shortest way around, and a flag that hangs does not turn
  const turn = Math.atan2(Math.sin(wind.heading - cloth.heading), Math.cos(wind.heading - cloth.heading));
  cloth.heading += turn * share(FOLLOWS.turn / (0.15 + cloth.tied));
  cloth.way += step * (0.9 + 4.2 * cloth.tied);
}

/**
 * Places every point of the cloth.
 *
 * @param {number} length - length of the flag in metres
 * @param {Object} cloth - from restingCloth and moveCloth
 * @param {function(number, number, number, number): void} place - gets the number of the point, and metres out from the
 *   pole, up from the top of the flag, and to the side
 */
export function shapeFlag(length, { tied, free, way }, place) {
  const [along, down] = FLAG_GRID;
  const height = (length * 16) / 22;
  const piece = length / along;
  for (let j = 0; j <= down; j++) {
    const w = j / down;
    let [out, drop, aside] = [0, 0, 0];
    for (let i = 0; i <= along; i++) {
      const q = i / along;
      const lift = tied + (free - tied) * q;
      if (i) {
        // how steeply the cloth falls from the pole; the free end hangs more than the part that is tied
        const slack = 1.55 * (1 - lift) ** 1.3;
        const pitch = slack * (0.55 + 0.6 * q) + 0.07 * q * Math.sin(q * 5 - way * 0.8);
        // the lower corner trails behind the upper one
        const roll = 0.5 * (1 - lift) * (w - 0.4) * Math.sin(way * 0.37 + q * 1.6);
        out += piece * Math.cos(pitch) * 0.98;
        drop += piece * Math.sin(pitch);
        aside += piece * Math.sin(roll) * Math.sin(pitch);
      }
      const depth = length * (0.03 + 0.05 * lift) * q ** 0.8;
      const wave = Math.sin(q * 6.6 - way + w * 0.8) + 0.3 * Math.sin(q * 11 - way * 1.55 - w * 1.4);
      place(i * (down + 1) + j, out, -w * height - drop, aside + depth * wave);
    }
  }
}
