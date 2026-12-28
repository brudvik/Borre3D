/**
 * @file The pews from 1928: grey, with a carved post towards the aisle. Every other post has a rose, and the others a
 * scallop.
 */
import { CHURCH_COLOURS, churchPaint, churchPattern, paintedMarble } from './church-paint.js';
import { NAVE } from './church-plan.js';

/** The first pew, metres between them, and their number on each side. */
const PEW_ROWS = { first: 6.5, pitch: 0.87, count: 12 };

/** Where a pew starts at the aisle and ends at the wall. */
const PEW_ENDS = [1.2, 5.55];

/**
 * The side of a post towards the aisle: two fluted pilasters, an arch, and a gilded rose or scallop.
 *
 * @param {boolean} hasRose - a rose, or a scallop
 */
function postFace(hasRose) {
  return churchPattern(hasRose ? 'post rose' : 'post scallop', [160, 420], (c, w, h) => {
    const { pale, gold } = CHURCH_COLOURS;
    c.fillStyle = '#929d92';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#7d3527';
    c.fillRect(56, 60, 48, h - 90);
    c.fillStyle = '#343c4c';
    c.fillRect(16, 14, w - 32, 78);
    c.strokeStyle = '#8f99a6';
    c.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(18 + i * 15, 16 + ((i * 29) % 30));
      c.lineTo(30 + i * 13, 46 + ((i * 17) % 40));
      c.stroke();
    }
    // the arch
    c.fillStyle = '#7d3527';
    c.beginPath();
    c.arc(w / 2, 92, 29, Math.PI, 0);
    c.fill();
    c.strokeStyle = pale;
    c.lineWidth = 11;
    c.beginPath();
    c.arc(w / 2, 92, 34, Math.PI, 0);
    c.stroke();
    for (const x of [12, 105]) {
      c.fillStyle = pale;
      c.fillRect(x, 104, 43, h - 134);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = '#4c5a62';
        c.fillRect(x + 5 + i * 9.5, 118, 4.5, h - 154);
        c.fillStyle = '#dfe5e2';
        c.fillRect(x + 9.5 + i * 9.5, 118, 2, h - 154);
      }
      c.fillStyle = '#59402f';
      c.fillRect(x - 4, 92, 51, 14);
      c.fillStyle = gold;
      c.fillRect(x - 4, 92, 51, 2.5);
    }
    c.fillStyle = '#6c3a2e';
    c.fillRect(0, h - 30, w, 30);
    c.fillStyle = '#9b5a48';
    c.fillRect(0, h - 30, w, 4);
    c.fillStyle = gold;
    c.strokeStyle = '#6e4a18';
    c.lineWidth = 1.5;
    if (hasRose)
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.arc(w / 2 + 8 * Math.cos((i * Math.PI) / 3), 88 + 8 * Math.sin((i * Math.PI) / 3), 6.5, 0, 7);
        c.fill();
        c.stroke();
      }
    else
      for (let i = 0; i <= 6; i++) {
        const turn = Math.PI + (Math.PI * i) / 6;
        c.beginPath();
        c.moveTo(w / 2, 100);
        c.lineTo(w / 2 + 19 * Math.cos(turn - 0.24), 98 + 21 * Math.sin(turn - 0.24));
        c.lineTo(w / 2 + 19 * Math.cos(turn + 0.24), 98 + 21 * Math.sin(turn + 0.24));
        c.fill();
        c.stroke();
      }
  });
}

/**
 * The post at the end of a pew.
 *
 * @param {Object} build - builder from createBuilder
 * @param {number} X - its middle
 * @param {number} e - 1 on the south side of the aisle, and -1 on the north side
 * @param {number} floor - height of the floor
 * @param {boolean} hasRose - a rose, or a scallop
 */
function pewPost(build, X, e, floor, hasRose) {
  const pale = churchPaint('#929d92');
  const Z = e * PEW_ENDS[0];
  build.box(0.4, 1.06, 0.1, pale, X, floor, Z);
  const face = new THREE.PlaneGeometry(0.4, 1.06);
  build.add(face, postFace(hasRose), X, floor + 0.53, Z - e * 0.052, 0, e > 0 ? Math.PI : 0);
  build.box(0.44, 0.06, 0.14, churchPaint('#6c3a2e'), X, floor, Z);
  build.box(0.44, 0.035, 0.15, churchPaint('#4a3a33'), X, floor + 1.06, Z);
  // small blocks under the top
  for (let i = 0; i < 9; i++) build.box(0.026, 0.03, 0.19, pale, X - 0.2 + i * 0.05, floor + 1.095, Z);
  build.box(0.5, 0.035, 0.21, churchPaint('#7b5a49'), X, floor + 1.125, Z);
  build.box(0.44, 0.02, 0.15, paintedMarble('dark'), X, floor + 1.16, Z);
}

/**
 * Builds the pews in the nave.
 *
 * @param {Object} house - from createOpenHouse
 */
export function buildChurchPews(house) {
  const build = house.inner;
  const floor = NAVE.floor + 0.08;
  const [pale, dark] = [churchPaint('pale'), churchPaint('dark')];
  const brown = churchPaint('#643b30', { roughness: 0.5 });
  const line = churchPaint('#c9cfc4');
  for (let i = 0; i < PEW_ROWS.count; i++) {
    const X = PEW_ROWS.first - i * PEW_ROWS.pitch;
    for (const e of [-1, 1]) {
      const [length, Z] = [PEW_ENDS[1] - PEW_ENDS[0], (e * (PEW_ENDS[0] + PEW_ENDS[1])) / 2];
      build.box(0.03, 0.76, length, pale, X, floor + 0.16, Z);
      build.box(0.03, 0.24, length, dark, X - 0.03, floor + 0.68, Z);
      build.box(0.09, 0.04, length, brown, X, floor + 0.92, Z);
      // the shelf for hymn books behind the back
      build.box(0.15, 0.025, length, brown, X - 0.1, floor + 0.69, Z);
      build.box(0.4, 0.035, length, dark, X + 0.21, floor + 0.42, Z);
      build.box(0.03, 0.26, length, pale, X + 0.36, floor + 0.16, Z);
      for (let k = 0; k < 3; k++) {
        const [wide, middle] = [length / 3 - 0.12, Z + ((k - 1) * length) / 3];
        for (const y of [0.52, 0.84]) build.box(0.012, 0.014, wide, line, X + 0.018, floor + y, middle);
        for (const side of [-1, 1])
          build.box(0.012, 0.33, 0.014, line, X + 0.018, floor + 0.52, middle + (side * wide) / 2);
      }
      pewPost(build, X + 0.12, e, floor, (i + (e > 0 ? 1 : 0)) % 2 == 0);
      house.block(X + 0.16, Z - e * 0.03, 0.2, length / 2 + 0.1, 0, 1.5);
    }
  }
}
