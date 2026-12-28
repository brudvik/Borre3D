/**
 * @file Finds the files the tests look at.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPOSITORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

/** Folders that hold no code of our own: libraries, data, output and collected archive material. */
const SKIPPED = new RegExp(
  '(^|/)(\\.git|node_modules|vendor|data|work|inputs|__pycache__|0[^/]*' +
    '|dist|bin|obj|out-tsc|\\.angular|Migrations|App_Data)(/|$)',
);

/** Generated files and folders. */
const GENERATED = new Set([
  'pilot/index.html',
  'pilot/kirkebakken.html',
  'pilot/assets',
  'research/index.html',
]);

/**
 * Lists our own files with one of the given extensions.
 *
 * @param {string[]} extensions - such as `.js`
 * @param {string} [folder] - folder inside the repository
 * @returns {{name: string, text: string, lines: string[]}[]} names use forward slashes, from the top of the repository
 */
export function ownFiles(extensions, folder = 'pilot') {
  const found = [];
  const visit = (directory) => {
    for (const entry of readdirSync(path.join(REPOSITORY, directory), { withFileTypes: true })) {
      const name = `${directory}/${entry.name}`;
      if (SKIPPED.test(name) || GENERATED.has(name)) continue;
      if (entry.isDirectory()) visit(name);
      else if (extensions.includes(path.extname(name))) {
        const text = readFileSync(path.join(REPOSITORY, name), 'utf8').replaceAll('\r\n', '\n');
        found.push({ name, text, lines: text.replace(/\n$/, '').split('\n') });
      }
    }
  };
  visit(folder);
  return found;
}

/**
 * Reads a JSON file.
 *
 * @param {string} name - path from the top of the repository
 * @returns {*}
 */
export function readJson(name) {
  return JSON.parse(readFileSync(path.join(REPOSITORY, name), 'utf8'));
}
