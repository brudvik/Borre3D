/**
 * @file Runs the browser tests: opens the model in headless Chrome, lets a scenario use it, and reads the results
 * from the console.
 *
 * Usage: node pilot/tests/browser/run.mjs [scenario ...]
 *        node pilot/tests/browser/run.mjs houses:2    (one share of a long scenario)
 *
 * Set the environment variable CHROME if Chrome is not found, and PARALLEL to 2 if the computer is short of memory.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildStandalone, writeSite } from '../../tools/build.mjs';
import { serve } from '../../tools/serve.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/** How many browsers may run side by side. Each of them needs about 4 GB. */
const PARALLEL = Number(process.env.PARALLEL) || 4;

/** Seconds before a scenario is stopped. */
const TIMEOUT = 110;

/** Long scenarios that are shared between several browsers: name and number of shares. */
const SHARES = { houses: 8, life: 4, gjengangeren: 6, hospital: 4, semb: 3, bastoy: 3 };

/** Scenarios that measure speed, and must have the machine to themselves. */
const ALONE = ['frame-rate'];

/** Scenarios that open the model that is one file, without a server. */
const WITHOUT_SERVER = ['standalone'];

/** Scenarios that take the graphics memory from the model on purpose. */
const WITHOUT_MEMORY = ['graphics-memory'];

/** Window size of scenarios that need another one than the default. */
const WINDOW = { hud: '1920,1080', search: '1280,720', 'frame-rate': '1920,1080' };

const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((file) => file && existsSync(file));

/**
 * Wraps a scenario in a script that waits for the model, runs the scenario and reports.
 *
 * @param {string} name - name of the scenario
 * @param {number} share - which share of the work this browser does, from 0
 * @returns {string} a script element
 */
function scenarioScript(name, share) {
  const source = readFileSync(path.join(HERE, 'scenarios', `${name}.js`), 'utf8');
  const scenario = source.replace('export default async function', 'async function scenario');
  const watchMemory = `document.querySelector('#view').addEventListener('webglcontextlost', () =>
  console.log('TEST fail the computer ran out of graphics memory, so try again with PARALLEL=2'));`;
  return `<script>
performance.setResourceTimingBufferSize(2000); // the browser remembers only 250 files otherwise
addEventListener('error', (event) => console.log('TEST fail script error: ' + event.message));
${WITHOUT_MEMORY.includes(name) ? '' : watchMemory}
${scenario}
const waitForModel = setInterval(async () => {
  if (!window.pilot) return;
  clearInterval(waitForModel);
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const check = (what, passed, detail = '') =>
    console.log('TEST ' + (passed ? 'ok' : 'fail') + ' ' + what + (detail === '' ? '' : ' (' + detail + ')'));
  await wait(2500);
  try {
    await scenario({ pilot: window.pilot, wait, check, share: ${share}, shares: ${SHARES[name] ?? 1} });
  } catch (error) {
    check('scenario ran to the end', false, error.message);
  }
  console.log('TEST done');
}, 200);
</script>`;
}

/**
 * Runs one scenario in its own browser.
 *
 * @param {string} name - name of the scenario
 * @param {number} share - which share of the work this browser does, from 0
 * @param {string} page - the built page
 * @param {string} folder - temporary folder, which the server serves
 * @param {string} server - address of the server
 * @returns {Promise<{name: string, lines: string[], failed: boolean}>}
 */
function runScenario(name, share, page, folder, server) {
  const file = path.join(folder, `${name}-${share}.html`);
  const end = page.lastIndexOf('</body>');
  writeFileSync(file, page.slice(0, end) + scenarioScript(name, share) + page.slice(end));
  const browser = spawn(CHROME, [
    '--headless=new',
    // clouds, flags and the like are still when the computer asks for less motion, and the tests look for movement
    '--force-prefers-no-reduced-motion',
    `--user-data-dir=${path.join(folder, `profile-${name}-${share}`)}`,
    '--use-angle=d3d11',
    `--window-size=${WINDOW[name] ?? '800,450'}`,
    '--remote-debugging-port=0',
    '--enable-logging=stderr',
    '--v=0',
    WITHOUT_SERVER.includes(name) ? pathToFileURL(file).href : `${server}/${name}-${share}.html`,
  ]);
  return new Promise((resolve) => {
    let log = '';
    const timer = setTimeout(() => browser.kill(), TIMEOUT * 1000);
    browser.stderr.on('data', (chunk) => {
      log += chunk;
      if (/TEST done|Uncaught/.test(log)) browser.kill();
    });
    browser.on('close', () => {
      clearTimeout(timer);
      const lines = [...log.matchAll(/"((?:TEST (?:ok|fail)|Uncaught)[^\n]*?)", source:/g)].map(
        (match) => match[1],
      );
      const finished = log.includes('TEST done');
      if (!finished) lines.push('TEST fail the scenario did not finish');
      resolve({ name, lines, failed: !finished || lines.some((line) => !line.startsWith('TEST ok')) });
    });
  });
}

/**
 * Runs the scenarios, a few at a time, and prints the results.
 *
 * @param {string[]} names - names of the scenarios
 * @param {Object<string, number[]>} only - the shares to run of a scenario, when not all of them
 * @returns {Promise<boolean>} true if everything passed
 */
async function runAll(names, only) {
  const folder = mkdtempSync(path.join(tmpdir(), 'borre3d-'));
  const { page } = writeSite(folder);
  const standalone = names.some((name) => WITHOUT_SERVER.includes(name)) ? buildStandalone() : '';
  const server = await serve(folder, 0);
  let passed = true;
  const work = async (queue) => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [name, share] = next;
      const result = await runScenario(
        name,
        share,
        WITHOUT_SERVER.includes(name) ? standalone : page,
        folder,
        server.address,
      );
      if (result.failed) passed = false;
      const part = SHARES[name] ? `${name}:${share}` : name;
      console.log(`${result.failed ? 'FAIL' : 'pass'} ${part}`);
      for (const line of result.lines) console.log(`  ${line.replace('TEST ', '')}`);
    }
  };
  const shared = (name) =>
    Array.from({ length: SHARES[name] ?? 1 }, (_, share) => [name, share]).filter(
      ([, share]) => only[name]?.includes(share) ?? true,
    );
  const together = names.filter((name) => !ALONE.includes(name)).flatMap(shared);
  await Promise.all(Array.from({ length: PARALLEL }, () => work(together)));
  await work(names.filter((name) => ALONE.includes(name)).flatMap(shared));
  server.close();
  try {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  } catch {
    console.log(`Could not remove ${folder}`);
  }
  return passed;
}

if (!CHROME) {
  console.error('Chrome was not found. Set the environment variable CHROME.');
  process.exit(2);
}
const known = readdirSync(path.join(HERE, 'scenarios')).map((file) => path.basename(file, '.js'));
/** The shares to run of each scenario that was given with one, as in `houses:6`. */
const chosen = {};
const wanted = [
  ...new Set(
    process.argv.slice(2).map((word) => {
      const [name, share] = word.split(':');
      if (share) (chosen[name] ??= []).push(Number(share));
      return name;
    }),
  ),
];
const unknown = wanted.filter((name) => !known.includes(name));
if (unknown.length) {
  console.error(`Unknown scenario: ${unknown.join(', ')}. Choose from: ${known.join(', ')}`);
  process.exit(2);
}
process.exit((await runAll(wanted.length ? wanted : known, chosen)) ? 0 : 1);
