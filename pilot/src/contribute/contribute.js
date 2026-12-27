/**
 * @file The form for sending in pictures and information. It appears only when a server takes them.
 */
import { byId, escapeHtml } from '../core/helpers.js';
import { view } from '../core/stage.js';
import { chosenFiles, initChosenFiles, setFiles, showProblem } from './chosen-files.js';
import { sendContribution } from './send.js';
import { loadUploadLimits } from './upload-limits.js';

/** The panel. */
const panel = byId('contribute');

/** The form in the panel. */
const form = byId('contribute-form');

/** The house the contribution is about, or null. */
let aboutHouse = null;

/** True once the server has said that it takes contributions. */
export let canContribute = false;

/**
 * Sets which house the contribution is about.
 *
 * @param {?Object} house - a house from the register, or null for something else
 */
function setHouse(house) {
  aboutHouse = house;
  byId('contribute-house').hidden = !house;
  byId('contribute-place').hidden = !!house;
  if (house)
    byId('contribute-house').firstElementChild.innerHTML =
      `Gjelder <b>${escapeHtml(house.title)}</b> (${house.id})`;
}

/**
 * Opens the form. What was written before is still there.
 *
 * @param {?Object} [house] - the house it is about; leave it out to keep the one that was chosen
 */
export function openContribute(house) {
  if (house !== undefined) setHouse(house);
  if (!panel.hidden) return;
  panel.hidden = false;
  byId('about').hidden = true;
  byId('about-button').setAttribute('aria-expanded', false);
  byId('contribute-button').setAttribute('aria-expanded', true);
  panel.scrollTop = 0;
}

/**
 * Closes the form, and gives the keyboard back to the model.
 */
function closeContribute() {
  panel.hidden = true;
  byId('contribute-button').setAttribute('aria-expanded', false);
  view.focus();
}

/**
 * Switches between the form and the thanks.
 *
 * @param {boolean} sent - true after sending
 */
function showThanks(sent) {
  form.hidden = sent;
  byId('contribute-thanks').hidden = !sent;
  panel.scrollTop = 0;
  if (sent) byId('contribute-thanks').focus();
}

/**
 * Sends the form, and empties it when it has arrived. Name and contact are kept for the next one.
 *
 * @param {Event} event - from the form
 */
async function submitForm(event) {
  event.preventDefault();
  const button = byId('contribute-send');
  if (button.disabled) return;
  if (!form.message.value.trim() && !chosenFiles.length) {
    showProblem('Skriv noe, eller legg ved en fil.');
    return;
  }
  if (!form.mayUse.checked) {
    showProblem('Kryss av for at du har lov til å dele dette, og at vi kan bruke det.');
    return;
  }
  showProblem(null);
  const data = new FormData(form);
  if (aboutHouse) {
    data.set('houseId', aboutHouse.id);
    data.delete('place');
  }
  for (const file of chosenFiles) data.append('files', file, file.name);
  button.disabled = true;
  button.textContent = 'Sender …';
  const problem = await sendContribution(data, (share) => {
    if (chosenFiles.length) button.textContent = `Sender … ${Math.round(share * 100)} %`;
  });
  button.disabled = false;
  button.textContent = 'Send inn';
  showProblem(problem);
  if (problem) return;
  for (const name of ['message', 'place', 'credit']) form[name].value = '';
  form.mayUse.checked = false;
  setFiles([]);
  showThanks(true);
}

/**
 * Asks the server, and shows the button if contributions are welcome.
 */
export async function initContribute() {
  if (!(await loadUploadLimits())) return;
  canContribute = true;
  const button = byId('contribute-button');
  button.hidden = false;
  button.onclick = () => (panel.hidden ? openContribute() : closeContribute());
  form.onsubmit = submitForm;
  panel.querySelectorAll('.close').forEach((close) => (close.onclick = closeContribute));
  byId('contribute-house').querySelector('button').onclick = () => setHouse(null);
  byId('contribute-more').onclick = () => showThanks(false);
  panel.addEventListener('keydown', (event) => {
    if (event.key != 'Escape') return;
    event.stopPropagation();
    closeContribute();
  });
  initChosenFiles(() => {
    showThanks(false);
    openContribute();
  });
}
