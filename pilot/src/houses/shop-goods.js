/**
 * @file More kinds of goods for the shop windows: meat, hardware, shoes, cakes, yarn, furniture and electrical goods,
 * and the window of an office.
 * What lay in each window is assumed from what the shop sold.
 */

/** Width of the picture of a window, in pixels. */
const ACROSS = 512;

/** Colours of yarn, tins of paint and cloth. */
const DYES = ['#a8372e', '#d6b24c', '#3c6a86', '#e4dcc8', '#5c7a48', '#c46f3a', '#7a4a66', '#2f3d52'];

/**
 * Shelves across the window.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the window
 * @param {number[]} floors - pixels from the top
 * @param {string} colour - of the wood
 */
function drawShelves(c, floors, colour) {
  c.fillStyle = colour;
  for (const floor of floors) c.fillRect(0, floor, ACROSS, 8);
}

/**
 * A round or oval shape.
 *
 * @param {CanvasRenderingContext2D} c - the picture of the window
 * @param {string} colour - of the shape
 * @param {number[]} shape - middle, half width and half height
 */
function drawOval(c, colour, [x, y, rx, ry = rx]) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

/** How each kind of goods is drawn, with the picture and a function that gives numbers in 0..1. */
export const SHOP_GOODS = {
  // hams and sausages on a rail, and dishes on a white counter
  meat(c, random) {
    c.fillStyle = '#e8e6de';
    c.fillRect(0, 250, ACROSS, 70);
    c.fillStyle = '#9a9c9c';
    c.fillRect(0, 60, ACROSS, 6);
    for (let x = 30; x < ACROSS - 20; x += 40 + random() * 16) {
      const long = 60 + random() * 50;
      if (random() < 0.45) drawOval(c, '#a35a45', [x, 70 + long / 2, 17, long / 2]);
      else for (const side of [-6, 5]) drawOval(c, '#8a3428', [x + side, 68 + long / 2, 5, long / 2]);
    }
    for (let x = 36; x < ACROSS; x += 74) {
      drawOval(c, '#f4f2ea', [x, 252, 30, 9]);
      drawOval(c, random() < 0.5 ? '#b5473c' : '#c98a74', [x, 246, 22, 9]);
    }
  },
  // tins of paint in stacks, with spades and rakes behind
  hardware(c, random) {
    for (let x = 24; x < ACROSS; x += 52) {
      c.fillStyle = '#8a6b45';
      c.fillRect(x, 60, 5, 170);
      c.fillStyle = '#6f7678';
      c.fillRect(x - 11, 48, 27, 36);
    }
    drawShelves(c, [236, 312], '#8d7a5c');
    for (const floor of [236, 312])
      for (let x = 12; x < ACROSS - 30; x += 40) {
        c.fillStyle = '#b9bbb8';
        c.fillRect(x, floor - 44, 30, 44);
        c.fillStyle = DYES[Math.floor(random() * DYES.length)];
        c.fillRect(x, floor - 34, 30, 24);
      }
  },
  // pairs of shoes on glass shelves
  shoes(c, random) {
    drawShelves(c, [130, 214, 298], '#a9b0ac');
    for (const floor of [130, 214, 298])
      for (let x = 16; x < ACROSS - 50; x += 58) {
        c.fillStyle = ['#2b2320', '#6a4028', '#8c2f2a', '#d8cdb6'][Math.floor(random() * 4)];
        for (const step of [0, 14]) {
          c.fillRect(x + step, floor - 12, 34, 9);
          c.fillRect(x + step, floor - 26, 13, 16);
        }
      }
  },
  // cream cakes, loaves and boxes of chocolate
  cakes(c, random) {
    drawShelves(c, [190, 300], '#e2dccb');
    for (let x = 44; x < ACROSS; x += 84) {
      drawOval(c, '#f1ead8', [x, 180, 32, 10]);
      c.fillStyle = random() < 0.5 ? '#efe2c2' : '#7b4a30';
      c.fillRect(x - 24, 146, 48, 32);
      for (let i = -2; i < 3; i++) drawOval(c, '#b5342f', [x + i * 10, 144, 4]);
      drawOval(c, '#b57a3c', [x - 14, 288, 26, 13]);
    }
  },
  // skeins of yarn in pigeonholes, and an embroidered cloth
  yarn(c, random) {
    for (let y = 60; y < 300; y += 48)
      for (let x = 8; x < ACROSS - 150; x += 44) {
        c.fillStyle = '#6d5a42';
        c.fillRect(x, y, 41, 45);
        const dye = DYES[Math.floor(random() * DYES.length)];
        for (const [u, v] of [
          [12, 32],
          [28, 32],
          [20, 18],
        ])
          drawOval(c, dye, [x + u, y + v, 9, 8]);
      }
    c.fillStyle = '#ece6d6';
    c.fillRect(ACROSS - 130, 90, 110, 200);
    for (let y = 110; y < 280; y += 26) drawOval(c, '#a8372e', [ACROSS - 75, y, 7]);
  },
  // an armchair, a floor lamp and a small table
  furniture(c) {
    for (const [x, colour] of [
      [70, '#5c7a48'],
      [320, '#a5573a'],
    ]) {
      c.fillStyle = colour;
      c.fillRect(x, 150, 92, 100);
      c.fillRect(x - 16, 204, 124, 52);
      c.fillStyle = '#5a3d26';
      for (const leg of [-8, 92]) c.fillRect(x + leg, 256, 7, 44);
      c.fillRect(x + 150, 90, 5, 210);
      drawOval(c, '#ead9a4', [x + 152, 88, 30, 22]);
      c.fillRect(x + 118, 236, 64, 7);
    }
  },
  // wireless sets, lamps and cookers
  electrical(c, random) {
    drawShelves(c, [196, 304], '#9a8360');
    for (let x = 40; x < ACROSS; x += 70)
      drawOval(c, ['#f0e2b6', '#d8745a', '#e9e6dc'][Math.floor(random() * 3)], [x, 64, 20, 14]);
    for (const floor of [196, 304])
      for (let x = 14; x < ACROSS - 90; x += 104) {
        const isCooker = random() < 0.35;
        c.fillStyle = isCooker ? '#eceae2' : '#7a4a2a';
        c.fillRect(x, floor - 62, 84, 62);
        c.fillStyle = isCooker ? '#3a3b3c' : '#d8c592';
        c.fillRect(x + 9, floor - 52, 42, 34);
        drawOval(c, '#e6d9b0', [x + 67, floor - 34, 7]);
      }
  },
  // an office: thin curtains, a counter with a lamp, and a plant in a pot
  office(c) {
    c.fillStyle = 'rgba(226,220,200,.5)';
    for (let x = 0; x < ACROSS; x += 26) if (x < 150 || x > 350) c.fillRect(x, 0, 19, 306);
    c.fillStyle = '#7d5f3f';
    c.fillRect(0, 236, ACROSS, 70);
    c.fillStyle = '#cdb98c';
    c.fillRect(0, 226, ACROSS, 12);
    c.fillStyle = '#2f3a36';
    c.fillRect(222, 168, 6, 58);
    drawOval(c, '#e3d6a2', [225, 166, 30, 14]);
    for (const [x, y] of [
      [300, 176],
      [318, 162],
      [336, 180],
      [316, 190],
    ])
      drawOval(c, '#4c6b3c', [x, y, 16, 24]);
    c.fillStyle = '#9a5236';
    c.fillRect(300, 200, 34, 26);
  },
};
