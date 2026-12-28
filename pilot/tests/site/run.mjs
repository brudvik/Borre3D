/**
 * @file Tests the finished site the way people use it: the owner sets it up with a passkey, a visitor on a telephone
 * sends in a picture, and the owner reads it.
 *
 * Usage: npm run test:site [-- folder for screenshots]. Needs Docker and Chrome.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { startChrome, wait } from '../support/chrome.mjs';
import { PASSWORD, startMySql, startSite } from './server.mjs';

const pictures = process.argv[2];
const [mysql, site, owner, visitor] = await Promise.all([
  startMySql(),
  startSite(5297),
  startChrome(),
  startChrome(),
]);

/**
 * Says what has been tested so far, and takes a picture of it if wanted.
 *
 * @param {string} what - what works
 * @param {Object} page - the page it was tested in
 * @param {string} name - name of the picture
 */
async function step(what, page, name) {
  assert.deepEqual(page.errors, []);
  if (pictures) {
    await wait(400);
    await page.photograph(path.join(pictures, `${name}.png`));
  }
  console.log(`pass ${what}`);
}

/** Writes in a field the way Angular and the browser notice. */
const fill = (selector, value) => `(() => {
  const field = document.querySelector(${JSON.stringify(selector)});
  field.value = ${JSON.stringify(value)};
  for (const name of ['input', 'change']) field.dispatchEvent(new Event(name, { bubbles: true }));
})()`;

/** Presses the button with a text. */
const press = (text) =>
  `[...document.querySelectorAll('button, a')].find((b) => b.textContent.includes(${JSON.stringify(text)})).click()`;

/** Drops a small real picture on an element. */
const dropPicture = (selector, name) => `(async () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 640, height: 420 });
  const draw = canvas.getContext('2d');
  draw.fillStyle = '#8fa7ad'; draw.fillRect(0, 0, 640, 420);
  draw.fillStyle = '#8f2f2a'; draw.fillRect(180, 170, 280, 170);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg'));
  const dataTransfer = new DataTransfer();
  dataTransfer.items.add(new File([blob], ${JSON.stringify(name)}, { type: 'image/jpeg' }));
  for (const type of ['dragover', 'drop'])
    document.querySelector(${JSON.stringify(selector)})
      .dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
})()`;

/** The page is asked for each time, and its files are kept by the browser. */
async function checkCaching() {
  const answer = await fetch(`${site.address}/`);
  assert.equal(answer.headers.get('cache-control'), 'no-cache');
  const [, scene] = (await answer.text()).match(/src="(assets\/scene\.[^"]+)"/);
  const { headers } = await fetch(`${site.address}/${scene}`);
  assert.match(headers.get('cache-control'), /immutable/);
  assert.match(headers.get('content-encoding'), /br|gzip/);
  assert.equal((await fetch(`${site.address}/kirkebakken.html`)).status, 404);
  console.log('pass the page is small, and its files are compressed and kept');
}

/** The owner, from an empty server to the empty inbox. */
async function setUp({ page }) {
  await page.send('WebAuthn.enable');
  const options = {
    protocol: 'ctap2',
    transport: 'internal',
    hasResidentKey: true,
    hasUserVerification: true,
  };
  await page.send('WebAuthn.addVirtualAuthenticator', {
    options: { ...options, isUserVerified: true, automaticPresenceSimulation: true },
  });
  await page.open(`${site.address}/admin/`);
  await page.waitFor("location.pathname === '/admin/setup' && document.querySelector('[name=host]')");
  await page.run(fill('[name=host]', '127.0.0.1'));
  await page.run(fill('[name=port]', String(mysql.port)));
  await page.run(fill('[name=user]', 'root'));
  await page.run(fill('[name=password]', 'wrong'));
  await page.run(press('Test tilkoblingen'));
  await page.waitFor("document.querySelector('.error')?.textContent.includes('godtok ikke')");
  await page.run(fill('[name=password]', PASSWORD));
  await page.run(fill('[name=admin]', 'root'));
  await page.run(fill('[name=adminPassword]', PASSWORD));
  await page.run(press('Test tilkoblingen'));
  await page.waitFor("document.querySelector('.good')?.textContent.includes('5.7.44')");
  await step('the database details are tried, and explained when wrong', page, 'setup-1');
  await page.run(press('Lagre og gå videre'));
  await page.waitFor("document.body.textContent.includes('Databasen er klar')");
  await step('the database is made', page, 'setup-2');
  await page.run(press('Registrer passnøkkel'));
  await page.waitFor("document.body.textContent.includes('Ingen har sendt inn noe ennå')");
  await step('the passkey is registered, and the inbox opens', page, 'inbox-empty');
}

/** A visitor on a telephone. */
async function sendIn({ page }) {
  await page.actAsPhone(390, 844);
  await page.open(`${site.address}/#BORRE-009`);
  await page.waitFor("window.pilot && document.querySelector('#card-contribute')", 60);
  const fits = await page.run(`[...document.querySelectorAll('#buttons button')].every((button) => {
    const { left, right, height } = button.getBoundingClientRect();
    return left >= 0 && right <= innerWidth && height >= 44;
  })`);
  assert.ok(fits, 'all seven buttons fit on a telephone');
  await step('the model opens on a telephone', page, 'phone-card');
  await page.run("document.querySelector('#card-contribute').click()");
  await page.run(fill('#contribute-form [name=message]', 'Bestefar drev butikken her. Skiltet var blått.'));
  await page.run(press('Send inn'));
  await page.run("document.querySelector('#contribute-send').click()");
  await page.waitFor("document.querySelector('#contribute-error').textContent.includes('Kryss av')");
  await page.run(dropPicture('#view', 'virus.exe'));
  await page.waitFor("document.querySelector('#contribute-error').textContent.includes('virus.exe')");
  await page.run(dropPicture('#drop-zone', 'butikken æøå.jpg'));
  await page.waitFor("document.querySelectorAll('#file-list li img').length === 1");
  await page.run(fill('#contribute-form [name=name]', 'Kari Nordmann'));
  await page.run("document.querySelector('[name=mayUse]').click()");
  await step('the form takes text and dropped pictures, and refuses other files', page, 'phone-form');
  // the keys must write, not walk
  const before = await page.run('JSON.stringify([pilot.state.x, pilot.state.flying])');
  await page.run("document.querySelector('[name=message]').focus()");
  for (const type of ['keyDown', 'keyUp'])
    await page.send('Input.dispatchKeyEvent', { type, code: 'KeyF', key: 'f' });
  assert.equal(await page.run('JSON.stringify([pilot.state.x, pilot.state.flying])'), before);
  await page.run("document.querySelector('#contribute-send').click()");
  await page.waitFor("!document.querySelector('#contribute-thanks').hidden");
  await step('the contribution is sent', page, 'phone-thanks');
}

/** The owner reads what came, adds a file, signs out and in again. */
async function review({ page }) {
  await page.open(`${site.address}/admin/`);
  await page.waitFor("document.querySelector('li a')?.textContent.includes('Bestefar')");
  await step('it is in the inbox', page, 'inbox');
  await page.run("document.querySelector('li a').click()");
  await page.waitFor("document.querySelector('figure img')?.naturalWidth === 640");
  await page.run(dropPicture('b3d-drop-zone label', 'fra e-post.jpg'));
  await page.waitFor("document.querySelectorAll('figure').length === 2");
  await page.run(fill('[name=note]', 'Sjekk mot bildet fra 1958.'));
  await page.run(press('Lagre'));
  await page.waitFor("document.querySelector('.good')?.textContent.includes('Lagret')");
  await step('the picture is shown, more files can be dropped, and the note is saved', page, 'contribution');
  await page.run(press('Passnøkler'));
  await page.waitFor("document.body.textContent.includes('Virker på localhost')");
  await step('the passkey is listed', page, 'passkeys');
  await page.run(press('Logg ut'));
  await page.waitFor("location.pathname === '/admin/sign-in'");
  await page.run(press('Logg inn med passnøkkel'));
  await page.waitFor("document.querySelector('li a')?.textContent.includes('Bestefar')");
  await page.open(`${site.address}/admin/setup`);
  await page.waitFor("location.pathname === '/admin/' && document.querySelector('li a')");
  await step('signing in with the passkey works, and setup stays closed', page, 'signed-in');
}

/** The owner reads it on a telephone in the light theme, and deletes it. */
async function readOnPhone({ page }) {
  await page.actAsPhone(390, 844);
  await page.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-color-scheme', value: 'light' }],
  });
  const fits = 'document.documentElement.scrollWidth <= innerWidth';
  await page.open(`${site.address}/admin/`);
  await page.waitFor("document.querySelector('li a')");
  assert.ok(await page.run(fits), 'the inbox fits on a telephone');
  await step('the inbox fits on a telephone', page, 'admin-phone-inbox');
  await page.run("document.querySelector('li a').click()");
  await page.waitFor("document.querySelector('figure img')?.naturalWidth === 640");
  assert.ok(await page.run(fits), 'a contribution fits on a telephone');
  await step('a contribution fits on a telephone', page, 'admin-phone-contribution');
  await page.run(press('Slett innsendingen'));
  await wait(300);
  await step('deleting asks first', page, 'admin-phone-delete');
  await page.run(press('Slett for godt'));
  await page.waitFor("document.body.textContent.includes('Ingen har sendt inn noe ennå')");
  await step('it can be deleted', page, 'admin-phone-empty');
}

let failed = false;
try {
  await checkCaching();
  await setUp(owner);
  await sendIn(visitor);
  await review(owner);
  await readOnPhone(owner);
} catch (error) {
  failed = true;
  console.log(`FAIL ${error.message}`);
  if (pictures) {
    await owner.page.photograph(path.join(pictures, 'failed-owner.png'));
    await visitor.page.photograph(path.join(pictures, 'failed-visitor.png'));
  }
}
const [log] = await Promise.all([site.stop(), owner.close(), visitor.close(), mysql.stop()]);
if (failed) console.log(log);
process.exit(failed ? 1 : 0);
