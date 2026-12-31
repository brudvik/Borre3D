/**
 * @file The buttons in the top bar, the place menu and the time slider.
 */
import { byId } from '../core/helpers.js';
import { isMobile, view } from '../core/stage.js';
import { state } from '../core/state.js';
import { initHelp } from './help.js';
import { initMap, showMap } from './map/map-panel.js';
import { initSearch, openSearch } from './search.js';
import { setTimeOfDay, timeOfDay } from './time-of-day.js';
import { toggleFlight } from '../visitor/flight.js';
import { keys } from '../visitor/movement.js';
import { markPlaceButton } from '../visitor/place-buttons.js';
import { goToPlace } from '../visitor/places.js';
import { resizeView, showPhoto } from '../visitor/view.js';

/**
 * Opens or closes the place menu.
 *
 * @param {boolean} open - true to open
 */
function showPlaceMenu(open) {
  byId('places').hidden = !open;
  byId('places-button').setAttribute('aria-expanded', open);
  if (open) openSearch();
}

/**
 * Shows a play or pause icon.
 */
function updatePlayButton() {
  const b = byId('play-button');
  b.querySelector('span').textContent = state.timeRunning ? 'Stopp tida' : 'La døgnet gå';
  b.querySelector('path').setAttribute(
    'd',
    state.timeRunning ? 'M7 5.5h3.2v13H7zM13.8 5.5H17v13h-3.2z' : 'M8 5.2v13.6L18.8 12z',
  );
}

/**
 * Tells the style sheet how high the top bar is.
 */
function publishHudHeight() {
  return document.documentElement.style.setProperty(
    '--hud',
    document.querySelector('nav').offsetHeight + 'px',
  );
}

/**
 * Connects the buttons and the time slider.
 */
export function initToolbar() {
  byId('places-button').onclick = () => showPlaceMenu(byId('places').hidden);
  view.addEventListener('pointerdown', () => showPlaceMenu(false));
  initSearch(() => showPlaceMenu(false));
  initMap();
  initHelp();
  byId('places-map').onclick = () => {
    showPlaceMenu(false);
    showMap(true);
  };
  document.querySelectorAll('nav [data-place]').forEach(
    (b) =>
      (b.onclick = () => {
        showPlaceMenu(false);
        goToPlace(b.dataset.place);
        history.replaceState(null, '', '#' + b.dataset.place);
      }),
  );
  byId('fly-button').onclick = toggleFlight;
  for (const [i, k] of [
    ['climb', 'r'],
    ['descend', 'c'],
  ]) {
    const b = byId(i);
    b.addEventListener('pointerdown', (e) => {
      keys[k] = 1;
      b.setPointerCapture(e.pointerId);
    });
    for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => (keys[k] = 0));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  byId('photo-button').onclick = () => {
    state.orbiting = false;
    markPlaceButton();
    showPhoto(!state.photoMode);
  };
  byId('photo-opacity').oninput = () => (byId('photo').style.opacity = byId('photo-opacity').value / 100);
  byId('about-button').onclick = () => {
    const o = byId('about');
    o.hidden = !o.hidden;
    byId('about-button').setAttribute('aria-expanded', !o.hidden);
  };
  byId('time-button').onclick = () => {
    const open = document.querySelector('nav').classList.toggle('time-open');
    byId('time-button').setAttribute('aria-expanded', open);
  };
  addEventListener('resize', resizeView);
  byId('time-slider').oninput = () => {
    state.timeRunning = false;
    updatePlayButton();
    setTimeOfDay(+byId('time-slider').value);
  };
  byId('time-slider').onchange = () => setTimeOfDay(timeOfDay, true);
  byId('time-slider').addEventListener('pointerup', () => view.focus());
}

/**
 * Connects the button that lets the day pass.
 */
export function initPlayButton() {
  byId('play-button').onclick = () => {
    state.timeRunning = !state.timeRunning;
    updatePlayButton();
    view.focus();
  };
}

/**
 * Follows the height of the top bar, and shows the hint for touch.
 */
export function initHud() {
  new ResizeObserver(publishHudHeight).observe(document.querySelector('nav'));
  publishHudHeight();
  if (isMobile)
    byId('hint').textContent =
      'Dra for å se deg rundt. Gå med styrespaken. Trykk på et hus for å se hva vi vet. ? gir hjelp.';
}
