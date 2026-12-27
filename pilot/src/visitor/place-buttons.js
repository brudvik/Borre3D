/**
 * @file Marks the current place in the menu.
 */

/**
 * Marks the button of the current place.
 *
 * @param {string} name - name of the house
 */
export function markPlaceButton(name) {
  return document
    .querySelectorAll('nav [data-place]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.place == name));
}
