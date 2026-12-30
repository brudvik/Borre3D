/**
 * @file The compass strip at the top.
 */
import { byId } from '../core/helpers.js';
import { camera } from '../core/stage.js';
import { timeOfDay } from './time-of-day.js';
import { sharedUniforms, skyUniforms } from '../shading/uniforms.js';

/** The places on the compass strip and on the map: name, what it is called, metres east and metres north. */
export const COMPASS_PLACES = [
  ['kirken', 'Kirken', 84, -6],
  ['stasjon', 'Stasjonen', 223, 182],
  ['herred', 'Herredshuset', -260, -269],
  ['brygge', 'Steinbrygga', 560, -542],
  ['hauger', 'Borrehaugene', 740, 90],
  ['vann', 'Borrevannet', -900, 1500],
  ['gann', 'Gannestad', -345, -117],
  ['kryss', 'Krysset', -8, -22],
  ['skoppum', 'Skoppum', -2607, 1160],
  ['tveiten', 'Tveten', 441, 2015],
  ['horten', 'Horten stasjon', 1758, 3188],
  ['aasg', 'Åsgårdstrand', 330, -3700],
  ['bastoy', 'Bastøy', 3780, -480],
];

/** Canvas of the compass strip. */
const compassCanvas = byId('compass');

/** Drawing context of the compass strip. */
const compassContext = compassCanvas.getContext('2d');

/** What the strip showed last. It is redrawn only when this changes. */
let lastCompassKey = '';

/**
 * Draws the compass strip, if anything has changed.
 */
export function drawCompass() {
  const w = compassCanvas.clientWidth,
    h = compassCanvas.clientHeight,
    d = Math.min(2, devicePixelRatio);
  if (!w) return;
  const v = camera.getWorldDirection(new THREE.Vector3()),
    r = ((Math.atan2(v.x, -v.z) * 180) / Math.PI + 360) % 360,
    X = camera.position.x,
    Y = -camera.position.z,
    n = [r.toFixed(1), X.toFixed(0), Y.toFixed(0), w, h, (timeOfDay * 20) | 0].join();
  if (n == lastCompassKey) return;
  lastCompassKey = n;
  if ((compassCanvas.width != w * d) | 0 || (compassCanvas.height != h * d) | 0) {
    compassCanvas.width = (w * d) | 0;
    compassCanvas.height = (h * d) | 0;
  }
  const q = compassContext,
    F = w < 420 ? 110 : 150,
    px = w / F,
    middle = w / 2,
    pos = (g) => middle + (((g - r + 540) % 360) - 180) * px,
    fade = (x) => Math.max(0, Math.min(1, 1.15 - Math.abs(x - middle) / (w / 2)));
  q.setTransform(d, 0, 0, d, 0, 0);
  q.clearRect(0, 0, w, h);
  q.textAlign = 'center';
  q.textBaseline = 'alphabetic';
  const floor = h - 1;
  for (let g = Math.ceil((r - F / 2) / 5) * 5; g <= r + F / 2; g += 5) {
    const x = pos(g),
      G = ((g % 360) + 360) % 360,
      st = G % 45 == 0,
      isMinor = G % 15 == 0;
    q.globalAlpha = fade(x);
    q.fillStyle = '#f6f3ea';
    q.fillRect(
      x - (st ? 1 : 0.5),
      floor - (st ? 13 : isMinor ? 9 : 5),
      st ? 2 : 1,
      st ? 13 : isMinor ? 9 : 5,
    );
    if (st) {
      q.font = '600 ' + (G % 90 == 0 ? 16 : 13) + 'px "Segoe UI",system-ui,sans-serif';
      q.fillStyle = G == 0 ? '#ffd23f' : '#fff';
      q.fillText(['N', 'NØ', 'Ø', 'SØ', 'S', 'SV', 'V', 'NV'][G / 45], x, floor - 17);
    } else if (isMinor) {
      q.font = '12px "Segoe UI",system-ui,sans-serif';
      q.fillStyle = '#c9cfc6';
      q.fillText(G, x, floor - 14);
    }
  }
  // sun and moon
  const occupied = [];
  for (const [s, f, R0] of [
    [skyUniforms.sunDir.value, '#ffd23f', 5],
    [skyUniforms.moonDir.value, '#dfe5f2', 4],
  ])
    if (s.y > -0.01 && (f[1] == 'f' || sharedUniforms.daylight.value < 0.4)) {
      const x = pos((Math.atan2(s.x, -s.z) * 180) / Math.PI);
      if (x > 6 && x < w - 6) {
        q.globalAlpha = fade(x);
        q.fillStyle = f;
        q.beginPath();
        q.arc(x, 8, R0, 0, 7);
        q.fill();
        occupied.push([x, 12]);
      }
    }
  // places: nearest first, and only as many as there is room for
  q.font = '12px "Segoe UI",system-ui,sans-serif';
  for (const [, t, a, b, l] of COMPASS_PLACES.map((k) => [...k, Math.hypot(k[2] - X, k[3] - Y)]).sort(
    (p, s) => p[4] - s[4],
  )) {
    if (l < 25) continue;
    const x = pos((Math.atan2(a - X, b - Y) * 180) / Math.PI),
      s =
        t +
        ' ' +
        (l < 995 ? Math.round(l / 10) * 10 + ' m' : (l / 1000).toFixed(1).replace('.', ',') + ' km'),
      B = q.measureText(s).width / 2 + 7;
    if (x < B || x > w - B || occupied.some(([c, e]) => Math.abs(c - x) < e + B)) continue;
    occupied.push([x, B]);
    q.globalAlpha = fade(x) * 0.95;
    q.fillStyle = '#ffd23f';
    q.beginPath();
    q.moveTo(x, 19.5);
    q.lineTo(x - 3.5, 15.5);
    q.lineTo(x + 3.5, 15.5);
    q.fill();
    q.fillStyle = '#e9e6da';
    q.fillText(s, x, 12);
  }
  q.globalAlpha = 1;
  q.fillStyle = '#ffd23f';
  q.beginPath();
  q.moveTo(middle, floor - 15);
  q.lineTo(middle - 6, h);
  q.lineTo(middle + 6, h);
  q.fill();
  byId('heading').textContent =
    (Math.round(r) % 360) +
    '° ' +
    ['N', 'NNØ', 'NØ', 'ØNØ', 'Ø', 'ØSØ', 'SØ', 'SSØ', 'S', 'SSV', 'SV', 'VSV', 'V', 'VNV', 'NV', 'NNV'][
      Math.round(r / 22.5) % 16
    ];
}
