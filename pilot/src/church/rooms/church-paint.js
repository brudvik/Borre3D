/**
 * @file Paint and patterns inside the church: plaster, brick, marbled wood, gilding, and pictures cut from photographs.
 */
import { loadImage } from '../../core/load-image.js';
import { canvasTexture, imageTexture, linearColour } from '../../core/materials.js';
import { CHURCH_HEAD_GLSL, CHURCH_LIGHT_GLSL, churchUniforms } from '../../shading/church-light.js';
import { patchMaterial } from '../../shading/patch-material.js';

/** The colours of the woodwork from 1928. */
export const CHURCH_COLOURS = {
  red: '#b25a43',
  beam: '#98513f',
  dark: '#55625d',
  green: '#5d7562',
  pale: '#aeb7aa',
  white: '#e6e1d3',
  gold: '#c8963c',
  floor: '#5a4a3b',
  stone: '#7d645d',
};

/** Materials by colour and settings. */
const churchPaints = new Map();

/** Pictures by name. */
const churchPictures = {};

/**
 * Numbers that look random, but are the same every time, and do not disturb the ones the village is built from.
 *
 * @param {number} seed - a whole number
 */
export function seededRandom(seed) {
  let state = seed * 7919 + 17;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/**
 * A material in the light of the church.
 *
 * @param {Object} options - settings for MeshStandardMaterial
 * @param {string} [glow] - GLSL that changes what shines by itself
 */
export function churchMaterial(options, glow = '') {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...options });
  material.userData.u = churchUniforms;
  return patchMaterial(material, {
    isIndoors: true,
    extraUniforms: true,
    fragmentHead: CHURCH_HEAD_GLSL,
    lightCode: glow + CHURCH_LIGHT_GLSL,
  });
}

/**
 * Paint of one colour.
 *
 * @param {string} colour - CSS colour, or a name from CHURCH_COLOURS
 * @param {Object} [options] - settings for the material
 */
export function churchPaint(colour, options = {}) {
  const key = colour + JSON.stringify(options);
  if (!churchPaints.has(key))
    churchPaints.set(
      key,
      churchMaterial({ color: linearColour(CHURCH_COLOURS[colour] ?? colour), ...options }),
    );
  return churchPaints.get(key);
}

/** Gilded wood. */
export const gilding = () => churchPaint('gold', { metalness: 0.65, roughness: 0.38 });

/** Polished brass. */
export const churchBrass = () => churchPaint('#c79a48', { metalness: 0.85, roughness: 0.24 });

/**
 * Fetches the pictures cut from photographs.
 */
export async function loadChurchPictures() {
  await Promise.all(
    Object.entries(DATA.images)
      .filter(([name]) => name.startsWith('church-'))
      .map(async ([name, address]) => {
        churchPictures[name.slice(7)] = imageTexture(await loadImage(address));
      }),
  );
}

/**
 * A material with a picture from a photograph.
 *
 * @param {string} name - name of the picture
 * @param {Object} [options] - settings for the material
 */
export function churchPicture(name, options = {}) {
  const key = `picture ${name}${JSON.stringify(options)}`;
  if (!churchPaints.has(key))
    churchPaints.set(key, churchMaterial({ map: churchPictures[name], ...options }));
  return churchPaints.get(key);
}

/**
 * A pattern drawn once.
 *
 * @param {string} name - name of the pattern
 * @param {number[]} size - width and height in pixels
 * @param {function(CanvasRenderingContext2D, number, number): void} draw - draws it
 * @param {{metres: ?number[], turn: ?number, options: ?Object}} [use] - metres before it repeats, radians it is turned,
 *   and settings for the material
 */
export function churchPattern(name, size, draw, { metres, turn = 0, options = {} } = {}) {
  const key = `pattern ${name}`;
  if (!churchPaints.has(key)) {
    const map = canvasTexture(...size, draw);
    if (metres) {
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(1 / metres[0], 1 / metres[1]);
      map.rotation = turn;
    }
    churchPaints.set(key, churchMaterial({ map, ...options }));
  }
  return churchPaints.get(key);
}

/** Thick plaster on stone, uneven as in all the photographs. */
export function roughPlaster() {
  if (churchPaints.has('plaster')) return churchPaints.get('plaster');
  const next = seededRandom(5);
  const bump = canvasTexture(512, 512, (c, w) => {
    c.fillStyle = '#808080';
    c.fillRect(0, 0, w, w);
    for (let i = 0; i < 420; i++) {
      const size = i < 260 ? 22 + 60 * next() : 4 + 14 * next();
      const [x, y] = [next() * w, next() * w];
      const shade = next() < 0.5 ? '255,255,255' : '0,0,0';
      // drawn again on the other side, so that no seam shows
      for (const dx of [-w, 0, w])
        for (const dy of [-w, 0, w]) {
          const blot = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, size);
          blot.addColorStop(0, `rgba(${shade},${i < 260 ? 0.22 : 0.1})`);
          blot.addColorStop(1, `rgba(${shade},0)`);
          c.fillStyle = blot;
          c.fillRect(x + dx - size, y + dy - size, 2 * size, 2 * size);
        }
    }
  });
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(1 / 1.9, 1 / 1.9);
  bump.encoding = THREE.LinearEncoding;
  const options = {
    color: linearColour('#e9e0cf'),
    bumpMap: bump,
    bumpScale: 0.085,
    roughness: 0.95,
    side: 2,
  };
  churchPaints.set('plaster', churchMaterial(options));
  return churchPaints.get('plaster');
}

/** Old bricks laid in a herringbone pattern, with cement between them. */
export function herringboneBrick() {
  const next = seededRandom(11);
  return churchPattern(
    'herringbone',
    [512, 512],
    (c, w) => {
      c.fillStyle = '#2f2a26';
      c.fillRect(0, 0, w, w);
      // a brick is one part wide and four parts long, and the pattern repeats after eight
      const unit = w / 8;
      const brick = (x, y, isUpright) => {
        c.fillStyle = `hsl(${17 + 12 * next()},${17 + 13 * next()}%,${24 + 17 * next()}%)`;
        for (const dx of [-w, 0, w])
          for (const dy of [-w, 0, w])
            c.fillRect(
              x * unit + dx + 3,
              y * unit + dy + 3,
              (isUpright ? 1 : 4) * unit - 6,
              (isUpright ? 4 : 1) * unit - 6,
            );
      };
      for (let i = 0; i < 8; i++) {
        brick(i, i, false);
        brick(i, i + 1 - 8, true);
      }
    },
    { metres: [0.62, 0.62], turn: Math.PI / 4, options: { roughness: 0.55 } },
  );
}

/**
 * Painted marble.
 *
 * @param {'white'|'column'|'slant'|'dark'|'carved'} kind - white with grey veins, a column, slanting veins, dark, or
 *   the brown and white strokes on carved edges
 */
export function paintedMarble(kind) {
  const [ground, veins, count, slant] = {
    white: ['#ddd9c9', ['#a9a79f', '#bdb09e', '#9ba5ad'], 26, 0],
    column: ['#bcc0b8', ['#8c999d', '#a3806f', '#e4e2d6', '#74828a'], 34, 1],
    slant: ['#c3c6c4', ['#74808f', '#ebe8dc', '#8e98a6'], 40, 1],
    carved: ['#b3a598', ['#5d4744', '#7d6660', '#efe9dd', '#46393d'], 70, 1],
    dark: ['#5e5c62', ['#a9a5a0', '#2d2d33', '#7b6a68'], 26, 0],
  }[kind];
  const next = seededRandom(kind.length + count);
  return churchPattern(
    `marble ${kind}`,
    [256, 256],
    (c, w) => {
      c.fillStyle = ground;
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < count; i++) {
        c.strokeStyle = veins[i % veins.length];
        c.globalAlpha = 0.25 + 0.5 * next();
        c.lineWidth = slant ? 1 + 9 * next() * next() : 0.8 + 1.8 * next();
        let [x, y] = [next() * w, next() * w];
        let turn = slant ? 0.9 : next() * 7;
        c.beginPath();
        c.moveTo(x, y);
        for (let k = 0; k < 7; k++) {
          turn += (next() - 0.5) * (slant ? 0.5 : 1.9);
          x += Math.cos(turn) * 24;
          y += Math.sin(turn) * 24;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    },
    { metres: [0.8, 0.8], options: { roughness: 0.42 } },
  );
}
