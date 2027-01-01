/**
 * @file Every house in the register stands on the ground, can be reached by its number, and clicking it opens the
 * right card. The clicking is shared between several browsers.
 */
export default async function ({ pilot, check, share, shares }) {
  const astray = [];
  // the train on the main line waits beyond the edge of the map until it is due
  const standing = pilot.houses.filter(({ name }) => name != 'hovedlinjetoget');
  for (const house of standing)
    for (const [x, y, angle, length, width, base] of house.boxes) {
      const ground = [0, 1, 2, 3].map((k) => {
        const a = ((k & 1 ? 1 : -1) * length) / 2,
          b = ((k & 2 ? 1 : -1) * width) / 2;
        const height = pilot.groundHeight(
          x + Math.cos(angle) * a - Math.sin(angle) * b,
          y + Math.sin(angle) * a + Math.cos(angle) * b,
        );
        return Math.max(height, 0); // a house over the water stands on a quay
      });
      if (base < Math.min(...ground) - 3 || base > Math.max(...ground) + 3) astray.push(house.id);
    }
  check('houses stand on the ground', !astray.length, astray.join(', '));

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
  const mine = pilot.houses.filter((_, i) => i % shares == share);
  for (const house of mine) {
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
  check(`clicking ${mine.length} houses`, !wrong.length, wrong.join(', '));
}
