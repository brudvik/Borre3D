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
const DATA_FILES = ['scene', 'buildings', 'register', 'facades', 'places', 'roads', 'town-hall'];

/** Pictures, by the name they have in `DATA.images`. */
const IMAGES = {
  churchGlass: 'church-glass.jpg',
  startMemorial: 'start-memorial.jpg',
  photo1960: 'photo-1960.jpg',
};

/** Areas with a picture of the ground, named `ground-near` and so on in `DATA.images`. */
const GROUND = [
  'near',
  'far',
  'park',
  'wide',
  'west1',
  'west2',
  'west3',
  'west4',
  'west5',
  'north1',
  'north2',
  'north3',
  'north4',
  'north5',
  'north6',
  'north7',
];

/** Areas with a road mask, named `road-mask-near` and so on. */
const ROAD_MASKS = GROUND.filter((name) => name != 'far' && name != 'wide');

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
  'turf',
];

/** Recordings, named as in `sound/`. */
const SOUNDS = [
  'whistle-short.wav',
  'whistle-long.wav',
  'train-rolling.wav',
  'bell.mp3',
  'wind.mp3',
  'birds.mp3',
  'steps-asphalt.mp3',
  'steps-stone.mp3',
  'steps-gravel.mp3',
  'steps-grass.mp3',
  'bus-idle.mp3',
  'bus-drive.mp3',
  'bus-start.mp3',
  'bus-door-yle.mp3',
  'bus-horn.mp3',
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
  for (const name of GROUND) data.images[`ground-${name}`] = picture(`ground-${name}.jpg`);
  for (const name of ROAD_MASKS) data.images[`road-mask-${name}`] = picture(`road-mask-${name}.jpg`);
  data.surfaces = SURFACES.map((name) => picture(`surfaces/${name}.jpg`));
  data.sounds = Object.fromEntries(
    SOUNDS.map((file) => [
      path.parse(file).name,
      readFileSync(path.join(ROOT, 'data/sounds', file)).toString('base64'),
    ]),
  );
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
