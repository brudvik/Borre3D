/**
 * @file The boards with the train times at Skoppum, Borre and Horten.
 */
import { signTexture } from '../core/building-parts.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { addMesh } from '../core/meshes.js';
import { scene } from '../core/stage.js';
import { RUNS } from './departures.js';

/**
 * The boards: name of the station, its number on the line, the place (metres east and north), height of the lower
 * edge above sea level, and the direction the board faces in radians.
 */
const BOARDS = [
  // on the wall of the low wing, towards the Horten line
  ['SKOPPUM', 0, -2604.75, 1161.3, 41.2, -0.112],
  // on the wall towards the platform
  ['BORRE', 2, 222.5, 186.45, 28.05, 0.15 + Math.PI / 2],
  ['HORTEN', 5, 1762.79, 3186.93, 4.25, 1.195 - Math.PI / 2],
];

/** Number of Horten among the stops of the train. */
const HORTEN = 5;

/** Width and height of a board in metres. */
const SIZE = [1.05, 1.5];

/**
 * A time as it was printed: hours and minutes with a point between.
 *
 * @param {number} seconds - seconds after midnight
 */
export function printedTime(seconds) {
  const minutes = Math.round(seconds / 60);
  return `${Math.floor(minutes / 60)}.${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * The lines of one half of the sheet: the time at this station, and at the three stations.
 *
 * @param {number} station - number of the station on the line
 * @param {number} direction - 1 towards Horten
 * @returns {{horten: string, here: string, borre: string, skoppum: string, days: string, isKnown: boolean}[]}
 */
export function linesAt(station, direction) {
  return RUNS.filter((run) => run.direction == direction && run.departures[station] !== null)
    .sort((a, b) => a.departures[station] - b.departures[station])
    .map((run) => ({
      horten: printedTime(run.departures[HORTEN]),
      here: printedTime(run.departures[station]),
      borre: run.departures[2] === null ? '–' : printedTime(run.departures[2]),
      skoppum: printedTime(run.departures[0]),
      days: run.days,
      isKnown: run.known && station == 0,
    }));
}

/**
 * What a sheet shows: the headings of the halves with their middle, where they are divided, the headings of the columns
 * with their middle, and the text in each column for a line.
 *
 * @param {number} station - number of the station on the line
 */
function sheetPlan(station) {
  if (station == HORTEN)
    return {
      divide: 0.7,
      halves: [
        ['Fra Horten', 0.36],
        ['Til Horten', 0.84],
      ],
      columns: [
        ['går herfra', 0.13, -1, (line) => [line.horten, line.days, true]],
        ['Borre', 0.35, -1, (line) => [line.borre, '', false]],
        ['Skoppum', 0.55, -1, (line) => [line.skoppum, '', false]],
        ['er her', 0.83, 1, (line) => [line.horten, line.days, false]],
      ],
    };
  return {
    divide: 0.44,
    halves: [
      ['Til Horten', 0.24],
      ['Fra Horten', 0.7],
    ],
    columns: [
      ['går herfra', 0.24, 1, (line) => [line.here, line.days, line.isKnown]],
      ['går fra Horten', 0.58, -1, (line) => [line.horten, line.days, true]],
      ['er her', 0.82, -1, (line) => [line.here, '', line.isKnown]],
    ],
  };
}

/**
 * Draws the printed sheet.
 *
 * @param {string} name - name of the station
 * @param {number} station - number of the station on the line
 */
function sheetTexture(name, station) {
  const { divide, halves, columns } = sheetPlan(station);
  return canvasTexture(1024, 1462, (c, w, h) => {
    c.fillStyle = '#efe8d2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#1c1a17';
    c.textAlign = 'center';
    const write = (style, text, x, y) => {
      c.font = `${style} Georgia,serif`;
      c.fillText(text, x, y, w - 80);
    };
    write('700 60px', 'NORGES STATSBANER', w / 2, 92);
    write('700 116px', name, w / 2, 212);
    write('42px', 'Horten – Borre – Skoppum fra 29. mai 1960', w / 2, 278);
    const [top, bottom, middle] = [306, h - 190, w * divide];
    c.lineWidth = 5;
    c.strokeRect(36, top, w - 72, bottom - top);
    c.beginPath();
    for (const [x0, y0, x1, y1] of [
      [middle, top, middle, bottom],
      [36, top + 140, w - 36, top + 140],
    ]) {
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
    }
    c.stroke();
    for (const [text, x] of halves) write('700 50px', text, w * x, top + 58);
    for (const [heading, x, direction, read] of columns) {
      write('38px', heading, w * x, top + 116);
      linesAt(station, direction).forEach((line, k) => {
        const [text, days, isKnown] = read(line);
        const y = top + 140 + 66 * (k + 0.86);
        write(`${isKnown ? '700' : 'italic'} 54px`, text, w * x, y);
        if (days) write('700 34px', days, w * x + 82, y - 14);
      });
    }
    write('34px', 'a hverdager    b søn- og helligdager', w / 2, h - 138);
    write('34px', 'Uthevet: trykt i Gjengangeren 1958–1960.', w / 2, h - 88);
    write('italic 34px', 'Kursiv: anslått etter kjøretiden.', w / 2, h - 40);
  });
}

/**
 * Hangs up the boards.
 */
export function buildDepartureBoards() {
  const frame = paint('#4a3423', { kind: 1 });
  const heading = signTexture('TOGTIDER', '#2d3a34', '#efe8d2', 512, 80, '700 58px Arial,sans-serif', '');
  for (const [name, station, x, y, z, facing] of BOARDS) {
    const board = new THREE.Group();
    const [width, height] = SIZE;
    const add = (geometry, material, Y, Z) => {
      const mesh = addMesh(geometry, material);
      mesh.position.set(0, Y, Z);
      board.add(mesh);
    };
    add(new THREE.BoxGeometry(width + 0.12, height + 0.3, 0.05), frame, height / 2 + 0.08, 0);
    const sheet = standardMaterial({ map: sheetTexture(name, station) });
    add(new THREE.PlaneGeometry(width, height), sheet, height / 2, 0.03);
    add(new THREE.PlaneGeometry(width, 0.16), standardMaterial({ map: heading }), height + 0.12, 0.03);
    board.position.set(x, z, -y);
    board.rotation.y = facing + Math.PI / 2;
    scene.add(board);
  }
}
