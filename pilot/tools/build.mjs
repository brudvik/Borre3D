/**
 * @file Builds index.html: one file with code, styles, data and images, which can be opened without a server.
 *
 * Usage: node pilot/tools/build.mjs [output file]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from './bundle.mjs';

/** The pilot folder. */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Style sheets in the order they are applied. */
const STYLES = ['base', 'hud', 'controls', 'panels', 'contribute', 'touch', 'responsive', 'phone'];

/** Data files, by the name they have in the `DATA` object. */
const DATA_FILES = ['scene', 'buildings', 'register', 'facades', 'places', 'roads'];

/** Pictures, by the name they have in `DATA.images`. */
const IMAGES = {
  groundNear: 'ground-near.jpg',
  groundFar: 'ground-far.jpg',
  groundPark: 'ground-park.jpg',
  groundWide: 'ground-wide.jpg',
  roadMaskNear: 'road-mask-near.jpg',
  roadMaskPark: 'road-mask-park.jpg',
  churchGlass: 'church-glass.jpg',
  startMemorial: 'start-memorial.jpg',
  photo1960: 'photo-1960.jpg',
};

/** Photographed surfaces, in the order of the layers in `shading/photo-surface.js`. */
const SURFACES = [
  'grain',
  'flakes',
  'tiles',
  'brick',
  'concrete',
  'plaster',
  'asphalt',
  'gravel',
  'bark',
  'pine',
];

/** Reads a text file in the pilot folder. */
const text = (name) => readFileSync(path.join(ROOT, name), 'utf8').replaceAll('\r\n', '\n');

/**
 * Reads all data and pictures into the object that the page sees as `DATA`.
 *
 * @returns {Object}
 */
function readData() {
  const data = Object.fromEntries(DATA_FILES.map((name) => [name, JSON.parse(text(`data/${name}.json`))]));
  const picture = (file) =>
    `data:image/jpeg;base64,${readFileSync(path.join(ROOT, 'data', file)).toString('base64')}`;
  data.images = Object.fromEntries(Object.entries(IMAGES).map(([name, file]) => [name, picture(file)]));
  data.surfaces = SURFACES.map((name) => picture(`surfaces/${name}.jpg`));
  return data;
}

/**
 * Builds the whole page.
 *
 * @returns {string} HTML
 */
export function buildPage() {
  const styles = STYLES.map((name) => text(`src/page/styles/${name}.css`)).join('\n');
  // "</script" inside a string would end the script element
  const data = JSON.stringify(readData()).replaceAll('</', '<\\/');
  const scripts = [
    `<script>${text('src/vendor/three.min.js')}</script>`,
    `<script>const DATA = ${data};</script>`,
    `<script>\n${bundle(path.join(ROOT, 'src/main.js'))}</script>`,
  ].join('\n');
  return text('src/page/index.html')
    .replace('<!-- build:about -->', () => text('src/page/about.html'))
    .replace('<!-- build:contribute -->', () => text('src/page/contribute.html'))
    .replace('<!-- build:styles -->', () => `<style>\n${styles}</style>`)
    .replace('<!-- build:scripts -->', () => scripts);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = path.resolve(process.argv[2] ?? path.join(ROOT, 'index.html'));
  const page = buildPage();
  writeFileSync(output, page);
  console.log(`${output}: ${Math.round(page.length / 1024)} KB`);
}
