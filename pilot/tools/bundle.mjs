/**
 * @file A tiny bundler. It joins the ES modules in src/ into one script that also works from a file:// address,
 * where browsers refuse to load modules. All modules share one scope, so top-level names must be unique.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** An import statement, as Prettier writes it. */
const IMPORT = /^import (?:\{([^}]*)\} from )?'([^']+)';\n/gm;
/** A top-level declaration. */
const DECLARATION = /^(?:export )?(?:async )?(?:function\*?|const|let|class) (\w+)/gm;

/**
 * Reads one module.
 *
 * @param {string} file - absolute path
 * @returns {{file: string, imports: {names: string[], from: string}[], names: string[], exports: Set<string>,
 *   code: string}} the code without import and export
 */
export function readModule(file) {
  const source = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  const imports = [...source.matchAll(IMPORT)].map(([, names = '', from]) => ({
    names: names
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean),
    from: path.resolve(path.dirname(file), from),
  }));
  const names = [...source.matchAll(DECLARATION)].map((match) => match[1]);
  const exports = new Set(
    [...source.matchAll(DECLARATION)]
      .filter((match) => match[0].startsWith('export'))
      .map((match) => match[1]),
  );
  const code = source.replace(IMPORT, '').replace(/^export (?=async |function\*? |const |let |class )/gm, '');
  return { file, imports, names, exports, code };
}

/**
 * Collects a module and everything it imports, dependencies first.
 *
 * @param {string} entry - absolute path of the first module
 * @returns {ReturnType<typeof readModule>[]}
 * @throws {Error} on circular imports, missing exports and names used twice
 */
export function collectModules(entry) {
  const done = new Map();
  const open = [];
  const owner = new Map();
  const visit = (file) => {
    if (done.has(file)) return;
    if (open.includes(file)) {
      const circle = [...open.slice(open.indexOf(file)), file].map((name) => path.basename(name));
      throw new Error(`Circular import: ${circle.join(' > ')}`);
    }
    open.push(file);
    const module = readModule(file);
    for (const { names, from } of module.imports) {
      visit(from);
      for (const name of names)
        if (!done.get(from).exports.has(name))
          throw new Error(
            `${path.basename(file)} imports ${name}, but ${path.basename(from)} does not export it`,
          );
    }
    for (const name of module.names) {
      if (owner.has(name)) throw new Error(`${name} is declared in both ${owner.get(name)} and ${file}`);
      owner.set(name, file);
    }
    open.pop();
    done.set(file, module);
  };
  visit(path.resolve(entry));
  return [...done.values()];
}

/**
 * Bundles a module and everything it imports.
 *
 * @param {string} entry - absolute path of the first module
 * @returns {string} one script
 */
export function bundle(entry) {
  const root = path.dirname(path.resolve(entry));
  const parts = collectModules(entry).map(
    ({ file, code }) => `// ---- ${path.relative(root, file).replaceAll('\\', '/')}\n${code.trim()}\n`,
  );
  return `(() => {\n'use strict';\n${parts.join('\n')}})();\n`;
}
