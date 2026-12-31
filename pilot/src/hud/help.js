/**
 * @file The window that tells how to use the model. The browser keeps the keyboard inside it while it is open.
 */
import { canContribute } from '../contribute/contribute.js';
import { byId } from '../core/helpers.js';
import { view } from '../core/stage.js';
import { keys, stick } from '../visitor/movement.js';

/** The window. */
const helpWindow = byId('help');

/** Opens the window, and lets the visitor stand still while reading. */
function openHelp() {
  if (helpWindow.open) return;
  for (const key in keys) keys[key] = 0;
  stick.x = stick.y = 0;
  byId('help-contribute').hidden = !canContribute;
  helpWindow.showModal();
  helpWindow.firstElementChild.scrollTop = 0;
  byId('help-button').setAttribute('aria-expanded', true);
}

/** Gives the headings the same pictures as the buttons they tell of. */
function copyIcons() {
  for (const spot of helpWindow.querySelectorAll('[data-icon]'))
    spot.replaceWith(byId(spot.dataset.icon).querySelector('svg').cloneNode(true));
}

/**
 * Connects the button, the keys H and ?, and the ways to close the window.
 */
export function initHelp() {
  copyIcons();
  byId('help-button').onclick = openHelp;
  for (const id of ['help-close', 'help-start']) byId(id).onclick = () => helpWindow.close();
  helpWindow.addEventListener('close', () => {
    byId('help-button').setAttribute('aria-expanded', false);
    view.focus();
  });
  // only what is outside the window hits the element itself, for the text fills it
  helpWindow.addEventListener('click', (event) => event.target == helpWindow && helpWindow.close());
  // keys that are pressed here must not move the visitor, or close anything else
  helpWindow.addEventListener('keydown', (event) => event.stopPropagation());
  addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.target.matches?.('input, textarea, select')) return;
    if (event.code != 'KeyH' && event.key != '?') return;
    event.preventDefault();
    openHelp();
  });
}
