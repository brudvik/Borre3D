/**
 * @file Tests the bundler, and that the model can be built.
 */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import vm from 'node:vm';
import { ROOT, buildPage } from '../../tools/build.mjs';
import { bundle, collectModules } from '../../tools/bundle.mjs';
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

test('the page builds, is the same every time, and its scripts parse', () => {
  const page = buildPage();
  assert.equal(buildPage(), page);
  assert.doesNotMatch(page, /<!-- build:/);
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  assert.equal(scripts.length, 3);
  for (const script of scripts) new vm.Script(script);
});

test('every element the code looks up is on the page', () => {
  const page = buildPage();
  const looked = ownFiles(['.js'], 'pilot/src').flatMap(({ text }) => [
    ...text.matchAll(/byId\('([^']+)'\)/g),
  ]);
  const missing = new Set(looked.map((match) => match[1]).filter((id) => !page.includes(`id="${id}"`)));
  assert.deepEqual([...missing], []);
});
