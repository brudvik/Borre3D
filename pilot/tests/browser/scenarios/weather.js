/**
 * @file Tests the weather: the menu, the drifting clouds, rain, wet ground and fog.
 */

/**
 * Runs the scenario.
 *
 * @param {Object} context - `pilot`, `wait` and `check`
 */
export default async function ({ pilot, wait, check }) {
  const { weather, scene } = pilot;
  const find = (selector) => document.querySelector(selector);
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  context.canvas.width = 64;
  context.canvas.height = 36;
  /** Brightness of the points in a part of the picture, from one row to another. */
  const look = (from, to) =>
    new Promise((done) =>
      requestAnimationFrame(() => {
        context.drawImage(find('#view'), 0, 0, 64, 36);
        const { data } = context.getImageData(0, from, 64, to - from);
        done(
          Array.from({ length: data.length / 4 }, (_, i) => data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]),
        );
      }),
    );
  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

  pilot.setTimeOfDay(13, true);
  pilot.standAt(-245, -252, 0, 25);
  await wait(300);
  const before = await look(6, 18);
  await wait(4000);
  const after = await look(6, 18);
  const change = mean(before.map((value, i) => Math.abs(value - after[i])));
  check('the clouds drift', change > 4, change.toFixed(1));

  const means = {};
  for (const name of ['clear', 'overcast', 'rain']) {
    pilot.setWeather(name, true);
    pilot.standAt(22, -24, 292);
    await wait(300);
    means[name] = mean(await look(26, 36));
  }
  const values = Object.values(means).map((value) => value.toFixed(0));
  check('it is darker without sun', means.clear > means.overcast, values.join(', '));
  check('it rains', pilot.isRaining() && weather.wet == 1);
  find('#weather-button').click();
  check('the menu opens', !find('#weather').hidden);
  find('#weather [data-weather="fog"]').click();
  check('and closes after a choice', find('#weather').hidden);
  await wait(300);
  check('the weather changes softly', weather.mist > 0.02 && weather.mist < 0.9, weather.mist.toFixed(2));
  for (let i = 0; i < 80 && weather.mist < 1; i++) await wait(250);
  await wait(100);
  check('until the fog is thick', scene.fog.far < 120, scene.fog.far.toFixed(0));
  check('and the ground is still wet', weather.wet > 0.5, weather.wet.toFixed(2));

  const textures = pilot.info.memory.textures;
  for (const name of ['clear', 'rain', 'fog', 'scattered', 'overcast', 'clear']) {
    pilot.setWeather(name, true);
    await wait(60);
  }
  check('no new textures', pilot.info.memory.textures <= textures + 2, pilot.info.memory.textures);
}
