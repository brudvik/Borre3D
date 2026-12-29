/**
 * @file The bus stops: a pole with a sign, and a board with the times. How they looked here is not known.
 */
import { createBuilder } from '../core/builder.js';
import { canvasTexture, paint, standardMaterial } from '../core/materials.js';
import { obstacles } from '../core/meshes.js';
import { groundHeight } from '../core/terrain.js';
import { printedTime } from '../railway/departure-board.js';
import { BUS_STOPS } from './bus-line.js';
import { BUS_MINUTES, BUS_RUNS } from './bus-timetable.js';

/** Metres from the middle of the bus to the pole: forward, and to the right. */
const POLE = { along: 3.1, across: 2.15 };

/** At the stations, the pole stands further from the bus, so that people have room. */
const STATION_POLE = 2.7;

/** Metres from the middle of the pole to the face of the sign, clear of the pole. */
const PLATE = 0.048;

/**
 * The sign on top of the pole.
 */
function stopSign() {
  const map = canvasTexture(256, 256, (c) => {
    c.fillStyle = '#e9e4d2';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#24517a';
    c.fillRect(0, 0, 256, 74);
    c.fillRect(0, 216, 256, 40);
    c.textAlign = 'center';
    c.fillStyle = '#e9e4d2';
    c.font = '700 62px Arial,sans-serif';
    c.fillText('NSB', 128, 60);
    c.fillStyle = '#1d1c1a';
    c.font = '700 48px Arial,sans-serif';
    c.fillText('RUTEBIL', 128, 134, 230);
    c.font = '600 38px Arial,sans-serif';
    c.fillText('Holdeplass', 128, 188, 230);
  });
  return standardMaterial({ map, roughness: 0.6 });
}

/**
 * The printed sheet, with the times that were in the paper in bold and the estimated ones in italics.
 */
function busSheet() {
  const map = canvasTexture(768, 1024, (c, w, h) => {
    c.fillStyle = '#efe8d2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = c.strokeStyle = '#1c1a17';
    c.textAlign = 'center';
    const write = (style, text, x, y, width = w - 60) => {
      c.font = `${style} Georgia,serif`;
      c.fillText(text, x, y, width);
    };
    write('700 46px', 'NORGES STATSBANER', w / 2, 62);
    write('700 64px', 'Horten – Skoppum', w / 2, 136);
    write('32px', 'Rutebil fra 29. mai 1960', w / 2, 184);
    c.lineWidth = 4;
    const table = (title, top, columns, times) => {
      c.strokeRect(28, top, w - 56, 340);
      write('700 34px', title, w / 2, top + 40);
      columns.forEach((name, k) => write('28px', name, w * (0.2 + 0.3 * k), top + 78));
      BUS_RUNS.forEach((run, i) =>
        times(run).forEach(([seconds, isPrinted], k) => {
          const [x, y] = [w * (0.2 + 0.3 * k), top + 118 + i * 41];
          write(`${isPrinted ? '700' : 'italic'} 38px`, printedTime(seconds), x, y);
          if (run.days && !k) write('700 26px', run.days, x + 56, y - 10);
        }),
      );
    };
    const { village, whole } = BUS_MINUTES;
    table('Fra Horten', 206, ['Horten', 'Kirkebakken', 'Skoppum'], ({ horten }) => [
      [horten, true],
      [horten + village * 60, false],
      [horten + whole * 60, false],
    ]);
    table('Fra Skoppum', 562, ['Skoppum', 'Kirkebakken', 'Horten'], ({ skoppum }) => [
      [skoppum, false],
      [skoppum + (whole - village) * 60, false],
      [skoppum + whole * 60, false],
    ]);
    write('28px', 'a hverdager', w / 2, 938);
    write('26px', 'Uthevet: trykt i Gjengangeren 25. mai 1960. Kursiv: anslått.', w / 2, 980);
  });
  return standardMaterial({ map, roughness: 0.8 });
}

/**
 * Puts up a pole at every stop.
 *
 * @param {{route: Object, stops: number[]}} line - from createBusLine
 */
export function buildBusStops({ route, stops }) {
  const [sign, sheet] = [stopSign(), busSheet()];
  const post = paint('#4f5a5c', { metalness: 0.3 });
  const wood = paint('#4a3423');
  stops.forEach((distance, i) => {
    const [a, b] = [route.points[Math.round(distance) - 2], route.points[Math.round(distance) + 2]];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const across = BUS_STOPS[i].isEnd ? STATION_POLE : POLE.across;
    const [px, py] = route.points[Math.round(distance)];
    const x = px + cos * POLE.along + sin * across;
    const y = py + sin * POLE.along - cos * across;
    // the signs face those who come walking along the road
    const build = createBuilder(x, y, groundHeight(x, y), angle);
    build.add(new THREE.CylinderGeometry(0.03, 0.035, 2.7, 10), post, 0, 1.3, 0);
    build.add(new THREE.SphereGeometry(0.035, 10, 6), post, 0, 2.66, 0);
    // a case of wood around the pole, with a little roof, holds the times
    build.box(0.1, 0.74, 0.57, wood, 0, 1.15, 0);
    build.box(0.2, 0.025, 0.65, wood, 0, 1.89, 0);
    for (const y0 of [2.24, 2.53]) build.box(0.07, 0.03, 0.09, post, 0, y0, 0);
    for (const side of [-1, 1]) {
      // one plate on each side of the pole, held together by two clamps
      build.box(0.012, 0.47, 0.47, post, side * (PLATE - 0.007), 2.165, 0);
      build.add(new THREE.PlaneGeometry(0.45, 0.45), sign, side * PLATE, 2.4, 0, 0, (side * Math.PI) / 2);
      build.add(new THREE.PlaneGeometry(0.5, 0.667), sheet, side * 0.052, 1.52, 0, 0, (side * Math.PI) / 2);
    }
    build.finish();
    obstacles.push([x, y, angle, 0.15, 0.3]);
  });
}
