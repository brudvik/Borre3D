/**
 * @file Every house in the register can be reached by its number, and clicking it opens the right card.
 */
export default async function ({ pilot, check }) {
  const view = document.querySelector('#view');
  view.setPointerCapture = () => {};
  const frame = () => new Promise((done) => requestAnimationFrame(done));
  const shownId = () => document.querySelector('#house-card code')?.textContent;
  const click = () => {
    for (const type of ['pointerdown', 'pointerup'])
      view.dispatchEvent(
        new PointerEvent(type, {
          clientX: innerWidth / 2,
          clientY: innerHeight / 2,
          pointerId: 1,
          pointerType: 'mouse',
          bubbles: true,
        }),
      );
  };
  const wrong = [];
  for (const house of pilot.houses) {
    pilot.goToHouse(house);
    const fromLink = shownId();
    pilot.selectHouse(null);
    await frame();
    await frame();
    click();
    const card = document.querySelector('#house-card');
    const fromClick = card.hidden ? 'nothing' : shownId();
    if (fromLink != house.id || fromClick != house.id) wrong.push(`${house.id} gave ${fromClick}`);
  }
  check(`clicking ${pilot.houses.length} houses`, !wrong.length, wrong.join(', '));
}
