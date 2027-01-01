/**
 * @file The spring of St. Olav by Løvøy kapell: a low ring of upright stones, a flat rim, and a pointed arch of iron.
 */
import { createBuilder } from '../../core/builder.js';
import { paint } from '../../core/materials.js';
import { groundHeight } from '../../core/terrain.js';
import { tube, turned } from '../../church/rooms/church-shapes.js';
import { pointedOutline } from '../../karljohansvern/gothic-walls.js';

/** The middle of the spring, in metres east and north, and the direction of the arch. */
const SPRING = [-646.6, 7418.2, 0.35];

/** The ring: outer and inner radius, and its height. */
const CURB = { outer: 0.72, inner: 0.36, high: 0.46 };

/**
 * Builds it.
 */
export function buildHolySpring() {
  const [x, y, turn] = SPRING;
  const around = [0, 1, 2, 3].map((i) =>
    groundHeight(x + Math.cos(i * 1.57) * 0.8, y + Math.sin(i * 1.57) * 0.8),
  );
  const build = createBuilder(x, y, Math.max(...around) - 0.04, turn);
  const stones = ['#6c6a68', '#7b7670', '#5f5c5b'].map((tone) => paint(tone, { kind: 11 }));
  const rim = ['#8d8b84', '#9a968c'].map((tone) => paint(tone, { kind: 11 }));
  const count = 30;
  for (let i = 0; i < count; i++) {
    const t = (i / count) * 2 * Math.PI;
    const uneven = Math.sin(i * 12.9) * 0.03;
    const at = CURB.outer - 0.06 + uneven;
    const place = [Math.cos(t) * at, Math.sin(t) * at];
    const half = CURB.high * (0.45 + 0.25 * Math.abs(Math.sin(i * 5.3)));
    // a long stone stands on a short one, or the other way round
    const lower = [0.14, half + 0.5, 0.15 + uneven, stones[i % 3], place[0], -0.5, place[1]];
    build.box(...lower, uneven, -t + uneven * 4, 0);
    const upper = [0.14, CURB.high - half, 0.13 - uneven, stones[(i * 7) % 3], place[0] * 0.98, half];
    build.box(...upper, place[1] * 0.98, -uneven, -t - uneven * 3, 0);
  }
  const shaft = [
    [CURB.inner, -0.6],
    [CURB.inner, CURB.high],
  ];
  build.add(turned(shaft, 20), paint('#4a4846', { side: 2 }), 0, 0, 0);
  const slabs = 11;
  for (let i = 0; i < slabs; i++) {
    const [a, b] = [i, i + 0.96].map((k) => (k / slabs) * 2 * Math.PI);
    const shape = new THREE.Shape();
    shape.absarc(0, 0, CURB.outer + 0.03, a, b, false);
    shape.absarc(0, 0, CURB.inner - 0.02, b, a, true);
    const slab = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false, curveSegments: 4 });
    build.add(slab.rotateX(-Math.PI / 2), rim[i % 2], 0, CURB.high + (i % 3) * 0.008, 0);
  }
  build.add(
    new THREE.CircleGeometry(CURB.inner, 20).rotateX(-Math.PI / 2),
    paint('#1b2626', { roughness: 0.1 }),
    0,
    0.02,
    0,
  );
  // the arch stands on the outside of the ring, with a hook at the top
  const iron = paint('#1d1e1f', { roughness: 0.55, metalness: 0.3 });
  const arch = pointedOutline(0, CURB.outer + 0.06, [-0.3, 0.75, 1.95], 9).slice(1);
  arch.push([-CURB.outer - 0.06, -0.3]);
  const peak = Math.floor(arch.length / 2);
  for (const part of [arch.slice(0, peak + 1), arch.slice(peak)])
    build.add(
      tube(
        part.map(([u, h]) => [u, h, 0]),
        0.022,
        6,
        16,
      ),
      iron,
      0,
      0,
      0,
    );
  build.box(0.02, 0.22, 0.02, iron, 0, 1.72, 0);
  build.add(new THREE.TorusGeometry(0.05, 0.011, 5, 12), iron, 0, 1.68, 0);
  build.obstruct(0, 0, CURB.outer, CURB.outer);
  build.finish();
}
