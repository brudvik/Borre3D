/**
 * @file The search field at the top of the place menu.
 */
import { byId } from '../core/helpers.js';
import { isMobile } from '../core/stage.js';
import { HOUSES } from '../visitor/collision.js';
import { goToPlace } from '../visitor/places.js';
import { goToHouse } from './house-card.js';
import { createSearch } from './search-match.js';

/** How many hits are shown. */
const MOST_HITS = 30;

/** The field, and the list of hits below it. */
const [searchField, hitList] = [byId('search'), byId('hits')];

/** Finds houses and places. Made when it is first needed. */
let findEntries = null;

/**
 * Everything that can be found. The places in the menu come first, for they are what most people look for.
 */
function searchable() {
  const places = [...document.querySelectorAll('#places [data-place]')].map((button) => ({
    title: button.textContent.trim(),
    note: 'Sted i menyen',
    address: '',
    link: button.dataset.place,
    go: () => goToPlace(button.dataset.place),
  }));
  const houses = HOUSES.map((house) => ({
    title: house.title,
    note: [house.id, house.address].filter(Boolean).join(' · '),
    address: house.address,
    numbers: [house.id, house.formerId].filter(Boolean),
    link: house.id,
    go: () => goToHouse(house),
  }));
  return [...places, ...houses];
}

/**
 * Makes the button of one hit.
 *
 * @param {Object} hit - from searchable()
 * @param {function(): void} close - closes the menu
 * @returns {HTMLButtonElement}
 */
function hitButton({ title, note, link, go }, close) {
  const button = document.createElement('button');
  const small = document.createElement('small');
  small.textContent = note;
  button.append(title, small);
  button.onclick = () => {
    close();
    go();
    history.replaceState(null, '', `#${link}`);
  };
  return button;
}

/**
 * Shows what fits the text in the field, or the whole menu when the field is empty.
 *
 * @param {function(): void} close - closes the menu
 */
function showHits(close) {
  const text = searchField.value.trim();
  byId('places').classList.toggle('searching', !!text);
  findEntries ??= createSearch(searchable());
  const hits = findEntries(text);
  hitList.replaceChildren(...hits.slice(0, MOST_HITS).map((hit) => hitButton(hit, close)));
  const more = hits.length > MOST_HITS ? ` Her er de ${MOST_HITS} beste.` : '';
  const found = hits.length
    ? `${hits.length} treff.${more}`
    : 'Ingen treff. Prøv en del av navnet eller adressen.';
  byId('hit-count').textContent = text ? found : '';
}

/**
 * Makes the field ready for a new search. On a phone it is not selected, for then the keyboard would hide the menu.
 */
export function openSearch() {
  searchField.value = '';
  showHits(() => {});
  byId('places').scrollTop = 0;
  if (!isMobile) searchField.focus();
}

/**
 * Connects the field. Enter goes to the best hit, and the arrows up and down move through the hits.
 *
 * @param {function(): void} close - closes the menu
 */
export function initSearch(close) {
  searchField.oninput = () => showHits(close);
  byId('places').addEventListener('keydown', (event) => {
    if (event.key == 'Escape') {
      close();
      byId('places-button').focus();
    }
    if (event.key == 'Enter' && event.target == searchField) hitList.firstElementChild?.click();
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || !hitList.childElementCount) return;
    event.preventDefault();
    // the arrows would also turn the visitor
    event.stopPropagation();
    const stops = [searchField, ...hitList.children];
    stops[Math.max(0, Math.min(stops.length - 1, stops.indexOf(document.activeElement) + step))].focus();
  });
}
