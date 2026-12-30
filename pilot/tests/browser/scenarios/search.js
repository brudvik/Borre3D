/**
 * @file The search in the place menu, and the map: both can take the visitor somewhere.
 */
export default async function ({ pilot, wait, check }) {
  const find = (selector) => document.querySelector(selector);
  const until = async (test) => {
    const end = performance.now() + 20000;
    while (!test() && performance.now() < end) await wait(100);
    return test();
  };
  const press = (key, target = document.activeElement) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const write = (text) => {
    if (find('#places').hidden) find('#places-button').click();
    find('#search').value = text;
    find('#search').dispatchEvent(new Event('input'));
    return [...document.querySelectorAll('#hits button')].map((hit) => hit.textContent);
  };

  const [vadlatun] = write('borre 7');
  check('a number finds its house', vadlatun?.includes('BORRE-007'), vadlatun);
  press('Enter', find('#search'));
  const card = find('#house-card');
  check('Enter goes to the best hit', card.dataset.house == 'BORRE-007' && !card.hidden);
  check(
    'the menu is closed, and the address tells of the house',
    find('#places').hidden && /BORRE-007$/.test(location.hash),
  );
  pilot.selectHouse(null);

  check('a place in the menu can be found', write('kirken')[0]?.startsWith('Kirken'));
  press('ArrowDown', find('#search'));
  check('the arrow goes to the first hit', document.activeElement == find('#hits button'));
  document.activeElement.click();
  check('and it goes there', location.hash == '#kirken');
  write('xyzzy');
  check('it says when there is nothing', find('#hit-count').textContent.startsWith('Ingen treff'));
  check(
    'the menu is back when the field is empty',
    !write('').length && !!find('[data-place="krysset"]').offsetWidth,
  );
  press('Escape', find('#search'));
  check('Escape closes the menu', find('#places').hidden);

  pilot.standAt(22, -24, 90);
  find('#map-button').click();
  check('the map is painted', await until(() => find('#map-wait').hidden && find('#map-view').width > 300));
  const map = find('#map-view');
  map.setPointerCapture = () => {};
  const { left, top, width, height } = map.getBoundingClientRect();
  const point = (type, dx, dy) =>
    map.dispatchEvent(
      new PointerEvent(type, {
        clientX: left + width / 2 + dx,
        clientY: top + height / 2 + dy,
        pointerId: 7,
      }),
    );
  const click = (dx, dy) => ['pointerdown', 'pointerup'].forEach((type) => point(type, dx, dy));
  const { state } = pilot;
  click(0, -50);
  // 50 dots of 2 metres straight north, or the nearest place where one can stand
  const missed = Math.hypot(state.x - 22, state.y - 76);
  check(
    'a click on the map takes one there',
    missed < 30 && pilot.isFree(state.x, state.y),
    missed.toFixed(1),
  );
  check(
    'one still walks, and the address tells where',
    !state.flying && /^#@/.test(location.hash),
    location.hash,
  );
  await wait(300);
  const before = [state.x, state.y];
  point('pointerdown', 0, 0);
  for (const step of [20, 40, 60]) point('pointermove', step, 0);
  point('pointerup', 60, 0);
  const stayed = Math.hypot(state.x - before[0], state.y - before[1]) < 1;
  check(
    'dragging moves the map and not the visitor',
    stayed && (await until(() => !find('#map-here').hidden)),
  );
  find('#map-here').click();
  check('the button brings the map back', await until(() => find('#map-here').hidden));

  pilot.toggleFlight();
  await wait(300);
  click(60, 0);
  check('one who flies stays in the air', state.flying);
  pilot.toggleFlight();
  dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM' }));
  check('the key M closes the map', find('#map').hidden);
}
