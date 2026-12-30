/**
 * @file Where things are in the stadium in Lystlunden. The measures are from data/lystlunden-land.json, which has them
 * from the aerial photo of 18 May 1964.
 */
import { createBuilder } from '../core/builder.js';

/** The middle of the field, the direction, and the measures of the track and the banks. */
export const STADIUM = DATA['lystlunden-land'].stadium;

/** Direction of the field in radians. */
export const STADIUM_ANGLE = (STADIUM.heading * Math.PI) / 180;

/**
 * From metres along the field, towards the south-east, and across it, towards the north-east, to metres east and north.
 *
 * @param {number} along - metres from the middle
 * @param {number} across - metres from the middle
 */
export function stadiumPoint(along, across) {
  const [cos, sin] = [Math.cos(STADIUM_ANGLE), Math.sin(STADIUM_ANGLE)];
  return [STADIUM.middle[0] + along * cos - across * sin, STADIUM.middle[1] + along * sin + across * cos];
}

/**
 * Metres from the middle of the bend in the north-west to the rail.
 *
 * @param {number} degrees - 0 is straight out to the end of the field, and the north-east is positive
 */
export function bendRadius(degrees) {
  const share = Math.min(1, Math.max(0, -degrees / 60));
  return STADIUM.outer + STADIUM.wider * share * share * (3 - 2 * share);
}

/**
 * Starts a builder at the middle of the field: X is along it, towards the south-east, and Z towards the south-west.
 */
export function stadiumBuilder() {
  return createBuilder(...STADIUM.middle, STADIUM.level, STADIUM_ANGLE);
}
