/**
 * @file The places where roads cross the railways on the level.
 */

/** How high asphalt between the rails lies above the level of the track. The top of the rails is at 0.375 metres. */
export const ASPHALT_TOP = 0.355;

/** Roads across the line without barriers, metres east and north: farm tracks and streets. */
export const OPEN_CROSSINGS = [
  [-1097.5, 129],
  [578.4, 482.3],
  [761.0, 969.6],
  [1036.2, 1668.4],
  [1217.3, 1935.4],
  [1335.6, 2145.8],
  [1499.9, 2511.3],
  [1608.2, 2782.3],
];

/** Which of them is the one at Langgrunn. */
export const LANGGRUNN_CROSSING = 2;

/**
 * Roads across the main line in the Adal valley (aerial photo of 1960): Solerødveien crosses both tracks beside the
 * station, and Stiveien the one track farther south. `width` is that of the road in metres. What kept people off the
 * line there is not known, so there are only planks. Then come the way between the fields north of the station, which
 * crosses both tracks (photos of 1951 and 1960), and two others for the farmers and a path over the line north of
 * Skoppum (aerial photo of 18 May 1964). In Nykirke Nykirkeveien crosses the line far south, then Skreppedalsveien, and
 * the main road crosses all three tracks at the station.
 */
export const VALLEY_CROSSINGS = [
  { at: [-2942.6, -2269.5], width: 5.4 },
  { at: [-2947.6, -2269.2], width: 5.4 },
  { at: [-2952.9, -2823.9], width: 3.6 },
  { at: [-2995.7, -1984.5], width: 3.2 },
  { at: [-2999.9, -1984.9], width: 3.2 },
  { at: [-2965.6, -826], width: 3.2 },
  { at: [-2843.4, -506.7], width: 3.2 },
  { at: [-2656.5, 2511.1], width: 3.6 },
  { at: [-2762.7, 3086], width: 5.8 },
  { at: [-3318, 4151.6], width: 3.4 },
  { at: [-3868.1, 4957.9], width: 7.4 },
  { at: [-3863.9, 4960.7], width: 7.4 },
  { at: [-3860.5, 4962.8], width: 7.4 },
];

/**
 * The crossing on Raveien. The road is straight here, and crosses the track at a sharp angle (aerial photo of 1964).
 * `width` is the asphalt with its shoulders, in metres, and `heading` is the direction of the road.
 */
export const RAVEIEN_CROSSING = { at: [341.5, 223.1], width: 7.5, heading: 0.982 };

/**
 * Metres from the edge of the road at a crossing, negative on the road itself.
 *
 * @param {Object} crossing - from LEVEL_CROSSINGS
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function besideCrossingRoad({ at, width, heading }, x, y) {
  const [dx, dy] = [x - at[0], y - at[1]];
  const away = Math.hypot(dx, dy);
  // far along the road it is no longer straight, and there is no track there
  if (heading === undefined || away > 40) return away - width / 2;
  return Math.abs(dy * Math.cos(heading) - dx * Math.sin(heading)) - width / 2;
}

/**
 * How much of the track by the harbour in Horten is sunk in the street: 0 where it lies on ballast, and 1 where only
 * the top of the rails shows, from the end of the station and past Bilhuset (aerial photo of 1964).
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 */
export function sunkInStreet(x, y) {
  const share = x > 1795 ? Math.max(0, Math.min(1, (y - 3264) / 18)) : 0;
  return share * share * (3 - 2 * share);
}

/** Every level crossing, with the width of the road in metres. */
export const LEVEL_CROSSINGS = [
  RAVEIEN_CROSSING,
  ...OPEN_CROSSINGS.map((at) => ({ at, width: 5.2 })),
  ...VALLEY_CROSSINGS,
];
