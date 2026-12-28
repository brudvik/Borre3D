/**
 * @file The bar at the top: buttons, place menu, compass, clock and playing the day.
 */
export default async function ({ pilot, wait, check }) {
  const find = (selector) => document.querySelector(selector);
  const box = (selector) => find(selector).getBoundingClientRect();
  const all = [
    ...document.querySelectorAll(
      '#buttons button, #play-button, #time-slider, #weather-button, #sound-button',
    ),
  ];
  // the buttons for time and for sending in are only there on phones and on a server
  const controls = all.filter((control) => control.offsetWidth);
  const fits = (control) => {
    const { left, right, height } = control.getBoundingClientRect();
    return left >= 0 && right <= innerWidth && height >= 44;
  };
  check('all controls are visible and large enough', controls.every(fits), controls.length);
  const nameOf = (control) => control.getAttribute('aria-label') || control.querySelector('span').textContent;
  check('all controls have a name', controls.every(nameOf));

  check('the form is hidden without a server', !find('#contribute-button').offsetWidth);

  find('#places-button').click();
  await wait(100);
  const menu = box('#places');
  check(
    'the place menu is on top',
    !!document.elementFromPoint(menu.left + 30, menu.top + 70).closest('#places'),
  );
  find('#places-button').click();
  find('#about-button').click();
  await wait(50);
  check('the panel is below the bar', box('#about').top >= box('nav').bottom);
  find('#about-button').click();

  // a busy machine may need more than a moment to draw the compass again
  const showsHeading = async (degrees) => {
    pilot.standAt(22, -24, degrees);
    const end = performance.now() + 5000;
    while (!find('#heading').textContent.startsWith(`${degrees}°`) && performance.now() < end) await wait(50);
    return find('#heading').textContent.startsWith(`${degrees}°`);
  };
  const north = await showsHeading(0);
  check('the compass turns', north && (await showsHeading(90)), find('#heading').textContent);

  const slider = find('#time-slider');
  slider.value = 21;
  slider.dispatchEvent(new Event('input'));
  await wait(100);
  check('the slider sets the clock', find('#clock').textContent == '21.00', find('#clock').textContent);
  const icon = () => find('#play-button path').getAttribute('d');
  const playIcon = icon();
  find('#play-button').click();
  const start = pilot.timeOfDay();
  check('the button turns into pause', icon() != playIcon);
  await wait(1500);
  find('#play-button').click();
  const stopped = pilot.timeOfDay();
  await wait(400);
  check(
    'the day passes, and stops',
    stopped > start && pilot.timeOfDay() == stopped,
    (stopped - start).toFixed(2),
  );
}
