/**
 * @file The window that tells how to use the model: opening and closing it, and that the keys stay inside it.
 */
export default async function ({ pilot, wait, check }) {
  const find = (id) => document.getElementById(id);
  const help = find('help');
  const press = (code, key, target = document.activeElement) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { code, key, bubbles: true, cancelable: true }));

  check('the window is closed at first', !help.open);
  find('help-button').click();
  await wait(100);
  check('the button opens it', help.open && find('help-button').getAttribute('aria-expanded') == 'true');
  const { left, right, top, bottom } = help.getBoundingClientRect();
  check('it is inside the page', left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight);
  const text = help.firstElementChild;
  check(
    'all of the text can be reached',
    text.clientHeight <= help.clientHeight && text.scrollWidth <= text.clientWidth,
  );
  check('the headings have the pictures of the buttons', !help.querySelector('[data-icon]'));
  check(
    'the window is on top',
    !!document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('#help'),
  );

  pilot.standAt(22, -24, 0);
  const flew = find('fly-button').getAttribute('aria-pressed');
  press('KeyF', 'f');
  press('KeyM', 'm');
  check(
    'the keys do nothing behind it',
    find('fly-button').getAttribute('aria-pressed') == flew && find('map').hidden,
  );

  find('help-start').click();
  await wait(100);
  check('the button at the end closes it', !help.open && document.activeElement == find('view'));
  check('the button tells that it is closed', find('help-button').getAttribute('aria-expanded') == 'false');
  press('KeyH', 'h');
  check('H opens it', help.open);
  help.click();
  await wait(100);
  check('a click beside it closes it', !help.open);
  press('KeyH', 'h', find('search'));
  check('H is only a letter in the search field', !help.open);
}
