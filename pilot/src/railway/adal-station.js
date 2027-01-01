/**
 * @file What stands along the tracks at Adal station. The houses are in `data/adal/055.json`.
 *
 * The aerial photo of 1960 shows the narrow platform between the tracks, 15 metres long and right in front of the
 * station, and the masts of the overhead line by their shadows. In 1951 and in 1960 there was only gravel between the
 * station and the nearest track. The name board, the lamps and the buffer stop are assumed.
 */
import { ADAL_SIDING, MAIN_LINE } from './alignment.js';
import { addNameBoard } from './halts.js';
import { buildBufferStop } from './horten-yard.js';
import { buildLampPost } from './overhead-line.js';
import { buildNarrowPlatform } from './track.js';

/** One of the masts at the station, metres east and north. The others stand at even distances from it. */
export const ADAL_MAST = [-2957.3, -2187.6];

/** The ends of the platform along the main line, from the south to the north. */
const ADAL_PLATFORM = [
  [-2958.2, -2183],
  [-2961.1, -2168],
];

/** Where the name of the station stands, between the two houses. */
const BOARD_AT = [-2963.6, -2155];

/** Lamp posts in the yard: metres east and north, and the side of the lamp. */
const ADAL_LAMPS = [
  [-2956.9, -2162.5, 1],
  [-2952.7, -2187.5, 1],
];

/** Builds the platform, the name board, the lamps and the buffer stop. */
export function buildAdalStation() {
  buildNarrowPlatform(MAIN_LINE, ...ADAL_PLATFORM.map((end) => MAIN_LINE.distanceAt(...end)));
  addNameBoard('ADAL', MAIN_LINE.distanceAt(...BOARD_AT), -1, false, MAIN_LINE);
  for (const post of ADAL_LAMPS) buildLampPost(...post);
  buildBufferStop(ADAL_SIDING);
}
