/**
 * @file The page fetches what it needs first, and the rest only when someone asks for it.
 */
export default async function ({ pilot, wait, check }) {
  const fetched = () => performance.getEntriesByType('resource').map(({ name }) => name.split('/').pop());
  const has = (pattern) => fetched().some((name) => pattern.test(name));
  check('the loading screen is gone', !document.getElementById('loading'));
  check('the page came from a server', location.protocol == 'http:');
  check(
    'the ground, the surfaces and the code are fetched',
    has(/^ground-near/) && has(/^bark/) && has(/^model/),
  );
  check('no recording is fetched before the sound starts', !has(/\.(mp3|wav)$/));
  check('the aerial photo waits until someone wants it', !has(/^photo-1960/));
  document.getElementById('photo-button').click();
  const photo = document.getElementById('photo');
  const isShown = () => has(/^photo-1960/) && photo.naturalWidth > 1000;
  for (let i = 0; i < 40 && !isShown(); i++) await wait(250);
  check('the aerial photo is shown', isShown(), photo.naturalWidth);
  document.getElementById('photo-button').click();
  check('the world is built', pilot.houses.length > 100, pilot.houses.length);
  const decoded = [];
  const context = new OfflineAudioContext(1, 1, 44100);
  for (const [name, address] of Object.entries(DATA.sounds)) {
    const answer = await fetch(address);
    const { duration } = await context.decodeAudioData(await answer.arrayBuffer());
    if (duration > 0.05) decoded.push(name);
  }
  const all = Object.keys(DATA.sounds).length;
  check('every recording can be fetched and played', decoded.length == all, `${decoded.length} of ${all}`);
}
