/**
 * @file Reads the figures that Blender has cast, one file for each. How they are made is in docs/DATA.md.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

/**
 * All figures by name.
 *
 * @param {string} root - the pilot folder
 * @returns {Object<string, Object>} as described in docs/DATA.md
 */
export function readFigures(root) {
  const folder = path.join(root, 'data/sculptures');
  const files = readdirSync(folder).filter((file) => file.endsWith('.json'));
  return Object.fromEntries(
    files
      .sort()
      .map((file) => [path.parse(file).name, JSON.parse(readFileSync(path.join(folder, file), 'utf8'))]),
  );
}
