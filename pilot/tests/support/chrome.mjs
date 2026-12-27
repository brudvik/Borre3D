/**
 * @file Drives headless Chrome over its debugging protocol: phones, touch, files and passkeys, without any packages.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Where Chrome may be. */
export const CHROME = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((file) => file && existsSync(file));

/** Waits a while. */
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/**
 * Tries again and again until something works.
 *
 * @param {function(): *} work - returns something true when it is done
 * @param {string} what - for the error message
 * @param {number} [seconds] - how long to try
 * @returns {Promise<*>} the result
 */
export async function until(work, what, seconds = 20) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    let last;
    try {
      const result = await work();
      if (result) return result;
    } catch (error) {
      last = error;
    }
    if (Date.now() > end) throw new Error(`Waited in vain for: ${what}${last ? ` (${last.message})` : ''}`);
    await wait(150);
  }
}

/** One page in Chrome. */
export class Page {
  #socket;
  #next = 1;
  #waiting = new Map();

  /** Errors the page has written to the console. */
  errors = [];

  /** @param {WebSocket} socket - an open connection to the page */
  constructor(socket) {
    this.#socket = socket;
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.method === 'Runtime.exceptionThrown') {
        const { exception, text } = message.params.exceptionDetails;
        this.errors.push(exception?.description ?? text);
      }
      const waiting = this.#waiting.get(message.id);
      if (!waiting) return;
      this.#waiting.delete(message.id);
      if (message.error) waiting.fail(new Error(message.error.message));
      else waiting.done(message.result);
    };
  }

  /** Sends a command from the protocol. */
  send(method, params = {}) {
    const id = this.#next++;
    this.#socket.send(JSON.stringify({ id, method, params }));
    return new Promise((done, fail) => this.#waiting.set(id, { done, fail }));
  }

  /** Runs an expression in the page and returns its value. Promises are waited for. */
  async run(expression) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  /** Opens an address. */
  async open(address) {
    await this.send('Page.navigate', { url: address });
    await until(() => this.run('document.readyState === "complete"'), address);
  }

  /** Waits until an expression is true in the page. */
  waitFor(expression, seconds = 20) {
    return until(() => this.run(`!!(${expression})`), expression, seconds);
  }

  /** Acts as a telephone. */
  async actAsPhone(width, height) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await this.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  }

  /** Saves a picture of the page. */
  async photograph(file) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(data, 'base64'));
  }
}

/**
 * Starts a Chrome of our own, with an empty profile.
 *
 * @param {string} [size] - size of the window, such as `1280,800`
 * @returns {Promise<{page: Page, close: function(): Promise<void>}>}
 */
export async function startChrome(size) {
  if (!CHROME) throw new Error('Chrome was not found. Set the environment variable CHROME.');
  const profile = mkdtempSync(path.join(tmpdir(), 'borre3d-chrome-'));
  const flags = [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    `--window-size=${size ?? '1280,800'}`,
  ];
  const chrome = spawn(CHROME, [...flags, '--no-first-run', '--hide-scrollbars', 'about:blank'], {
    stdio: 'ignore',
  });
  const ended = new Promise((done) => chrome.once('exit', done));
  const portFile = path.join(profile, 'DevToolsActivePort');
  const port = await until(
    () => existsSync(portFile) && readFileSync(portFile, 'utf8').split('\n')[0],
    'Chrome',
  );
  const tab = await until(async () => {
    const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    return tabs.find(({ type }) => type === 'page');
  }, 'a tab');
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((done, fail) => Object.assign(socket, { onopen: done, onerror: fail }));
  const page = new Page(socket);
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  const close = async () => {
    page.send('Browser.close'); // Chrome hangs up without answering
    await ended;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  };
  return { page, close };
}
