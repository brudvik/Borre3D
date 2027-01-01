/**
 * @file The fountain in the pond in Lystlunden: drops that rise in a jet and are carried to one side as they fall.
 *
 * The height and the shape are from a colour photo of 1958 by Normann. The place is the white dot in the aerial photo
 * of 18 May 1964.
 */
import { FALLING, startFallingWater } from '../outdoors/falling-water.js';

/** Metres east and north, and height of the water. */
const JET = { at: [1831.5, 3927.5], level: 3.12, high: 5.4 };

/** Drops in the air. */
const JET_DROPS = 2800;

/** The wind takes the drops when they slow down: metres that they gain in speed each second, east, up and south. */
const JET_PULL = [0.44, -FALLING, -0.13];

/**
 * Turns the fountain on.
 *
 * @param {Function} random - from createRandom
 */
export function startPondFountain(random) {
  const water = startFallingWater([...JET.at, 0, JET.level], random);
  for (let i = 0; i < JET_DROPS; i++) {
    const rise = Math.sqrt(2 * FALLING * JET.high) * (0.78 + 0.22 * random() ** 0.6);
    const turn = random() * Math.PI * 2;
    const spread = 0.42 * random();
    const speed = [Math.cos(turn) * spread, rise, Math.sin(turn) * spread];
    const life = (2 * rise) / FALLING;
    water.addDrop({ from: [0, 0, 0], speed, pull: JET_PULL, life, wide: 0.02, stray: 0.25 });
    if (i % 16) continue;
    const landed = [0, 2].map((k) => speed[k] * life + (JET_PULL[k] * life * life) / 2);
    water.splash([landed[0], 0, landed[1]], 4, 0.18, 0.2);
  }
  water.finish(8);
}
