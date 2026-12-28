/**
 * @file When the engine driver uses the whistle, after the safety rules of NSB (Trykk 401, § 310).
 *
 * Signal 83, "Tog kommer", is one long blast: before a level crossing, before a station where people may stand on the
 * platform, and when starting from a stop just before a crossing. Signal 80, "Gi akt", is one short blast. The rules do
 * not ask for it at every departure, so that is a choice made here.
 */
import { platform } from './timetable.js';

/** Metres before a level crossing where the whistle sounds. */
const BEFORE_CROSSING = 400;

/** Metres before the stop where the whistle sounds. */
const BEFORE_STATION = 250;

/**
 * The signal to give now, or null.
 *
 * @param {{phase: string, front: number}} before - the train before the last step
 * @param {Object} train - the train now, from createTimetable
 * @returns {?string} `long` or `short`
 */
export function whistleSignal(before, train) {
  const { phase, front, direction, crossings } = train;
  if (before.phase == 'stopped' && phase == 'leaving') {
    const near = crossings.some((crossing) => {
      const way = (crossing - front) * direction;
      return way > 0 && way < BEFORE_CROSSING;
    });
    return near ? 'long' : 'short';
  }
  const isMoving = (name) => name == 'arriving' || name == 'leaving';
  if (!isMoving(phase) || !isMoving(before.phase)) return null;
  /** Has the train just come this near to a place on the line? */
  const reached = (place, metres) => {
    const mark = place - metres * direction;
    return (mark - before.front) * direction > 0 && (mark - front) * direction <= 0;
  };
  const stop = platform(train);
  // a crossing behind the next stop gets its signal when the train leaves from there
  const isAhead = (crossing) => stop === null || (crossing - stop) * direction <= 0;
  if (crossings.some((crossing) => isAhead(crossing) && reached(crossing, BEFORE_CROSSING))) return 'long';
  return stop !== null && reached(stop, BEFORE_STATION) ? 'long' : null;
}
