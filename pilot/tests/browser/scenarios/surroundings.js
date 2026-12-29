/**
 * @file Tests what is heard around the visitor: the birds, the wind, the sea, the gulls and the ropes of the boats.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  /** Waits until something is true, or the time is up. */
  const until = async (test, seconds) => {
    for (const end = performance.now() + seconds * 1000; performance.now() < end; await wait(30))
      if (test()) return true;
    return false;
  };

  const { ambience } = pilot;
  pilot.standAt(-20, -62, 220);
  pilot.setTimeOfDay(12);
  check('the birds sing by day', await until(() => ambience.birds > 0.1, 3), ambience.birds.toFixed(2));
  pilot.setTimeOfDay(0);
  check('and sleep at night', await until(() => ambience.birds == 0, 3), ambience.birds.toFixed(2));
  check('the wind blows', ambience.wind > 0.02, ambience.wind.toFixed(2));
  check('the sea is not heard inland', ambience.waves + ambience.lapping < 0.01, ambience.waves.toFixed(3));

  const { harbourSounds } = pilot;
  pilot.standAt(436, -3601, 60);
  pilot.setTimeOfDay(12);
  check(
    'water laps in the harbour',
    await until(() => ambience.lapping > 0.1, 3),
    ambience.lapping.toFixed(2),
  );
  check('gulls cry there', await until(() => harbourSounds.cries > 0, 20), harbourSounds.cries);
  check('and the ropes creak', await until(() => harbourSounds.creaks > 0, 16), harbourSounds.creaks);
}
