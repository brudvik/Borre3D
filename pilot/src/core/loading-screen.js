/**
 * @file The screen that is shown until the model is ready: a bar that grows, and a line that says what happens.
 */

/** What the code itself has cost when it starts to run, as a share of all the waiting. */
const CODE_SHARE = 0.12;

/** The share when all pictures are fetched. */
const PICTURE_SHARE = 0.45;

/** Pictures asked for, and pictures fetched. */
const pictureCount = { wanted: 0, fetched: 0 };

/** How much of the bar is filled, 0..1. */
let filled = 0;

/**
 * Fills the bar, and tells what happens now. The bar never goes back.
 *
 * @param {number} share - 0 at the start and 1 when all is done
 * @param {string} [text] - what happens now
 */
function showProgress(share, text) {
  filled = Math.max(filled, share);
  const bar = document.getElementById('loading-bar');
  if (!bar) return;
  bar.style.setProperty('--share', filled.toFixed(3));
  bar.setAttribute('aria-valuenow', String(Math.round(filled * 100)));
  const line = document.getElementById('loading-text');
  if (text && line.textContent != text) line.textContent = text;
}

/**
 * Counts a picture that is on its way.
 *
 * @param {Promise<HTMLImageElement>} picture - the picture
 */
export function countPicture(picture) {
  pictureCount.wanted++;
  const count = () => {
    pictureCount.fetched++;
    const part = pictureCount.fetched / pictureCount.wanted;
    showProgress(CODE_SHARE + (PICTURE_SHARE - CODE_SHARE) * part, 'Henter kart og bilder …');
  };
  picture.then(count, () => {});
  return picture;
}

/**
 * Tells what is built next, and lets the browser draw it before the work starts.
 *
 * @param {string} text - what is built
 * @param {number} share - how much of the building is done, 0..1
 */
export async function announceStep(text, share) {
  showProgress(PICTURE_SHARE + (1 - PICTURE_SHARE) * share, text);
  // a page in the background is never drawn, and must not wait for it
  await new Promise((done) => {
    requestAnimationFrame(() => setTimeout(done));
    setTimeout(done, 80);
  });
}

/** Takes the screen away. */
export function endLoading() {
  showProgress(1);
  const screen = document.getElementById('loading');
  screen.classList.add('done');
  setTimeout(() => screen.remove(), 600);
}
