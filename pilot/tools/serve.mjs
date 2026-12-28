/**
 * @file A small web server for trying the model on this machine. The real server is the API.
 *
 * Usage: node pilot/tools/serve.mjs [port]. It serves `pilot/index.html` and `pilot/assets`, made by `npm run build`.
 */
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT } from './build.mjs';

/** Kinds of files, by ending. */
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

/** What may be asked for: pages at the top, and files in `assets`. */
const ALLOWED = /^\/(assets\/)?[\w-][\w.-]*$/;

/**
 * Serves a folder to this machine only.
 *
 * @param {string} folder - folder with `index.html` and `assets`
 * @param {number} port - port, or 0 for a free one
 * @returns {Promise<{address: string, asked: string[], close: function(): void}>} `asked` lists what was fetched
 */
export function serve(folder, port) {
  const asked = [];
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const name = pathname == '/' ? '/index.html' : pathname;
    const file = path.join(folder, name);
    const type = TYPES[path.extname(name)];
    asked.push(name);
    if (!ALLOWED.test(name) || !type || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    createReadStream(file).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () =>
      resolve({
        address: `http://127.0.0.1:${server.address().port}`,
        asked,
        close: () => server.close(),
      }),
    );
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { address } = await serve(ROOT, Number(process.argv[2] ?? 8360));
  console.log(`The model is at ${address}. Press Ctrl+C to stop.`);
}
