/**
 * @file The files a visitor has chosen: by button, or by dragging them onto the page.
 */
import { byId, escapeHtml } from '../core/helpers.js';
import { sizeText, uploadLimits, whyRefused } from './upload-limits.js';

/** The files, in the order they were added. */
export let chosenFiles = [];

/** Types that can be shown as a small picture. */
const PREVIEW = /^image\/(jpeg|png|webp)$/;

/**
 * Shows a message above the send button, or removes it.
 *
 * @param {?string} text - the message
 */
export function showProblem(text) {
  const box = byId('contribute-error');
  box.textContent = text ?? '';
  box.hidden = !text;
  if (text) box.scrollIntoView({ block: 'nearest' });
}

/**
 * Draws the list of files.
 */
function drawList() {
  const list = byId('file-list');
  list.querySelectorAll('img').forEach((image) => URL.revokeObjectURL(image.src));
  list.replaceChildren(
    ...chosenFiles.map((file, index) => {
      const row = document.createElement('li');
      const type = file.name.split('.').pop().slice(0, 4).toUpperCase();
      const picture = PREVIEW.test(file.type)
        ? `<img src="${URL.createObjectURL(file)}" alt="" />`
        : `<i aria-hidden="true">${escapeHtml(type)}</i>`;
      const name = escapeHtml(file.name);
      row.innerHTML =
        `${picture}<span>${name} <small>${sizeText(file.size)}</small></span>` +
        `<button type="button" aria-label="Fjern ${name}">×</button>`;
      row.querySelector('button').onclick = () => setFiles(chosenFiles.filter((_, i) => i != index));
      return row;
    }),
  );
  list.hidden = byId('contribute-credit').hidden = !chosenFiles.length;
}

/**
 * Replaces the files.
 *
 * @param {File[]} files - the new files
 */
export function setFiles(files) {
  chosenFiles = files;
  drawList();
}

/**
 * Adds files, or explains why they cannot be sent. The same file is only added once.
 *
 * @param {Iterable<File>} files - new files
 */
export function addFiles(files) {
  const same = (a, b) => a.name == b.name && a.size == b.size && a.lastModified == b.lastModified;
  const added = [...files].filter((file) => !chosenFiles.some((chosen) => same(chosen, file)));
  if (!added.length) return;
  const all = [...chosenFiles, ...added];
  const problem = whyRefused(all, uploadLimits);
  showProblem(problem);
  if (!problem) setFiles(all);
}

/**
 * Connects the file field, and lets files be dropped anywhere on the page.
 *
 * @param {function(): void} openForm - opens the form when files are dragged in over the model
 */
export function initChosenFiles(openForm) {
  const field = byId('file-field');
  const zone = byId('drop-zone');
  const touch = matchMedia('(pointer:coarse)').matches;
  field.accept = uploadLimits.extensions.join();
  byId('drop-text').textContent =
    (touch ? 'Trykk for å velge.' : 'Dra dem hit, eller trykk for å velge.') +
    ` Høyst ${uploadLimits.maxFiles} filer, ${sizeText(uploadLimits.maxFileBytes)} hver.`;
  field.onchange = () => {
    addFiles(field.files);
    field.value = '';
  };
  const hasFiles = (event) => event.dataTransfer?.types.includes('Files');
  addEventListener('dragover', (event) => {
    if (!hasFiles(event)) return;
    // without this, the browser would leave the model and open the file
    event.preventDefault();
    openForm();
    zone.classList.add('over');
  });
  addEventListener('dragleave', (event) => {
    if (!event.relatedTarget) zone.classList.remove('over');
  });
  addEventListener('drop', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    zone.classList.remove('over');
    addFiles(event.dataTransfer.files);
  });
}
