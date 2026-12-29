/**
 * @file The day the model shows, and which of the houses with files of their own stood then.
 *
 * The files say it with `from` and `to`, on the house or on one of its buildings. The rules are in docs/PERIOD.md.
 */

/** The day the model shows, from data/period.json: year, month and day. */
export const SHOWN_DAY = DATA.period?.shown;

/**
 * Did a house or a building stand on a day? Dates are texts, and a year alone counts as its first day.
 *
 * @param {Object} thing - with `from`, when it was built, and `to`, when it was gone, if they are known
 * @param {string} day - year, month and day
 */
export function stoodOn({ from = '', to }, day) {
  return from <= day && (!to || day < to);
}

/**
 * The houses that stood on a day, with those of their buildings that stood then.
 *
 * @param {Object[]} houses - from the files of the houses
 * @param {string} day - year, month and day
 */
export function housesOn(houses, day) {
  return houses
    .filter((house) => stoodOn(house, day))
    .map((house) => ({ ...house, buildings: house.buildings.filter((building) => stoodOn(building, day)) }))
    .filter(({ buildings }) => buildings.length);
}

/**
 * The numbers of the houses that had been taken away by a day. A house that was not built yet is not among them.
 *
 * @param {Object[]} houses - from the files of the houses
 * @param {string} day - year, month and day
 * @returns {string[]} numbers, such as BORRE-060
 */
export function numbersGoneBy(houses, day) {
  const isGone = ({ to }) => !!to && to <= day;
  return houses.filter((house) => isGone(house) || house.buildings.every(isGone)).map(({ id }) => id);
}

/** The houses with files of their own that stood on the day the model shows. */
export const STANDING_HOUSES = housesOn(DATA.town ?? [], SHOWN_DAY);

/**
 * Did a house stand on the day the model shows? Hand-drawn buildings ask before they are built.
 *
 * @param {string} number - such as BORRE-288
 */
export const isStanding = (number) => STANDING_HOUSES.some(({ id }) => id == number);

/** The numbers of those that were gone by then. */
export const GONE_NUMBERS = numbersGoneBy(DATA.town ?? [], SHOWN_DAY);
