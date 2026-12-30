/**
 * @file The panel with the map: opening and closing it, dragging it, and clicking to go somewhere.
 */
import { byId } from '../../core/helpers.js';
import { view } from '../../core/stage.js';
import { goToGround } from '../../visitor/flight.js';
import { markPlaceButton } from '../../visitor/place-buttons.js';
import { dragMap, followVisitor, placeOnMap, zoomMap } from './map-view.js';

/** How many dots the pointer may move before a click becomes a drag. */
const STEADY = 6;

/**
 * Opens or closes the map.
 *
 * @param {boolean} open - true to open
 */
export function showMap(open) {
  byId('map').hidden = !open;
  byId('map-button').setAttribute('aria-expanded', open);
  if (open) followVisitor();
}

/**
 * Where a pointer is on the map, in dots from the left and upper edge.
 *
 * @param {MouseEvent} event - of the pointer or the wheel
 */
function pointOnMap(event) {
  const { left, top } = byId('map-view').getBoundingClientRect();
  return [event.clientX - left, event.clientY - top];
}

/**
 * Takes the visitor to a point on the map, and makes an address that can be shared.
 *
 * @param {number[]} point - dots from the left and upper edge
 */
function goToPoint(point) {
  const [x, y] = placeOnMap(...point);
  const [east, north, direction] = goToGround(x, y);
  markPlaceButton();
  followVisitor();
  history.replaceState(null, '', `#@${east.toFixed(1)},${north.toFixed(1)},${Math.round(direction)}`);
}

/** Connects the pointer: a click moves the visitor, and a drag moves the map. */
function connectPointer() {
  const canvas = byId('map-view');
  let grip = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (grip) return;
    grip = { id: event.pointerId, at: pointOnMap(event), isDrag: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (grip?.id != event.pointerId) return;
    const point = pointOnMap(event);
    const [dx, dy] = [point[0] - grip.at[0], point[1] - grip.at[1]];
    grip.isDrag ||= Math.hypot(dx, dy) > STEADY;
    if (!grip.isDrag) return;
    dragMap(dx, dy);
    grip.at = point;
  });
  canvas.addEventListener('pointerup', (event) => {
    if (grip?.id != event.pointerId) return;
    if (!grip.isDrag && !event.button) goToPoint(grip.at);
    grip = null;
  });
  canvas.addEventListener('pointercancel', () => (grip = null));
  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      if (event.deltaY) zoomMap(Math.sign(event.deltaY), pointOnMap(event));
    },
    { passive: false },
  );
}

/**
 * Connects the map, its buttons and the key M.
 */
export function initMap() {
  byId('map-button').onclick = () => showMap(byId('map').hidden);
  byId('map-close').onclick = () => {
    showMap(false);
    view.focus();
  };
  byId('map-nearer').onclick = () => zoomMap(-1);
  byId('map-farther').onclick = () => zoomMap(1);
  byId('map-here').onclick = followVisitor;
  connectPointer();
  addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.repeat || event.target.matches?.('input, textarea, select'))
      return;
    if (event.code == 'KeyM') showMap(byId('map').hidden);
    if (event.key == 'Escape') showMap(false);
  });
}
