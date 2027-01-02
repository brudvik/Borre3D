/**
 * @file The front of Preus Foto in Storgata 44 (HORTEN-180): a case of varnished boards with slanting posts, striped
 * curtains, portraits in the windows, and banners and boxes from Kodak. The house itself is built from its file.
 *
 * It follows a colour photo. That is said to be from 1956, but the banners are for the Kodak Instamatic, which came in
 * 1963. The portraits are only shapes, and show nobody.
 */
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { drawingBoard } from '../houses/front-board.js';
import { carveDormer } from './carved-gable.js';
import { startHouse } from './drawn-house.js';
import { PLAIN_PANE } from './phone-boxes.js';
import { dressPreusWindow, PREUS_CASE, preusInvitation } from './preus-windows.js';

/** The windows, from and to in metres from the left corner. */
const PREUS_WINDOWS = [
  [0.35, 3.05],
  [3.75, 4.5],
  [5.15, 7.25],
  [8.95, 11.1],
];

/** The door, in the same way. */
const PREUS_DOOR = [7.65, 8.55];

/** Varnished boards, red in the sun. */
const PREUS_BOARDS = paint('#8a3f22', { kind: 1, roughness: 0.45 });

/** The same boards on edges and posts, which are lighter. */
const PREUS_POSTS = paint('#a14f2a', { kind: 1, roughness: 0.4 });

/**
 * The white board above the windows. The names stand where the metres say.
 *
 * @param {number} long - metres
 * @param {Array[]} words - what it says, `ilford` or `preus`, and metres from the left to where it begins
 */
function preusSign(long, words) {
  const scale = 180;
  const map = canvasTexture(Math.round(long * scale), 126, (c, wide, high) => {
    c.fillStyle = '#e9e7df';
    c.fillRect(0, 0, wide, high);
    c.textBaseline = 'alphabetic';
    for (const [name, at] of words) {
      const x = at * scale;
      if (name == 'ilford') {
        c.fillStyle = '#1f5a50';
        c.font = '900 92px "Arial Narrow",Arial,sans-serif';
        c.fillText('ILFORD', x, 98, 262);
        c.fillStyle = '#b3202c';
        c.font = 'italic 700 78px "Segoe Script","Brush Script MT",cursive';
        c.fillText('film', x + 276, 88, 140);
        continue;
      }
      c.fillStyle = '#1f5a50';
      c.font = '900 50px "Arial Narrow",Arial,sans-serif';
      c.fillText('PREUS', x, 62, 130);
      c.fillStyle = '#b3202c';
      c.fillRect(x, 70, 250, 7);
      c.font = '800 56px Arial,sans-serif';
      c.fillText('oto', x + 160, 118, 92);
      // the tall f, whose crossbar is the line
      c.strokeStyle = '#b3202c';
      c.lineWidth = 11;
      c.beginPath();
      c.moveTo(x + 146, 120);
      c.lineTo(x + 146, 34);
      c.arc(x + 172, 34, 26, Math.PI, Math.PI * 1.95);
      c.stroke();
    }
  });
  return standardMaterial({ map, roughness: 0.4 });
}

/** A plate that hangs in the air or stands on the ground: yellow, with red and dark words. */
const kodakPlate = (lines, [wide, high], ground = '#e7a51c') =>
  standardMaterial({
    ...{ roughness: 0.55, side: 2 },
    map: canvasTexture(wide, high, (c) => {
      c.fillStyle = ground;
      c.fillRect(0, 0, wide, high);
      c.textAlign = 'center';
      for (const [text, size, colour, y] of lines) {
        c.fillStyle = colour;
        c.font = `800 ${size}px Arial,sans-serif`;
        c.fillText(text, wide / 2, y, wide - 12);
      }
    }),
  });

/**
 * The case of boards: what is below and above the windows, and the posts, which are broad at the top.
 *
 * @param {Object} board - from drawingBoard
 */
function raisePreusCase({ house, box, point, long }) {
  const { sill, head, top, out } = PREUS_CASE;
  const [doorFrom, doorTo] = PREUS_DOOR;
  for (const [from, to] of [
    [0.05, doorFrom],
    [doorTo, long - 0.05],
  ])
    box(from, to, -0.25, sill, out, PREUS_BOARDS, out / 2);
  box(0, long + 0.03, head, top, out + 0.08, PREUS_BOARDS, out / 2 + 0.04);
  box(-0.03, long + 0.06, top, top + 0.05, out + 0.16, PREUS_POSTS, out / 2 + 0.06);
  const edges = [...PREUS_WINDOWS, PREUS_DOOR].sort(([a], [b]) => a - b);
  const posts = [0.04, ...edges.flat(), long - 0.04];
  for (let i = 0; i < posts.length; i += 2) {
    const [from, to] = [posts[i], posts[i + 1]];
    const narrow = Math.min(0.12, (to - from) * 0.22);
    const shape = [
      [from, head],
      [from + (i ? narrow : 0), sill - 0.02],
      [to - (i < posts.length - 2 ? narrow : 0), sill - 0.02],
      [to, head],
    ];
    house.build.face(PREUS_POSTS, ...shape.map(([at, high]) => point(at, high, out + 0.02)));
    for (const edge of [shape.slice(0, 2), shape.slice(2)]) {
      const [[a, high], [b, low]] = edge;
      const [back, front] = [0.02, out + 0.02];
      const corners = [
        [a, high, back],
        [b, low, back],
        [b, low, front],
        [a, high, front],
      ];
      house.build.face(PREUS_BOARDS, ...corners.map((corner) => point(...corner)));
      house.build.face(PREUS_BOARDS, ...corners.reverse().map((corner) => point(...corner)));
    }
  }
}

/**
 * The door with its tall pane, the thermometer on the post, the banners and the box on the pavement.
 *
 * @param {Object} board - from drawingBoard
 */
function dressPreusDoor({ house, box, point, pavement, turn }) {
  const { head, out } = PREUS_CASE;
  const [from, to] = PREUS_DOOR;
  const { build } = house;
  const wood = paint('#a8602f', { kind: 1, roughness: 0.4 });
  box(from, to, 0.02, head, 0.03, paint('#1d1f1e'), 0.05);
  for (const edge of [from, to - 0.11]) box(edge, edge + 0.11, 0.1, 2.15, 0.05, wood, 0.14);
  for (const [low, high] of [
    [0.1, 0.42],
    [2.04, 2.15],
  ])
    box(from, to, low, high, 0.05, wood, 0.14);
  box(from + 0.1, to - 0.1, 0.42, 2.05, 0.01, PLAIN_PANE, 0.14);
  box(from, to, 2.18, head, 0.01, PLAIN_PANE, 0.14);
  box(from, to, -0.3, 0.1, out + 0.05, paint('#8f8c86', { kind: 5 }), out / 2);
  const brass = paint('#c9a14a', { metalness: 0.6, roughness: 0.35 });
  const [knobX, knobY, knobZ] = point(from + 0.06, 1.12, 0.19);
  build.add(new THREE.SphereGeometry(0.035, 12, 8), brass, knobX, knobY, knobZ);
  const hang = (material, [wide, high], at, Y, ahead, lean = 0) => {
    const [X, , Z] = point(at, 0, ahead);
    build.add(new THREE.PlaneGeometry(wide, high), material, X, Y, Z, lean, turn);
  };
  // the thermometer with the word FILM, on the post to the right of the door
  const gauge = canvasTexture(64, 320, (c) => {
    c.fillStyle = '#e7b21c';
    c.fillRect(0, 0, 64, 80);
    c.fillStyle = '#b81f2b';
    c.fillRect(0, 80, 64, 240);
    c.fillStyle = '#ffffff';
    c.fillRect(40, 64, 6, 170);
    for (let i = 0; i < 18; i++) c.fillRect(34, 68 + i * 9, 5, 2);
    c.font = '800 24px Arial,sans-serif';
    for (const [i, letter] of ['F', 'I', 'L', 'M'].entries()) c.fillText(letter, 8, 130 + i * 30);
  });
  hang(standardMaterial({ map: gauge, roughness: 0.3 }), [0.24, 1.2], to + 0.2, 1.85, out + 0.045);
  const banner = kodakPlate(
    [
      ['Kodak', 42, '#b81f2b', 44],
      ['INSTAMATIC', 19, '#33261a', 70],
      ['NYE', 46, '#b81f2b', 168],
    ],
    [128, 180],
  );
  for (const at of [6.75, 7.95]) hang(banner, [0.44, 0.6], at, 2.28, out + 0.2);
  box(6.3, 8.3, 2.585, 2.59, 0.006, paint('#3a3a38'), out + 0.2);
  // the box for a film, as tall as a child
  const low = pavement(7.1);
  const [X, , Z] = point(7.1, 0, out + 0.5);
  const film = standardMaterial({
    roughness: 0.5,
    map: canvasTexture(96, 224, (c) => {
      c.fillStyle = '#e7a51c';
      c.fillRect(0, 0, 96, 224);
      c.fillStyle = '#a81f2a';
      c.fillRect(30, 24, 36, 176);
      c.translate(48, 112);
      c.rotate(Math.PI / 2);
      c.fillStyle = '#f4efe2';
      c.font = '800 25px Arial,sans-serif';
      c.textAlign = 'center';
      c.fillText('Kodachrome II', 0, 9, 164);
    }),
  });
  const yellow = paint('#e7a51c', { roughness: 0.55 });
  build.box(0.36, 0.86, 0.2, yellow, X, low, Z, 0, turn + 0.2);
  const [faceX, , faceZ] = point(7.1 + 0.021, 0, out + 0.5 + 0.103);
  build.add(new THREE.PlaneGeometry(0.34, 0.84), film, faceX, low + 0.43, faceZ, 0, turn + 0.2);
}

/**
 * The stand for bicycles on the pavement: two feet of iron, and a frame that stands up from them.
 *
 * @param {Object} board - from drawingBoard
 */
function setPreusStand({ house, point, pavement, turn }) {
  const rust = paint('#7a5a42', { roughness: 0.85 });
  const low = pavement(2.6);
  const bar = (at, ahead, high, wide, tall, deep) => {
    const [X, , Z] = point(at, 0, ahead);
    house.build.box(wide, tall, deep, rust, X, low + high, Z, 0, turn);
  };
  for (const ahead of [1.25, 1.6]) bar(2.6, ahead, 0.02, 1.2, 0.04, 0.035);
  for (const at of [2.02, 2.6, 3.18]) bar(at, 1.425, 0.05, 0.03, 0.03, 0.42);
  for (const at of [2.35, 2.85]) bar(at, 1.425, 0.05, 0.03, 0.72, 0.03);
  bar(2.6, 1.425, 0.76, 0.62, 0.03, 0.03);
}

/**
 * The gate to the yard at the right corner: a pillar of granite, and two leaves of wrought iron.
 *
 * @param {Object} board - from drawingBoard
 */
function hangPreusGate({ house, box, point, pavement, long }) {
  const iron = paint('#4f625a', { roughness: 0.5 });
  const low = pavement(long + 1.5);
  for (const at of [long + 0.3, long + 3.5])
    box(at - 0.17, at + 0.17, low - 0.4, low + 1.55, 0.34, paint('#aaa79d', { kind: 5 }), -0.15);
  for (const [from, to] of [
    [long + 0.5, long + 1.88],
    [long + 1.92, long + 3.3],
  ]) {
    for (const high of [0.16, 0.62, 1.2]) box(from, to, low + high, low + high + 0.035, 0.02, iron, -0.15);
    for (const at of [from, to - 0.03]) box(at, at + 0.03, low + 0.05, low + 1.45, 0.03, iron, -0.15);
    const count = 9;
    for (let i = 1; i < count; i++) {
      const at = from + ((to - from) * i) / count;
      const high = 1.22 + Math.sin((i / count) * Math.PI) * 0.16;
      box(at - 0.008, at + 0.008, low + 0.18, low + high, 0.016, iron, -0.15);
      const [X, , Z] = point(at, 0, -0.15);
      house.build.add(new THREE.ConeGeometry(0.022, 0.08, 6), iron, X, low + high + 0.04, Z);
    }
  }
}

/** Builds the front. */
export function dressPreusFoto() {
  const house = startHouse('HORTEN-180');
  const board = drawingBoard(house, 'l-1');
  const { point, turn, long, pavement } = board;
  const { head, top, sill, out } = PREUS_CASE;
  carveDormer(house);
  raisePreusCase(board);
  PREUS_WINDOWS.forEach(([from, to], number) => dressPreusWindow(board, from, to, number));
  dressPreusDoor(board);
  hangPreusGate(board);
  setPreusStand(board);
  const hang = (wide, high, material, at, Y, ahead) => {
    const [X, height, Z] = point(at, Y, ahead);
    house.build.add(new THREE.PlaneGeometry(wide, high), material, X, height, Z, 0, turn);
  };
  const words = [
    ['ilford', 0.15],
    ['preus', 3.05],
    ['ilford', 5.1],
  ];
  // the pavement goes all the way to the wall, past the gate and the shoe shop
  for (let at = -4.3; at < long + 3.6; at++)
    board.box(
      at,
      at + 1,
      pavement(at + 0.5) - 0.3,
      pavement(at + 0.5),
      1.9,
      paint('#a5a39c', { kind: 5 }),
      0.95,
    );
  const signHigh = (head + top) / 2 + 0.03;
  // two bare fields where the sign ends
  const bare = paint('#b87a45', { kind: 1, roughness: 0.5 });
  for (const at of [0.25, 1.6])
    board.box(at, at + 1.2, signHigh - 0.33, signHigh + 0.33, 0.01, bare, out + 0.085);
  hang(8.2, 0.66, preusSign(8.2, words), long - 4.2, signHigh, out + 0.09);
  const [from, to] = PREUS_WINDOWS[3];
  hang(to - from - 0.3, 0.46, preusInvitation(), (from + to) / 2, sill + 0.27, out - 0.06);
  // the short side of the case, round the corner, with the same words
  const gable = drawingBoard(house, 'g-1');
  gable.box(0, 1.9, head, top, 0.34, PREUS_BOARDS, 0.17);
  gable.box(-0.05, 1.95, top, top + 0.05, 0.42, PREUS_POSTS, 0.19);
  const [X, , Z] = gable.point(0.95, 0, 0.35);
  const short = preusSign(2.36, [['ilford', 0.03]]);
  house.build.add(new THREE.PlaneGeometry(1.8, 0.66), short, X, signHigh, Z, 0, gable.turn);
}
