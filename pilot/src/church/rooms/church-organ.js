/**
 * @file The organ from 1928 over the way in, drawn by the architects: a tall case with the pipes on top, Moses and
 * Peter at its corners, a figure in a niche, and a painted vault underneath.
 */
import { canvasTexture } from '../../core/materials.js';
import { churchMaterial, churchPaint, churchPicture, gilding, paintedMarble } from './church-paint.js';
import { vaultOutline } from './church-gallery.js';
import { ionicColumn, marbleSides } from './church-panels.js';
import { GALLERY, NAVE } from './church-plan.js';
import { archOutline, cutOut, flatWall, rectangle, reveal } from './church-shapes.js';

/** The front of the case, half its width, the edge with the words, and the floor the pipes stand on. */
const CASE = { X: -4.38, back: -7.3, half: 1.5, words: 4.68, deck: 4.98, top: 6.42 };

/** The panels on one side of the front: from and to across it, and lower and upper edge. */
const CASE_PANELS = [
  [0.78, 1.15, 4.28, 4.58],
  [0.78, 1.15, 3.52, 4.18],
  [0.3, 0.66, 3.93, 4.56],
];

/** The words from Psalm 33 above the panels. */
const WORDS = 'PRISER HERREN MED CITHER LOVSYNGER HAM TIL TISTRENGET HARPE';

/** The band with the words, and the year at both ends. */
function wordBand() {
  const map = canvasTexture(2048, 100, (c, w, h) => {
    c.fillStyle = '#33272a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#d3ab55';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.font = '600 47px Georgia, serif';
    c.fillText(WORDS, w / 2, h / 2 + 3, w * 0.79);
    c.fillText('ANNO', w * 0.05, h / 2 + 3);
    c.fillText('1928', w * 0.95, h / 2 + 3);
  });
  return churchMaterial({ map, roughness: 0.6 });
}

/**
 * One marbled panel with a light frame.
 *
 * @param {Object} build - builder from createBuilder
 * @param {string} side - `l` along X, and `g` along Z
 * @param {number} at - face of the wood
 * @param {number} out - 1 or -1: the direction it faces
 * @param {number[][]} outline - its corners
 */
function framedPanel(build, side, at, out, outline) {
  const middle = [0, 1].map((k) => outline.reduce((sum, point) => sum + point[k], 0) / outline.length);
  const inner = outline.map((point) => point.map((value, k) => value - Math.sign(value - middle[k]) * 0.045));
  const frame = churchPaint('#d9cdb4', { side: 2 });
  build.add(reveal(side, at, outline, at + out * 0.03, outline), frame, 0, 0, 0);
  build.add(reveal(side, at + out * 0.03, outline, at + out * 0.012, inner), frame, 0, 0, 0);
  build.add(flatWall(side, at + out * 0.012, inner), marbleSides('slant'), 0, 0, 0);
}

/**
 * The pipes, tallest at the sides, and the frame around them.
 *
 * @param {Object} build - builder from createBuilder
 */
function buildPipes(build) {
  const { X, half, deck, top, back } = CASE;
  const tin = churchPaint('#9a9ca0', { metalness: 0.75, roughness: 0.36 });
  const dark = churchPaint('#1c1516');
  for (const e of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const Z = e * (1.12 - i * 0.12);
      const height = 1.22 - i * 0.075;
      const radius = 0.05 - i * 0.0022;
      const at = X - 0.2;
      build.add(
        new THREE.CylinderGeometry(radius, radius, height - 0.3, 12),
        tin,
        at,
        deck + 0.3 + (height - 0.3) / 2,
        Z,
      );
      build.add(new THREE.CylinderGeometry(radius, radius * 0.35, 0.17, 12), tin, at, deck + 0.085, Z);
      build.add(new THREE.CylinderGeometry(radius * 0.98, radius * 0.98, 0.14, 12), tin, at, deck + 0.23, Z);
      build.box(0.012, 0.014, radius * 1.5, dark, at + radius - 0.002, deck + 0.185, Z);
    }
  build.box(0.05, 1.2, 2 * half - 0.2, dark, X - 0.7, deck, 0);
  build.box(0.03, 0.05, 2 * half - 0.3, gilding(), X - 0.28, deck + 0.62, 0);
  // the canopy
  const slant = paintedMarble('slant');
  build.box(X - back + 0.25, 0.14, 2 * half + 0.5, slant, (X + back) / 2 + 0.125, top - 0.14, 0);
  build.box(X - back + 0.3, 0.03, 2 * half + 0.56, gilding(), (X + back) / 2 + 0.13, top, 0);
  build.box(X - back + 0.05, 0.1, 2 * half + 0.1, paintedMarble('dark'), (X + back) / 2, top - 0.24, 0);
  for (const e of [-1, 1]) {
    build.box(0.24, top - deck - 0.2, 0.22, slant, X - 0.24, deck, e * (half - 0.14));
    for (const at of [-5.3, -6.2, -7.1])
      build.box(0.2, top - deck - 0.2, 0.14, slant, at, deck, e * (half - 0.08));
    // a foot for the figure, and the figure itself
    build.box(0.3, 0.05, 0.36, churchPaint('#77737a'), X + 0.02, deck + 0.13, e * (half - 0.05));
    build.box(0.26, 0.13, 0.32, churchPaint('red'), X + 0.02, deck, e * (half - 0.05));
    build.box(0.02, 0.07, 0.16, gilding(), X + 0.16, deck + 0.03, e * (half - 0.05));
  }
  const figure = { alphaTest: 0.5, side: 2, roughness: 0.6 };
  const shape = { thickness: 0.09, layers: 5 };
  // seen from the nave, Moses stands to the right and Peter to the left
  const height = 1.02;
  const stand = (name, wide, Z) =>
    cutOut(
      build,
      churchPicture(name, figure),
      [height * wide, height],
      [X + 0.1, deck + 0.18, Z],
      Math.PI / 2,
      shape,
    );
  stand('moses', 0.424, -(half - 0.05));
  stand('peter', 0.406, half - 0.05);
}

/**
 * The way in under the organ: columns and pilasters on both sides, and the vault with clouds.
 *
 * @param {Object} house - from createOpenHouse
 */
function buildWayIn(house) {
  const build = house.inner;
  const { X, back, half } = CASE;
  const white = churchPaint('white');
  const y = GALLERY.under;
  for (const e of [-1, 1]) {
    build.box(X - back, 0.12, half - 0.9, white, (X + back) / 2, y, (e * (half + 0.9)) / 2);
    build.box(
      X - back,
      0.07,
      half - 0.9,
      churchPaint('green'),
      (X + back) / 2,
      y + 0.12,
      (e * (half + 0.9)) / 2,
    );
    build.box(X - back + 0.04, 0.1, half - 0.86, paintedMarble('dark'), (X + back) / 2, y + 0.19, e * 1.19);
    build.box(X - back + 0.08, 0.035, half - 0.83, white, (X + back) / 2, y + 0.29, e * 1.17);
    [X - 0.2, X - 1.3, X - 2.4].forEach((at) => {
      ionicColumn(build, at, e * 1.06, NAVE.floor, 0.12);
      build.box(0.3, y - NAVE.floor, 0.14, paintedMarble('white'), at, NAVE.floor, e * 1.4);
      house.block(at, e * 1.15, 0.22, 0.26, 0, 1.5);
    });
    build.box(0.16, y - NAVE.floor, 0.34, paintedMarble('white'), X - 0.1, NAVE.floor, e * 1.36);
  }
  const vault = new THREE.CylinderGeometry(0.9, 0.9, X - back, 24, 1, true, 0, Math.PI);
  const { position, uv } = vault.attributes;
  for (let i = 0; i < position.count; i++) {
    const [across, along] = [position.getZ(i), position.getY(i)];
    const rise = position.getX(i);
    position.setXYZ(i, along + (X + back) / 2, rise * (0.87 / 0.9) + y + 0.33, across);
    uv.setXY(i, 1 - uv.getX(i), uv.getY(i));
  }
  vault.computeVertexNormals();
  build.add(vault, churchPicture('vault', { side: 2, roughness: 0.8 }), 0, 0, 0);
}

/**
 * Builds the organ.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChurchOrgan(house) {
  const build = house.inner;
  const { X, back, half, words, deck } = CASE;
  const low = GALLERY.under + 0.32;
  const red = churchPaint('red', { side: 2 });
  const niche = archOutline(0, 0.19, 3.62, 4.38, 4.6);
  build.add(flatWall('g', X, rectangle(-half, half, low, words), [vaultOutline(), niche]), red, 0, 0, 0);
  build.add(
    reveal('g', X + 0.03, vaultOutline(), X - 0.1, vaultOutline()),
    churchPaint('green', { side: 2 }),
    0,
    0,
    0,
  );
  for (const e of [-1, 1]) {
    const out = e;
    build.add(flatWall('l', e * half, rectangle(back, X, GALLERY.floor, words)), red, 0, 0, 0);
    for (const [from, to] of [
      [-7.1, -6.3],
      [-6.15, -5.35],
      [-5.2, -4.55],
    ])
      for (const [a, b] of [
        [2.75, 3.5],
        [3.62, 4.55],
      ])
        framedPanel(build, 'l', e * half, out, rectangle(from, to, a, b));
    build.box(0.09, words - low, 0.26, paintedMarble('dark'), X + 0.03, low, e * (half - 0.13));
    build.box(0.1, words - low - 0.2, 0.15, paintedMarble('white'), X + 0.035, low + 0.1, e * (half - 0.13));
    for (const [a, b, y0, y1] of CASE_PANELS)
      framedPanel(build, 'g', X, 1, rectangle(Math.min(e * a, e * b), Math.max(e * a, e * b), y0, y1));
    // the panels beside the arch follow its curve
    const curve = (from, to, foot, head) => {
      const points = [
        [e * to, head],
        [e * from, head],
      ];
      for (let i = 0; i <= 8; i++) {
        const u = from + ((to - from) * i) / 8;
        const rise = u < 0.98 ? 0.95 * Math.sqrt(1 - (u / 1.0) ** 2) : 0;
        points.push([e * u, Math.max(foot, 2.65 + rise)]);
      }
      return points;
    };
    framedPanel(build, 'g', X, 1, curve(0.78, 1.15, 2.72, 3.42));
    framedPanel(build, 'g', X, 1, curve(0.3, 0.66, 2.72, 3.84));
  }
  const figure = new THREE.PlaneGeometry(0.38, 1.0);
  build.add(figure, churchPicture('organ-niche', { side: 2 }), X - 0.06, 4.11, 0, 0, Math.PI / 2);
  build.add(reveal('g', X + 0.02, niche, X - 0.06, niche), gilding(), 0, 0, 0);
  build.box(0.1, 0.05, 0.46, gilding(), X + 0.05, 3.57, 0);
  // the edge with the words
  const band = new THREE.PlaneGeometry(2 * half + 0.1, 0.13);
  build.add(band, wordBand(), X + 0.055, words + 0.065, 0, 0, Math.PI / 2);
  build.box(X - back + 0.05, 0.13, 2 * half + 0.09, churchPaint('#33272a'), (X + back) / 2 + 0.025, words, 0);
  build.box(X - back + 0.09, 0.02, 2 * half + 0.16, gilding(), (X + back) / 2 + 0.045, words + 0.13, 0);
  build.box(
    X - back + 0.14,
    0.09,
    2 * half + 0.24,
    churchPaint('#7b4438'),
    (X + back) / 2 + 0.07,
    words + 0.15,
    0,
  );
  build.box(
    X - back + 0.2,
    0.05,
    2 * half + 0.36,
    paintedMarble('slant'),
    (X + back) / 2 + 0.1,
    deck - 0.05,
    0,
  );
  buildPipes(build);
  buildWayIn(house);
  house.block((X + back) / 2, 0, (X - back) / 2 + 0.2, half + 0.22, GALLERY.floor, 3);
}
