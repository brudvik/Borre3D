/**
 * @file Every place in the menu puts the visitor somewhere they can stand.
 */
export default async function ({ pilot, wait, check }) {
  for (const button of document.querySelectorAll('nav [data-place]')) {
    button.click();
    await wait(200);
    const { x, y, flying } = pilot.state;
    check(button.dataset.place, flying || pilot.isFree(x, y), `${pilot.info.render.calls} draw calls`);
  }
}
