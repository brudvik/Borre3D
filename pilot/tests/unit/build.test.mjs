/**
 * @file Tests the bundler, and that the model can be built.
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import vm from 'node:vm';
import { ROOT, SHARED_PICTURE, buildSite, buildStandalone } from '../../tools/build.mjs';
import { bundle, collectModules } from '../../tools/bundle.mjs';
import { serve } from '../../tools/serve.mjs';
import { ownFiles } from './files.mjs';

const folder = mkdtempSync(path.join(tmpdir(), 'borre3d-bundle-'));
after(() => rmSync(folder, { recursive: true, force: true }));

/**
 * Writes small modules to the temporary folder.
 *
 * @param {Object<string, string>} files - code by file name
 * @returns {string} path of the first one
 */
function modules(files) {
  for (const [name, text] of Object.entries(files)) writeFileSync(path.join(folder, name), text);
  return path.join(folder, Object.keys(files)[0]);
}

test('dependencies run before the modules that use them', () => {
  const entry = modules({
    'a.js': "import { two } from './b.js';\n\nresult.push(two);\n",
    'b.js': "import { one } from './c.js';\n\nexport const two = one + 1;\n",
    'c.js': 'export const one = 1;\n',
  });
  const result = [];
  vm.runInNewContext(bundle(entry), { result });
  assert.deepEqual(result, [2]);
});

test('circular imports are refused', () => {
  const entry = modules({
    'd.js': "import { e } from './e.js';\n\nexport const d = 1;\n",
    'e.js': "import { d } from './d.js';\n\nexport const e = 1;\n",
  });
  assert.throws(() => bundle(entry), /Circular import: d\.js > e\.js > d\.js/);
});

test('missing exports and repeated names are refused', () => {
  const missing = modules({ 'f.js': "import { nothing } from './g.js';\n", 'g.js': 'const nothing = 1;\n' });
  assert.throws(() => bundle(missing), /does not export it/);
  const repeated = modules({
    'h.js': "import { i } from './i.js';\n\nconst x = 1;\n",
    'i.js': 'export const i = 1;\n\nconst x = 2;\n',
  });
  assert.throws(() => bundle(repeated), /x is declared in both/);
});

test('every module is used, and nothing is imported in vain', () => {
  const used = collectModules(path.join(ROOT, 'src/main.js'));
  const names = used.map(({ file }) => path.relative(path.dirname(ROOT), file).replaceAll('\\', '/'));
  const unused = ownFiles(['.js'], 'pilot/src').filter(({ name }) => !names.includes(name));
  assert.deepEqual(
    unused.map(({ name }) => name),
    [],
  );
  const vain = used.flatMap(({ file, imports, code }) =>
    imports.flatMap(({ names }) =>
      names
        .filter((name) => !new RegExp(`\\b${name}\\b`).test(code))
        .map((name) => `${path.basename(file)}: ${name}`),
    ),
  );
  assert.deepEqual(vain, []);
});

test('the standalone page builds, is the same every time, and its scripts parse', () => {
  const page = buildStandalone();
  assert.equal(buildStandalone(), page);
  assert.doesNotMatch(page, /<!-- build:|assets\//);
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  assert.equal(scripts.length, 4);
  for (const script of scripts) new vm.Script(script);
});

test('the page for a server is small, and everything it asks for is there', () => {
  const { page, assets } = buildSite();
  assert.ok(page.length < 100 * 1024, `the page is ${page.length} characters`);
  assert.doesNotMatch(page, /<!-- build:|base64/);
  const texts = [...assets]
    .filter(([name]) => /\.(js|css)$/.test(name))
    .map(([, content]) => String(content));
  const asked = [page, ...texts].flatMap((code) => [...code.matchAll(/"assets\/([^"]+)"/g)]);
  assert.deepEqual(new Set(asked.map((match) => match[1])), new Set(assets.keys()));
  for (const name of assets.keys()) assert.match(name, /^[\w-]+\.[0-9a-f]{10}\.(js|css|jpg|webp|mp3|wav)$/);
  assert.deepEqual([...buildSite().assets.keys()], [...assets.keys()]);
});

test('a shared address has a title, a text and a picture of the size it says', () => {
  const page = readFileSync(path.join(ROOT, 'src/page/index.html'), 'utf8');
  const told = Object.fromEntries(
    [...page.matchAll(/<meta\s+property="og:([^"]+)"\s+content="([^"]+)"/g)].map((match) => match.slice(1)),
  );
  assert.ok(told.title && told.description.length < 200);
  assert.equal(told.image, told.url + SHARED_PICTURE);
  const picture = readFileSync(path.join(ROOT, 'src/page', SHARED_PICTURE));
  assert.ok(picture.length < 300 * 1024, 'some do not fetch large pictures');
  // the frame of a JPEG file tells its height and width
  const frame = picture.findIndex((byte, i) => byte == 0xff && [0xc0, 0xc2].includes(picture[i + 1]));
  const size = [picture.readUInt16BE(frame + 7), picture.readUInt16BE(frame + 5)];
  assert.deepEqual(size, [Number(told['image:width']), Number(told['image:height'])]);
});

test('the small server gives the files of the model, and nothing else', async () => {
  mkdirSync(path.join(folder, 'assets'));
  writeFileSync(path.join(folder, 'index.html'), 'the page');
  writeFileSync(path.join(folder, 'assets/a.1.js'), 'code');
  writeFileSync(path.join(folder, 'secret.txt'), 'secret');
  const server = await serve(folder, 0);
  try {
    const ask = (name) => fetch(server.address + name);
    assert.equal(await (await ask('/')).text(), 'the page');
    assert.match((await ask('/assets/a.1.js')).headers.get('content-type'), /javascript/);
    for (const name of [
      '/secret.txt',
      '/assets',
      '/missing.html',
      '/..%2f..%2fpackage.json',
      '/assets/..%5ca.js',
    ])
      assert.equal((await ask(name)).status, 404, name);
  } finally {
    server.close();
  }
});

test('every element the code looks up is on the page', () => {
  const page = buildStandalone();
  const looked = ownFiles(['.js'], 'pilot/src').flatMap(({ text }) => [
    ...text.matchAll(/byId\('([^']+)'\)/g),
  ]);
  const missing = new Set(looked.map((match) => match[1]).filter((id) => !page.includes(`id="${id}"`)));
  assert.deepEqual([...missing], []);
});
