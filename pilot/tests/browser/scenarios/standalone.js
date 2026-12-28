/**
 * @file The model that is one file works without a server.
 */
export default async function ({ pilot, wait, check }) {
  check('the page is a file', location.protocol == 'file:');
  const outside = performance.getEntriesByType('resource').filter(({ name }) => !/^(data|blob):/.test(name));
  check('nothing is fetched from elsewhere', outside.length == 0, outside.map(({ name }) => name).join());
  check('the world is built', pilot.houses.length > 100, pilot.houses.length);
  document.getElementById('photo-button').click();
  await wait(1000);
  check('the aerial photo is shown', document.getElementById('photo').naturalWidth > 1000);
  document.getElementById('photo-button').click();
  const context = new OfflineAudioContext(1, 1, 44100);
  const answer = await fetch(DATA.sounds.bell);
  const { duration } = await context.decodeAudioData(await answer.arrayBuffer());
  check('the recordings can be played', duration > 1, duration.toFixed(1));
}
