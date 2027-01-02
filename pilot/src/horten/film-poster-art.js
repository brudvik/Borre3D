/**
 * @file Two posters for the films that Horten kino showed on 18 and 19 May 1964: «Leoparden» and «Scaramouche».
 *
 * The films, the actors and the words come from Gjengangeren of 15 and 19 May 1964. The posters that hung in the cases
 * are not free to use, so these are drawn for the model in the manner of the time.
 */

/** Width and height of a poster in the units of the drawings. */
export const POSTER = [300, 450];

/**
 * A line of words in the middle of the poster, squeezed when it is too long.
 *
 * @param {CanvasRenderingContext2D} c - where to draw
 * @param {string} words - the line
 * @param {number} y - the foot of the letters
 * @param {string} font - CSS font
 * @param {string} colour - of the letters
 * @param {number} [x] - the middle
 * @param {number} [most] - the greatest width
 */
function writeLine(c, words, y, font, colour, x = POSTER[0] / 2, most = 276) {
  c.font = font;
  c.fillStyle = colour;
  c.textAlign = 'center';
  c.fillText(words, x, y, most);
}

/**
 * A filled shape from an SVG path.
 *
 * @param {CanvasRenderingContext2D} c - where to draw
 * @param {string} path - as in an SVG file
 * @param {string} colour - of the shape
 */
function fillPath(c, path, colour) {
  c.fillStyle = colour;
  c.fill(new Path2D(path));
}

/**
 * A chandelier with lit candles, from the ball in the film.
 *
 * @param {CanvasRenderingContext2D} c - where to draw
 */
function drawBallroomLight(c) {
  c.strokeStyle = '#f1d98c';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(150, 0);
  c.lineTo(150, 62);
  for (const out of [22, 46, 72]) {
    c.moveTo(150 - out, 52);
    c.bezierCurveTo(150 - out, 82, 150 + out, 82, 150 + out, 52);
  }
  c.stroke();
  for (const out of [-72, -46, -22, 0, 22, 46, 72]) {
    c.fillStyle = '#fff4cf';
    c.fillRect(148.5 + out, 40, 3, 12);
    c.fillStyle = '#ffd76a';
    c.beginPath();
    c.ellipse(150 + out, 34, 3, 6, 0, 0, 7);
    c.fill();
  }
}

/**
 * «Leoparden»: a couple waltzes in the light of a chandelier, above a border of leopard skin.
 *
 * @param {CanvasRenderingContext2D} c - where to draw
 */
export function drawLeopard(c) {
  const light = c.createRadialGradient(150, 90, 10, 150, 150, 260);
  light.addColorStop(0, '#f0bf57');
  light.addColorStop(0.45, '#b9642b');
  light.addColorStop(1, '#3a1517');
  c.fillStyle = light;
  c.fillRect(0, 0, ...POSTER);
  drawBallroomLight(c);
  // her wide white gown, the sash, the arms and the dark hair
  fillPath(
    c,
    'M168 158C176 158 182 166 181 178L184 200C214 226 240 262 246 ' +
      '296C222 306 140 308 118 296C126 262 142 226 158 202L157 176Z',
    '#f6efe2',
  );
  fillPath(c, 'M158 196L184 196L186 205L156 205Z', '#a3252b');
  // the folds of the gown
  for (const fold of [
    'M172 214C178 240 190 274 200 300L184 303C178 274 173 244 172 214Z',
    'M182 212C200 238 220 272 230 297L216 300C206 268 194 238 182 212Z',
    'M163 222C160 250 156 278 154 304L142 303C148 276 156 248 163 222Z',
  ])
    fillPath(c, fold, '#dccfb8');
  fillPath(c, 'M164 160L132 178L134 184L168 172Z', '#e9b894');
  fillPath(c, 'M166 132a10 12 0 1 1 0 24a10 12 0 1 1 0 -24M163 152h9v10h-9Z', '#e9b894');
  fillPath(
    c,
    'M164 129C176 124 186 134 183 148C180 154 176 150 175 143C170 142 165 138 160 140C159 134 160 131 164 129Z',
    '#2a1715',
  );
  // he stands behind her to the left, in black with white gloves
  fillPath(
    c,
    'M120 158C132 152 146 158 150 170L154 214C150 236 146 258 146 294L134 296L128 ' +
      '246L118 296L104 296C108 262 104 232 106 206C104 186 106 166 120 158Z',
    '#17100f',
  );
  fillPath(c, 'M132 160L140 160L142 184L136 190Z', '#f3ead8');
  fillPath(c, 'M128 130a10 12 0 1 1 0 24a10 12 0 1 1 0 -24M126 150h10v11h-10Z', '#d9a27c');
  fillPath(c, 'M118 142C114 126 130 120 140 130C136 134 128 132 124 136L122 146Z', '#1d1311');
  fillPath(c, 'M146 172L176 190L173 197L144 184Z', '#17100f');
  fillPath(c, 'M173 189a5 5 0 1 1 0 10a5 5 0 1 1 0 -10', '#f3ead8');
  writeLine(c, 'BURT LANCASTER', 332, '700 27px Georgia,serif', '#f7e7bd');
  writeLine(c, 'LEOPARDEN', 378, '900 58px Georgia,serif', '#ffcf4f');
  writeLine(c, 'ALAIN DELON ★ CLAUDIA CARDINALE', 400, '700 15px Arial,sans-serif', '#f7e7bd');
  writeLine(c, 'FØRSTEPRISVINNER I CANNES', 415, '700 11px Arial,sans-serif', '#ffcf4f');
  // the skin: rings that are open on one side
  c.fillStyle = '#d79a35';
  c.fillRect(0, 421, 300, 29);
  c.strokeStyle = '#2a1712';
  c.lineWidth = 2.6;
  for (let i = 0; i < 66; i++) {
    const [x, y] = [7 + (i % 22) * 13.6 + (i % 5), 427 + Math.floor(i / 22) * 9 + ((i * 7) % 4)];
    c.beginPath();
    c.ellipse(x, y, 3.9, 2.7, i, i * 2.3, i * 2.3 + 4.4);
    c.stroke();
  }
}

/** One fencer who lunges to the right: cloak, body with legs, head, hat and the arm with the blade. */
const FENCER = [
  'M-38 -76C-64 -62 -86 -38 -96 -2C-78 -12 -62 -12 -46 -22L-20 -58Z',
  'M-22 -84C-8 -90 4 -82 6 -70L8 -40L42 -14L52 26L64 30L62 36L38 36L26 ' +
    '-2L-4 -16L-30 6L-62 34L-72 38L-80 30L-72 26L-44 -4L-28 -36Z',
  'M-4 -106a10 11 0 1 1 0 22a10 11 0 1 1 0 -22',
  'M-26 -104L24 -110L10 -113L6 -124C-4 -130 -16 -126 -16 -112Z',
  'M0 -80L40 -82L46 -84L48 -76L40 -74L2 -66Z',
];

/**
 * «Scaramouche»: two men with drawn swords, and the black half mask of the theatre.
 *
 * @param {CanvasRenderingContext2D} c - where to draw
 */
export function drawScaramouche(c) {
  c.fillStyle = '#f2c230';
  c.fillRect(0, 0, ...POSTER);
  // rays from the crossing of the swords
  c.fillStyle = '#e2572b';
  for (let i = 0; i < 12; i++) {
    const [a, b] = [(i * Math.PI) / 6, (i * Math.PI) / 6 + 0.26];
    c.beginPath();
    c.moveTo(150, 205);
    c.lineTo(150 + Math.cos(a) * 420, 205 + Math.sin(a) * 420);
    c.lineTo(150 + Math.cos(b) * 420, 205 + Math.sin(b) * 420);
    c.fill();
  }
  // the mask, with a strap to each side
  fillPath(
    c,
    'M78 106C98 88 130 92 150 104C170 92 202 88 222 106C224 134 206 148 184 144C168 ' +
      '142 158 134 150 126C142 134 132 142 116 144C94 148 76 134 78 106Z',
    '#1b1413',
  );
  for (const x of [114, 186])
    fillPath(c, `M${x - 17} 120Q${x} 106 ${x + 17} 120Q${x} 130 ${x - 17} 120Z`, '#f2c230');
  for (const [side, coat, cloak] of [
    [1, '#1b1413', '#8d1f2a'],
    [-1, '#22345a', '#4b6ea0'],
  ]) {
    c.save();
    c.translate(150 - side * 76, 282);
    c.scale(side * 0.94, 0.94);
    FENCER.forEach((path, i) => fillPath(c, path, i == 0 ? cloak : i == 2 ? '#edbf98' : coat));
    c.strokeStyle = '#f8f6ee';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(46, -80);
    c.lineTo(138, -112);
    c.stroke();
    c.fillStyle = '#f8f6ee';
    c.fillRect(44, -88, 4, 16);
    c.restore();
  }
  c.fillStyle = '#1b1413';
  c.fillRect(0, 324, 300, 126);
  c.save();
  c.translate(150, 58);
  c.rotate(-0.045);
  writeLine(c, 'Scaramouche', 4, "italic 900 52px Georgia,'Times New Roman',serif", '#1b1413', 2);
  writeLine(c, 'Scaramouche', 2, "italic 900 52px Georgia,'Times New Roman',serif", '#fffaf0', -1);
  c.restore();
  writeLine(c, '– EVENTYREREN –', 354, '900 28px Arial,sans-serif', '#f2c230');
  writeLine(c, 'GÉRARD BARRAY', 386, '700 25px Arial,sans-serif', '#fffaf0');
  writeLine(c, 'MICHÈLE GIRARDON', 414, '700 25px Arial,sans-serif', '#fffaf0');
  writeLine(c, 'DYALISCOPE · FARGER', 437, '700 13px Arial,sans-serif', '#e2572b');
}
