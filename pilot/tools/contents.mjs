/**
 * @file What the model is made of: the style sheets, the data, the pictures and the sounds that `build.mjs` puts in it.
 */

/** Style sheets in the order they are applied. */
export const STYLES = [
  'base',
  'hud',
  'controls',
  'panels',
  'contribute',
  'help',
  'search',
  'map',
  'touch',
  'responsive',
  'phone',
];

/** Data files, by the name they have in the `DATA` object. */
export const DATA_FILES = [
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
  'skoppum-land',
  'bastoy-land',
  'lystlunden-land',
  'hospital-land',
  'folk-school-land',
  'brewery-land',
  ...['semb-land', 'glenne-land', 'solhoiden-land', 'apenes-land', 'langgrunn-land'],
  'birkely-land',
  'steinsnes-land',
  'karljohansvern-land',
  'islands-land',
  'adal-land',
  'skoppum-north-land',
  'south-shore-land',
  'kjaer-land',
  ...['nykirke-land', 'kopstad-land', 'falkensten-land', 'vikveien-land', 'west-country'],
  ...['borrevannet-land', 'skogland-land', 'keisemark-land', 'keisemarkskogen-land'],
  'old-oaks',
];

/** Houses with one file for each, so that people who work on different houses never collide. */
export const HOUSE_FOLDERS = [
  'aasgaardstrand',
  'adal',
  'bastoy',
  'borre',
  'falkensten',
  'granly',
  'horten',
  'islands',
  'karljohansvern',
  'keisemark',
  'langgrunn',
  'moss',
  'nykirke',
  'semb',
  'skoppum',
].map((area) => `data/${area}`);

/** Pictures, by the name they have in `DATA.images`. */
export const IMAGES = {
  churchGlass: 'church-glass.jpg',
  startMemorial: 'start-memorial.jpg',
  photo1960: 'photo-1960.jpg',
  spartacus: 'film-poster-spartacus.webp',
};

/** Pictures cut from photographs of the church inside, named `church-altarpiece` and so on. */
export const CHURCH_PICTURES = [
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
export const GROUND = [
  ...['crossing', 'near', 'far', 'park', 'wide', 'moss', 'moss-town', 'east'],
  ...['north1', 'north2', 'north3', 'north4', 'north5', 'north6', 'north7', 'north8'],
  ...['north9', 'north10', 'north11', 'horten1', 'west1', 'west2', 'west6'],
  ...['skoppum1', 'skoppum2', 'skoppum3', 'skoppum4', 'skoppum5', 'skoppum6', 'skoppum7'],
  ...['bastoy1', 'bastoy2', 'bastoy3', 'bastoy4', 'bastoy5', 'bastoy6', 'bastoy7', 'bastoy8'],
  ...['bastoy9', 'bastoy10', 'bastoy11', 'bastoy12'],
  ...['lystlunden1', 'lystlunden2', 'lystlunden3', 'kanalen1', 'kanalen2', 'kanalen3'],
  ...['semb1', 'semb2', 'semb3', 'semb4', 'semb5', 'glenne1', 'glenne2', 'glenne3'],
  ...[
    'solhoiden1',
    'solhoiden-wide',
    'sykehuset1',
    'folkeskolen1',
    'bryggeriet1',
    'apenes1',
    'apenes2',
    'langgrunn1',
    'langgrunn2',
    'birkely1',
  ],
  ...['steinsnes1', 'steinsnes2', 'steinsnes3'],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((number) => `karljohansvern${number}`),
  ...Array.from({ length: 15 }, (_, i) => `oyene${i + 1}`),
  ...Array.from({ length: 22 }, (_, i) => `adal${i + 1}`),
  ...Array.from({ length: 14 }, (_, i) => `skoppumnord${i + 1}`),
  ...Array.from({ length: 9 }, (_, i) => `southshore${i + 1}`),
  ...Array.from({ length: 12 }, (_, i) => `kjaer${i + 1}`),
  ...Array.from({ length: 27 }, (_, i) => `nykirke${i + 1}`),
  ...Array.from({ length: 34 }, (_, i) => `kopstad${i + 1}`),
  ...Array.from({ length: 21 }, (_, i) => `falkensten${i + 1}`),
  ...Array.from({ length: 9 }, (_, i) => `vikveien${i + 1}`),
  ...Array.from({ length: 4 }, (_, i) => `borrevannet${i + 1}`),
  ...Array.from({ length: 41 }, (_, i) => `skogland${i + 1}`),
  ...Array.from({ length: 24 }, (_, i) => `keisemark${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `keisemarkskogen${i + 1}`),
  'north-coast',
  'west-country',
  ...['south1', 'south2', 'south3', 'south4', 'south5', 'south6', 'shore1', 'aasgaardstrand-wide'],
  ...['aasgaardstrand1', 'aasgaardstrand2', 'aasgaardstrand3', 'aasgaardstrand4'],
  ...['aasgaardstrand5', 'aasgaardstrand6', 'aasgaardstrand7', 'aasgaardstrand8'],
];

/** Areas with a road mask, named `road-mask-near` and so on. */
export const ROAD_MASKS = GROUND.filter(
  (name) =>
    !['far', 'wide', 'aasgaardstrand-wide', 'moss-town', 'east', 'solhoiden-wide'].includes(name) &&
    !['north-coast', 'west-country'].includes(name),
);

/** Photographed surfaces, in the order of the layers in `shading/photo-surface.js`. */
export const SURFACES = [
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
export const SOUNDS = [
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
