/**
 * @file What belongs in a station of NSB about 1960: ticket window, notices, posters, clocks and telephones.
 *
 * No photo from inside the stations at Skoppum, Borre or Horten has been found. The rooms follow the plans, and the
 * things follow four photos of Kjelsås station from 1950 (Mittet, Nasjonalbiblioteket, public domain). They are black
 * and white, so the colours are assumed.
 */
import { signTexture } from '../core/building-parts.js';
import { indoorPaint } from '../core/indoor-light.js';
import { canvasTexture, standardMaterial } from '../core/materials.js';
import { norwegianTime } from '../core/norwegian-time.js';
import { printedTime } from '../railway/departure-board.js';
import { addWallClock } from '../railway/station-clock.js';
import { hangPicture, placeChair, placeShelves, placeTable, standHere } from './furniture.js';

/** Colours inside the stations: panels, walls above them, frames and doors, and the heights. */
export const STATION_LOOK = {
  panel: '#6d4c32',
  paint: '#ddd3b4',
  trim: '#4c3120',
  door: '#53331f',
  dado: 1.3,
  height: 3.4,
};

/** The pictures that several stations share, made on first use. */
const prints = {};

/**
 * A picture that is drawn once.
 *
 * @param {string} name - name of the picture
 * @param {function(): THREE.Texture} make - draws it
 */
function printOnce(name, make) {
  return (prints[name] ??= make());
}

/**
 * Tiles of 20 cm on the floor, in two colours. The picture covers one square metre.
 */
export function tiledFloor() {
  return printOnce('tiles', () => {
    const map = canvasTexture(320, 320, (c) => {
      for (let i = 0; i < 25; i++) {
        const [x, y] = [i % 5, Math.floor(i / 5)];
        c.fillStyle = ['#a4917a', '#9d8a73', '#a89680', '#99866f'][(x * 3 + y * 7) % 4];
        c.fillRect(x * 64, y * 64, 64, 64);
      }
      c.fillStyle = '#6b5c4b';
      for (let i = 0; i < 5; i++) {
        c.fillRect(i * 64, 0, 3, 320);
        c.fillRect(0, i * 64, 320, 3);
      }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return map;
  });
}

/**
 * A plain travel poster, drawn for the model: hills, a fjord or a train, and one word.
 *
 * @param {string} word - text on the poster
 * @param {string[]} colours - sky, hills, foreground and letters
 */
function posterTexture(word, [sky, hills, ground, letters]) {
  return printOnce(`poster ${word}`, () =>
    canvasTexture(360, 512, (c, w, h) => {
      c.fillStyle = sky;
      c.fillRect(0, 0, w, h);
      c.fillStyle = hills;
      c.beginPath();
      c.moveTo(0, h * 0.5);
      for (const [x, y] of [
        [0.18, 0.3],
        [0.34, 0.44],
        [0.58, 0.22],
        [0.8, 0.42],
        [1, 0.34],
        [1, 1],
        [0, 1],
      ])
        c.lineTo(x * w, y * h);
      c.fill();
      c.fillStyle = ground;
      c.beginPath();
      c.moveTo(0, h * 0.72);
      c.quadraticCurveTo(w * 0.5, h * 0.56, w, h * 0.68);
      c.lineTo(w, h);
      c.lineTo(0, h);
      c.fill();
      c.fillStyle = letters;
      c.textAlign = 'center';
      c.font = '700 74px Arial,sans-serif';
      c.fillText(word, w / 2, h * 0.93, w * 0.86);
    }),
  );
}

/** The posters: word and colours. */
const POSTERS = [
  ['VESTFOLD', ['#bcd0d6', '#5f7f78', '#d9b25f', '#23323a']],
  ['REIS MED TOG', ['#e4d6ac', '#8d5a43', '#31505c', '#f3ecd8']],
  ['NORGE', ['#d9e2dc', '#41627c', '#28424f', '#f3ecd8']],
];

/**
 * Hangs up a travel poster.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} number - which poster
 */
export function hangPoster(house, X, Z, turn, number) {
  const map = posterTexture(...POSTERS[number % POSTERS.length]);
  hangPicture(house, X, Z, turn, map, { width: 0.62, height: 0.88, y: 1.5, frame: '#2e2119' });
}

/**
 * A black board with printed notices.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 */
export function hangNotices(house, X, Z, turn) {
  const map = printOnce('notices', () =>
    canvasTexture(768, 512, (c, w, h) => {
      c.fillStyle = '#1e1d1b';
      c.fillRect(0, 0, w, h);
      for (const [x, y, wide, high, title, lines] of [
        [26, 30, 210, 300, 'Rutetider', 13],
        [262, 24, 470, 150, 'BILLETTKJØP', 3],
        [262, 196, 470, 180, 'Skistaver i kupeen', 4],
        [262, 398, 226, 92, 'Reisegods', 2],
        [512, 398, 220, 92, 'Hittegods', 2],
      ]) {
        c.fillStyle = '#ece4cc';
        c.fillRect(x, y, wide, high);
        c.fillStyle = '#22201c';
        c.textAlign = 'center';
        c.font = '700 34px Arial,sans-serif';
        c.fillText(title, x + wide / 2, y + 42, wide - 20);
        for (let i = 0; i < lines; i++) c.fillRect(x + 18, y + 62 + i * 17, wide - 36 - ((i * 37) % 60), 4);
      }
    }),
  );
  hangPicture(house, X, Z, turn, map, { width: 1.2, height: 0.8, y: 1.45, frame: '#2e2119' });
}

/**
 * A small sign over a door or a window, such as "Billetter".
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {string} text - text on the sign
 * @param {number} [y] - height of its lower edge
 */
export function hangRoomSign(house, X, Z, turn, text, y = 2.5) {
  const map = printOnce(`sign ${text}`, () =>
    signTexture(text, '#efe9d6', '#1d1c1a', 512, 96, '600 58px Arial,sans-serif', '#1d1c1a'),
  );
  hangPicture(house, X, Z, turn, map, { width: 0.85, height: 0.16, y });
}

/**
 * The ticket window: a shelf on both sides, shutters that stand open, and a hatch with bars.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - the middle of the opening in the wall
 * @param {number} Z - the middle of the opening in the wall
 * @param {number} turn - radians; the public stands at +Z
 */
export function fitTicketWindow(house, X, Z, turn) {
  const wood = indoorPaint(house.name, '#53331f');
  const brass = indoorPaint(house.name, '#a98f56', { metalness: 0.6, roughness: 0.4 });
  const { box, at } = standHere(house, X, Z, turn);
  box(1.35, 0.045, 0.34, wood, 0, 1.03, 0.2);
  box(1.35, 0.045, 0.3, wood, 0, 1.03, -0.18);
  for (const e of [-1, 1]) box(0.03, 0.82, 0.42, wood, e * 0.62, 1.1, 0.28);
  for (const u of [-0.15, 0, 0.15]) box(0.012, 0.5, 0.012, brass, u, 1.45, 0);
  box(1.1, 0.03, 0.03, wood, 0, 1.44, 0);
  for (const u of [-0.24, 0.24]) box(0.04, 0.85, 0.04, wood, u, 1.08, 0);
  hangRoomSign(house, ...at(0, 0.1), turn, 'Billetter', 2.12);
}

/**
 * The office of the station master: desk, telephones, tickets, pigeonholes and a clock.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - where the desk stands
 * @param {number} Z - where the desk stands
 * @param {number} turn - radians; the one who works there looks towards +Z
 */
export function furnishOffice(house, X, Z, turn) {
  const { at, box } = standHere(house, X, Z, turn);
  placeTable(house, X, Z, turn, [1.7, 0.75, 0.78], { hasDrawers: true });
  placeChair(house, ...at(0, -0.65), turn, { hasArms: true });
  const black = indoorPaint(house.name, '#191919', { roughness: 0.3 });
  for (const u of [-0.6, -0.3]) {
    box(0.2, 0.09, 0.16, black, u, 0.78, 0.15);
    box(0.26, 0.04, 0.05, black, u, 0.89, 0.15);
  }
  const paper = indoorPaint(house.name, '#e6dfc8');
  box(0.3, 0.03, 0.22, paper, 0.12, 0.78, -0.05);
  box(0.34, 0.05, 0.26, indoorPaint(house.name, '#4f5c4a'), 0.6, 0.78, 0.08);
  // the press that stamps the date on the tickets
  const iron = indoorPaint(house.name, '#2b3530', { metalness: 0.5, roughness: 0.4 });
  box(0.12, 0.2, 0.18, iron, 0.36, 0.78, 0.2);
  box(0.04, 0.05, 0.26, iron, 0.36, 0.97, 0.12);
}

/**
 * The rack with the printed tickets, in rows by where they are to.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 */
export function hangTicketRack(house, X, Z, turn) {
  placeShelves(house, X, Z, turn, [0.95, 1.05, 0.12], {
    columns: 12,
    rows: 7,
    y: 1.25,
    papers: ['#c9b27a', '#b9705a', '#8fa3a0', '#d8d0b8'],
  });
}

/**
 * A clock on the wall that shows the real time.
 *
 * @param {Object} house - from createOpenHouse
 * @param {number} X - on the wall
 * @param {number} Z - on the wall
 * @param {number} turn - radians
 * @param {number} [y] - height of its middle
 */
export function hangClock(house, X, Z, turn, y = 2.75) {
  const { at } = standHere(house, X, Z, turn);
  const [x, z] = at(0, 0.05);
  addWallClock(house.inside, [x, y, z], turn);
}

/**
 * When a station is open: from the first train to the last, as in the 1920s. No hours from 1960 have been found.
 *
 * @param {number} from - hours after midnight
 * @param {number} to - hours after midnight
 */
export function openingHours(from, to) {
  const text = `${printedTime(from * 3600)} til ${printedTime(to * 3600)}`;
  return {
    isOpen: () => norwegianTime() > from * 3600 && norwegianTime() < to * 3600,
    message: `Stasjonen er stengt. Den er åpen fra ${text}.`,
    /** Hangs the hours beside a door outside: on the wall, turned as the picture. */
    hangSign: (house, X, Z, turn) => {
      const map = canvasTexture(384, 256, (c, w, h) => {
        c.fillStyle = '#efe9d8';
        c.fillRect(0, 0, w, h);
        c.fillStyle = c.strokeStyle = '#1d1c1a';
        c.lineWidth = 8;
        c.strokeRect(10, 10, w - 20, h - 20);
        c.textAlign = 'center';
        c.font = '700 46px Arial,sans-serif';
        c.fillText('Ekspedisjonen', w / 2, 84, w - 50);
        c.fillText('er åpen', w / 2, 138, w - 50);
        c.fillText(text, w / 2, 204, w - 50);
      });
      house.outer.add(new THREE.PlaneGeometry(0.42, 0.28), standardMaterial({ map }), X, 1.75, Z, 0, turn);
    },
  };
}
