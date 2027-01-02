/**
 * @file The card about a house, with a permanent number others can refer to.
 */
import { canContribute, openContribute } from '../contribute/contribute.js';
import { QUAY } from '../core/harbour-ground.js';
import { TAU, byId, escapeHtml } from '../core/helpers.js';
import { view } from '../core/stage.js';
import { floorAt } from '../core/storeys.js';
import { state } from '../core/state.js';
import { groundHeight, insideDetailed } from '../core/terrain.js';
import { outlineHouse, pickHouse, selectionFrame } from './house-picking.js';
import { isFree } from '../visitor/collision.js';
import { setFlying } from '../visitor/flight.js';
import { markPlaceButton } from '../visitor/place-buttons.js';
import { bringBus, onBusMoved } from '../bus/moving-bus.js';
import { bringFerry } from '../ferry/ferry.js';
import { onFerryMoved } from '../ferry/ferry-record.js';
import { bringMainLineTrain, onMainLineMoved } from '../railway/main-line-train.js';
import { bringTrain, onTrainMoved } from '../railway/moving-train.js';
import { showPhoto } from '../visitor/view.js';

/** The house whose card is open. */
let selected = null;

/** What each kind of evidence is called on the card. */
const BASIS_TEXT = {
  drawn: 'Tegnet etter bilder og kart',
  photo: 'Målt i flyfoto',
  map: 'Etter kart, med antatte detaljer',
  lidar: 'Målt med laser',
  assumed: 'Formen er antatt',
};

/** The card. */
const houseCard = byId('house-card');

/**
 * How to send in what one knows: with the form, or by hand when the model has no server.
 *
 * @param {Object} record - house from the register
 * @returns {string} HTML
 */
function invitation(record) {
  if (canContribute) return '<p><button id="card-contribute">Send inn det du vet</button></p>';
  return `<p>
      Send bilder, tegninger eller opplysninger sammen med nummeret <b>${record.id}</b>
      til den du fikk modellen av. Nummeret endrer seg aldri.
    </p>`;
}

/**
 * The content of the card. All text from the register is escaped.
 *
 * @param {Object} record - house from the register
 * @returns {string} HTML
 */
function cardHtml(record) {
  const paragraph = (text) => `<p>${escapeHtml(text)}</p>`;
  const property = `<b>${escapeHtml(record.address)}</b> i dag, gnr./bnr. ${escapeHtml(record.property)}`;
  return `
    <button id="card-close" aria-label="Lukk">×</button>
    <h2>${escapeHtml(record.title)}</h2>
    <div class="id">
      <code>${record.id}</code>
      <button id="card-copy-id">Kopier ID</button>
      <button id="card-copy-link">Kopier lenke</button>
    </div>
    <p class="basis">${BASIS_TEXT[record.basis]}</p>
    ${record.address ? `<p>${property}</p>` : ''}
    ${record.colours ? paragraph(record.colours + ' i modellen.') : ''}
    ${record.facts.map(paragraph).join('')}
    <h3>Vet du noe om dette?</h3>
    <ul>${record.missing.map((text) => `<li>${escapeHtml(text)}</li>`).join('')}</ul>
    ${invitation(record)}
    <h3>Kilder</h3>
    <p>${record.sources.map((source) => escapeHtml(source)).join('<br>')}</p>`;
}

/**
 * Shows the card about a house, or hides it.
 *
 * @param {?Object} record - record from the data files
 */
export function selectHouse(record) {
  selected = record;
  selectionFrame.visible = !!record;
  houseCard.hidden = !record;
  if (!record) return;
  outlineHouse(record);
  byId('about').hidden = true;
  byId('about-button').setAttribute('aria-expanded', false);
  houseCard.innerHTML = cardHtml(record);
  houseCard.dataset.house = record.id;
  houseCard.scrollTop = 0;
  const copyText = async (b, t) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(t);
    } catch (e) {
      const a = document.createElement('textarea');
      a.value = t;
      document.body.append(a);
      a.select();
      ok = document.execCommand('copy');
      a.remove();
    }
    const f = b.textContent;
    b.textContent = ok ? 'Kopiert' : 'Merk og kopier selv';
    setTimeout(() => (b.textContent = f), 1600);
  };
  byId('card-close').onclick = () => {
    selectHouse(null);
    view.focus();
  };
  if (canContribute) byId('card-contribute').onclick = () => openContribute(record);
  byId('card-copy-id').onclick = (e) => copyText(e.target, record.id);
  byId('card-copy-link').onclick = (e) => copyText(e.target, location.href.split('#')[0] + '#' + record.id);
}

/**
 * Height of what one stands on outdoors: the ground, or a quay where there is water below.
 *
 * @param {number} x - metres east of the origin
 * @param {number} y - metres north of the origin
 * @param {number} from - height of the house, which stands on the same quay, or of a boat that lies lower
 */
function quayHeight(x, y, from) {
  const ground = groundHeight(x, y);
  return ground < 0.6 ? Math.max(ground, floorAt(x, y, Math.max(from, QUAY)) ?? ground) : ground;
}

/**
 * True for something long and narrow, like a dock or a jetty.
 *
 * @param {number[]} box - as in `boxes` of a record
 */
const isLong = ([, , , length, width]) =>
  Math.max(length, width) >= 60 && Math.max(length, width) >= 3 * Math.min(length, width);

/**
 * How far it is from the middle of a house to its outside. Something long is measured the way one looks at it, and
 * everything else as if it were round.
 *
 * @param {number[]} box - as in `boxes` of a record
 * @param {number} direction - from the middle to the visitor, in radians
 * @returns {number} metres
 */
function outsideOf(box, direction) {
  const [, , angle, length, width] = box;
  if (!isLong(box)) return Math.max(length, width) / 2;
  const turn = direction - angle;
  return Math.min(length / 2 / Math.abs(Math.cos(turn)), width / 2 / Math.abs(Math.sin(turn)));
}

/**
 * Finds the best place to stand and look at a house.
 *
 * @param {number[]} box - as in `boxes` of a record
 * @param {boolean} isClose - true to go up to the side of something long, and not only outside both its ends
 * @returns {?number[]} how poor the view is, and the place in metres east and north
 */
function findViewpoint(box, isClose) {
  const [x0, y0, , , , base, height] = box;
  let b = null;
  for (const m of [9, 14, 20, 28])
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU,
        outside = isClose ? outsideOf(box, a) : Math.max(box[3], box[4]) / 2,
        R = outside + m,
        p = x0 + Math.cos(a) * R,
        q = y0 + Math.sin(a) * R;
      if (!insideDetailed(p, q, 6) || quayHeight(p, q, base) < 0.6 || !isFree(p, q)) continue;
      // not on the floor of a dock, which lies deep below the quay
      if ((floorAt(p, q, quayHeight(p, q, base)) ?? Infinity) < quayHeight(p, q, base) - 3) continue;
      // the best a place can get here, and how much may be in the way before a place found earlier is better
      const least = m * 0.35 + Math.abs(R - Math.max(12, height * 2.1)) * 0.3;
      const most = b ? (b[0] - least) / 10 : Infinity;
      let sp = 0;
      for (let k = 0; k < 8; k++)
        if (!isFree(p + Math.cos(k * 0.785) * 2.2, q + Math.sin(k * 0.785) * 2.2)) sp += 2;
      if (sp >= most) continue;
      const eye = quayHeight(p, q, base) + 1.7;
      // what the visitor looks at: the middle of the house, or the foot of it from far below
      const aim = Math.min(base + height * 0.5, Math.max(base + 1, eye + 0.31 * R));
      const vx = -(y0 - q) / R,
        vy = (x0 - p) / R;
      for (let u = 0.02; u < 0.96 && sp < most; u += 0.5 / R) {
        const X = p + (x0 - p) * u,
          Y = q + (y0 - q) * u;
        if (Math.hypot(X - x0, Y - y0) < outside + 1) break;
        if (quayHeight(X, Y, base) > eye + (aim - eye) * u - 0.2) sp += 1; // a bank hides the house
        for (const e of [-1.1, -0.4, 0.4, 1.1]) if (!isFree(X + vx * e, Y + vy * e)) sp += 0.5;
      }
      const v = sp * 10 + least;
      if (!b || v < b[0]) b = [v, p, q];
    }
  return b;
}

/**
 * Places the visitor in front of a house, where the view is clear, and shows its card.
 *
 * @param {?Object} record - record from the data files
 */
export function goToHouse(record) {
  if (record.name == 'toget') bringTrain();
  if (record.name == 'hovedlinjetoget') bringMainLineTrain();
  if (record.name == 'bussen') bringBus();
  if (record.name == 'ferga') bringFerry();
  const [x0, y0, , , , base, height] = record.boxes[0];
  const b = findViewpoint(record.boxes[0], true) ?? findViewpoint(record.boxes[0], false);
  if (b) {
    if (state.photoMode) showPhoto(false);
    state.orbiting = false;
    state.hover = 0;
    setFlying(false, true);
    state.x = b[1];
    state.y = b[2];
    state.yaw = Math.atan2(-(x0 - state.x), y0 - state.y);
    const eye = quayHeight(state.x, state.y, base) + 1.7;
    const away = Math.hypot(x0 - state.x, y0 - state.y);
    // not far up at a tall house, but always so far that the foot of a house on a slope is seen
    const highest = Math.max(0.3, Math.atan2(base + 1 - eye, away));
    // and a small thing at the foot of a slope is looked down on
    const lowest = height < 4 ? -0.6 : -0.32;
    const middle = base + height * 0.5;
    // the middle of a ship in a dock lies below the quay, so look at what rises over it
    const aim = isLong(record.boxes[0]) ? Math.max(middle, Math.min(base + height - 1, eye - 0.5)) : middle;
    state.pitch = Math.max(lowest, Math.min(highest, Math.atan2(aim - eye, away)));
    markPlaceButton();
  }
  selectHouse(record);
}

/**
 * Connects clicking and pointing at houses.
 */
export function initHousePicking() {
  for (const listen of [onTrainMoved, onMainLineMoved, onBusMoved, onFerryMoved])
    listen((record) => selected == record && outlineHouse(record));
  view.addEventListener('pointerup', (e) => {
    if (!state.pressed || state.photoMode) return;
    const [a, b, t] = state.pressed;
    state.pressed = null;
    if (Math.hypot(e.clientX - a, e.clientY - b) > 7 || performance.now() - t > 600) return;
    const h = pickHouse(e.clientX, e.clientY);
    selectHouse(h);
    if (h) history.replaceState(null, '', '#' + h.id);
  });
  {
    const label = byId('house-label');
    let lastHover = 0;
    view.addEventListener('pointermove', (e) => {
      if (e.pointerType != 'mouse' || performance.now() - lastHover < 70) return;
      lastHover = performance.now();
      const h = e.buttons || state.photoMode ? null : pickHouse(e.clientX, e.clientY);
      view.style.cursor = h ? 'pointer' : '';
      label.hidden = !h;
      if (h) {
        label.textContent = h.title + ' · ' + h.id;
        label.style.left = Math.min(innerWidth - 250, e.clientX + 16) + 'px';
        label.style.top = e.clientY + 18 + 'px';
      }
    });
    view.addEventListener('pointerleave', () => (label.hidden = true));
  }
  addEventListener('keydown', (e) => {
    if (e.key == 'Escape' && selected) selectHouse(null);
  });
}
