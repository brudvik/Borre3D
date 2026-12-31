/**
 * @file Builds the model in two shapes.
 *
 * - `index.html` and the folder `assets`, for a server. The page is small. Styles, code, data, pictures and sounds are
 *   files of their own, with a checksum in the name, so that a browser never has to fetch the same file twice.
 * - `borre-1960.html`: everything in one file, which can be opened without a server.
 *
 * Usage: node pilot/tools/build.mjs
 */
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from './bundle.mjs';
import { readFigures } from './figures.mjs';

/** The pilot folder. */
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Style sheets in the order they are applied. */
const STYLES = [
  'base',
  'hud',
  'controls',
  'panels',
  'contribute',
  'search',
  'map',
  'touch',
  'responsive',
  'phone',
];

/** Data files, by the name they have in the `DATA` object. */
const DATA_FILES = [
  'period',
  'buildings',
  'register',
  'facades',
  'house-parts',
  'places',
  'roads',
  'scrub',
  'town-hall',
  'east',
  'verges',
  'plots',
  'churchyard',
  ...['skoppum-land', 'bastoy-land', 'lystlunden-land', 'hospital-land'],
  ...['semb-land', 'glenne-land', 'solhoiden-land', 'apenes-land', 'langgrunn-land'],
  'old-oaks',
];

/** Houses with one file for each, so that people who work on different houses never collide. */
const HOUSE_FOLDERS = [
  ...['aasgaardstrand', 'bastoy', 'borre', 'horten', 'langgrunn', 'moss'],
  ...['nykirke', 'semb', 'skoppum'],
].map((area) => `data/${area}`);

/** Pictures, by the name they have in `DATA.images`. */
const IMAGES = {
  churchGlass: 'church-glass.jpg',
  startMemorial: 'start-memorial.jpg',
  photo1960: 'photo-1960.jpg',
};

/** Pictures cut from photographs of the church inside, named `church-altarpiece` and so on. */
const CHURCH_PICTURES = [
  'altarpiece',
  'pulpit-left',
  'pulpit-right',
  'pulpit-canopy',
  'pulpit-back',
  'pulpit-stairs',
  'ceiling',
  'moses',
  'peter',
  'organ-niche',
  'vault',
  'painting',
  'altar-lace',
];

/** Areas with a picture of the ground, named `ground-near` and so on in `DATA.images`. */
const GROUND = [
  ...['crossing', 'near', 'far', 'park', 'wide', 'moss', 'moss-town', 'east'],
  ...['north1', 'north2', 'north3', 'north4', 'north5', 'north6', 'north7', 'north8'],
  ...['north9', 'north10', 'north11', 'horten1', 'west1', 'west2', 'west3', 'west6'],
  ...['skoppum1', 'skoppum2', 'skoppum3', 'skoppum4', 'skoppum5', 'skoppum6'],
  ...['bastoy1', 'bastoy2', 'bastoy3', 'bastoy4', 'bastoy5', 'bastoy6', 'bastoy7', 'bastoy8'],
  ...['bastoy9', 'bastoy10', 'bastoy11', 'bastoy12'],
  ...['lystlunden1', 'lystlunden2', 'lystlunden3', 'kanalen1', 'kanalen2', 'kanalen3'],
  ...['semb1', 'semb2', 'semb3', 'semb4', 'semb5', 'glenne1', 'glenne2', 'glenne3'],
  ...['solhoiden1', 'solhoiden-wide', 'sykehuset1', 'apenes1', 'langgrunn1', 'langgrunn2'],
  ...['south1', 'south2', 'south3', 'south4', 'south5', 'south6', 'shore1', 'aasgaardstrand-wide'],
  ...['aasgaardstrand1', 'aasgaardstrand2', 'aasgaardstrand3', 'aasgaardstrand4'],
  ...['aasgaardstrand5', 'aasgaardstrand6', 'aasgaardstrand7', 'aasgaardstrand8'],
];

/** Areas with a road mask, named `road-mask-near` and so on. */
const ROAD_MASKS = GROUND.filter(
  (name) => !['far', 'wide', 'aasgaardstrand-wide', 'moss-town', 'east', 'solhoiden-wide'].includes(name),
);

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
  'whistle-long.wav',
  'train-rolling.wav',
  'bell.mp3',
  'wind.mp3',
  'birds.mp3',
  'waves.mp3',
  'lapping.mp3',
  'gulls.mp3',
  'ropes-boat.mp3',
  'ropes-ship.mp3',
  ...['asphalt', 'stone', 'gravel', 'grass'].map((ground) => `steps-${ground}.mp3`),
  'bus-idle.mp3',
  'bus-drive.mp3',
  'bus-start.mp3',
  'bus-door-yle.mp3',
  'bus-horn.mp3',
];

/** The model in one file. The small page sends people here when it is opened without a server. */
const STANDALONE = 'borre-1960.html';

/** Shown where the address is shared. Its name never changes, for other sites remember where it was. */
export const SHARED_PICTURE = 'share.jpg';

/** What each kind of picture and sound is called on the web. */
const MEDIA_TYPES = {
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.webp': 'image/webp',
};

/** Reads a text file in the pilot folder. */
const text = (name) => readFileSync(path.join(ROOT, name), 'utf8').replaceAll('\r\n', '\n');

/**
 * Puts a file inside the page, as an address that holds the whole file.
 *
 * @param {string} name - file name
 * @param {Buffer} content - the file
 * @returns {string} address
 */
const embed = (name, content) =>
  `data:${MEDIA_TYPES[path.extname(name)]};base64,${content.toString('base64')}`;

/**
 * Reads the houses of Åsgårdstrand in the order of their numbers.
 *
 * @returns {Object[]} the records, as described in docs/DATA.md
 */
export const readTown = () =>
  HOUSE_FOLDERS.flatMap((folder) =>
    readdirSync(path.join(ROOT, folder))
      .filter((file) => /^\d{3}\.json$/.test(file))
      .sort()
      .map((file) => JSON.parse(text(`${folder}/${file}`))),
  );

/**
 * Collects all data. Pictures and sounds become addresses.
 *
 * @param {function(string, Buffer): string} place - gives a file an address
 * @returns {Object} what the page sees as `DATA`, without the scene
 */
function readData(place) {
  const media = (file) => place(path.basename(file), readFileSync(path.join(ROOT, 'data', file)));
  const data = Object.fromEntries(DATA_FILES.map((name) => [name, JSON.parse(text(`data/${name}.json`))]));
  data.town = readTown();
  data.sculptures = readFigures(ROOT);
  data.images = Object.fromEntries(Object.entries(IMAGES).map(([name, file]) => [name, media(file)]));
  for (const name of GROUND) data.images[`ground-${name}`] = media(`ground-${name}.jpg`);
  for (const name of ROAD_MASKS) data.images[`road-mask-${name}`] = media(`road-mask-${name}.jpg`);
  for (const name of CHURCH_PICTURES) data.images[`church-${name}`] = media(`church/${name}.webp`);
  data.surfaces = SURFACES.map((name) => media(`surfaces/${name}.jpg`));
  data.sounds = Object.fromEntries(SOUNDS.map((file) => [path.parse(file).name, media(`sounds/${file}`)]));
  return data;
}

/**
 * The scripts of the page, in the order they run. The scene is large and seldom changes, so it is a file of its own.
 *
 * @param {function(string, Buffer): string} place - gives a picture or a sound an address
 * @returns {Array<[string, string]>} name and code
 */
function readScripts(place) {
  return [
    ['three.js', text('src/vendor/three.min.js')],
    ['data.js', `const DATA = ${JSON.stringify(readData(place))};\n`],
    ['scene.js', `DATA.scene = ${JSON.stringify(JSON.parse(text('data/scene.json')))};\n`],
    ['model.js', bundle(path.join(ROOT, 'src/main.js'))],
  ];
}

/**
 * Fills in the page.
 *
 * @param {string} styles - elements with the styles
 * @param {string} scripts - elements with the scripts
 * @returns {string} HTML
 */
function fillPage(styles, scripts) {
  return text('src/page/index.html')
    .replace('<!-- build:about -->', () => text('src/page/about.html'))
    .replaceAll(/<!-- build:(assumed|credits|contribute|places) -->/g, (_, name) =>
      text(`src/page/${name}.html`),
    )
    .replace('<!-- build:styles -->', () => styles)
    .replace('<!-- build:scripts -->', () => scripts);
}

/** All style sheets as one. */
const readStyles = () => STYLES.map((name) => text(`src/page/styles/${name}.css`)).join('\n');

/**
 * Builds the model as one file.
 *
 * @returns {string} HTML
 */
export function buildStandalone() {
  // "</script" inside a string would end the script element
  const scripts = readScripts(embed).map(
    ([name, code]) =>
      `<script>\n${/^(data|scene)/.test(name) ? code.replaceAll('</', '<\\/') : code}</script>`,
  );
  return fillPage(`<style>\n${readStyles()}</style>`, scripts.join('\n'));
}

/**
 * Builds the model for a server.
 *
 * @returns {{page: string, assets: Map<string, Buffer>}} the small page, and the files in `assets` by name
 */
export function buildSite() {
  const assets = new Map();
  const place = (name, content) => {
    const { name: stem, ext } = path.parse(name);
    const checksum = createHash('sha256').update(content).digest('hex').slice(0, 10);
    const file = `${stem}.${checksum}${ext}`;
    assets.set(file, content);
    return `assets/${file}`;
  };
  const scripts = readScripts(place).map(
    ([name, code]) => `<script defer src="${place(name, Buffer.from(code))}"></script>`,
  );
  // a browser does not let a page without a server read its own pictures
  const withoutServer = `<script>
      if (location.protocol == 'file:') location.replace('${STANDALONE}' + location.search + location.hash);
    </script>`;
  const styles = `<link rel="stylesheet" href="${place('style.css', Buffer.from(readStyles()))}" />`;
  return { page: fillPage(`${withoutServer}\n    ${styles}\n    ${scripts.join('\n    ')}`, ''), assets };
}

/**
 * Writes the model for a server.
 *
 * @param {string} folder - where to put `index.html`, `share.jpg` and `assets`. Old files in `assets` are removed
 * @returns {{page: string, assets: Map<string, Buffer>}} what was written
 */
export function writeSite(folder) {
  const site = buildSite();
  rmSync(path.join(folder, 'assets'), { recursive: true, force: true });
  mkdirSync(path.join(folder, 'assets'), { recursive: true });
  for (const [name, content] of site.assets) writeFileSync(path.join(folder, 'assets', name), content);
  writeFileSync(path.join(folder, 'index.html'), site.page);
  copyFileSync(path.join(ROOT, 'src/page', SHARED_PICTURE), path.join(folder, SHARED_PICTURE));
  return site;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { page, assets } = writeSite(ROOT);
  const standalone = buildStandalone();
  writeFileSync(path.join(ROOT, STANDALONE), standalone);
  const size = (length) => `${Math.round(length / 1024)} KB`;
  const total = [...assets.values()].reduce((sum, { length }) => sum + length, 0);
  console.log(`index.html: ${size(page.length)}, and ${assets.size} files in assets: ${size(total)}`);
  console.log(`${STANDALONE}: ${size(standalone.length)}, everything in one file`);
}
