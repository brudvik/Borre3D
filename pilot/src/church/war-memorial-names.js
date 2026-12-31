/**
 * @file The words on the memorial to the fallen at Kirkebakken, read from two photographs of 2021 and compared with the
 * list in Borreminne 2009. Places are metres on the stones.
 */

/** Metres of the slab for each dot in the picture of it, seen straight from above, that the places are measured in. */
const SLAB_DOT = 0.00086;

/** The upper names, in two columns: the words and where each of them begins and ends. */
const UPPER_NAMES = [
  [
    ['SVERRE RINGARD, STEINSNES', 45, 1080],
    ['KÅRE TVEITEN, KIMESTAD', 1175, 1925],
  ],
  [
    ['FRANK MAGNUSSEN, TVEITEN', 45, 1030],
    ['BIRGER BORGEN, GRØNLIA', 1145, 1935],
  ],
  [
    ['THORBJØRN SVENDSEN, NYGÅRD', 50, 1115],
    ['ERIK HANSEN, TONSÅSEN', 1165, 1920],
  ],
  [
    ['GEORG EKEBERG, KIRKEBAKKEN', 60, 1120],
    ['NORMANN STRØM, ADAL', 1165, 1900],
  ],
  [
    ['KRISTIAN KNUTSEN, BASTØY', 65, 1040],
    ['THORLEIF OLSEN, TVEITEN', 1195, 1985],
  ],
  [
    ['FRITZ ANDERSEN, GRØNLIA', 70, 1060],
    ['EYOLF KLÆBOE, STEINSNES', 1200, 1985],
  ],
  [
    ['EINAR LILAAS, S. BAGGERØD', 75, 1075],
    ['PAUL HANSEN, V. SANDE', 1215, 1945],
  ],
  [
    ['OSCAR MATHISEN, ÅSGÅRDEN', 80, 1170],
    ['TOBIAS TOBIASSEN, EIK', 1235, 1965],
  ],
];

/** The lower names, in one column. */
const LOWER_NAMES = [
  ['EINAR TRYGVE NILSEN, KIRKEBAKKEN', 460, 1685],
  ['BJARNE ALEXSANDER OLSEN, STEINSNES', 465, 1800],
  ['TRYGVE HENRY ERIKSEN, TVEITEN', 485, 1590],
  ['JOHAN EDVIN JOHANSEN, GRØNLIA', 485, 1640],
  ['THOROLF A. MARKUSSEN, TVEITEN', 490, 1610],
  ['ROLF QVERNHEIM RØREN, GRØNLIA', 490, 1660],
  ['CHRISTIAN MØNSTER, STEINSNES', 490, 1580],
  ['CARL CHR. CHRISTIANSEN HANCHE, TVEITEN', 495, 1900],
];

/** The field with the names on the slab: metres across and along. */
export const NAME_FIELD = { wide: 1.72, high: 1.52 };

/**
 * A line for `writeOnStone` on the slab.
 *
 * @param {Array} name - the words, and where they begin and end
 * @param {number} down - metres from the upper edge of the field
 */
function nameLine([words, first, last], down) {
  return [words, down, 0.05, (last - first) * SLAB_DOT, ((first + last) / 2 - 1000) * SLAB_DOT];
}

/** All the names, as `writeOnStone` wants them. */
export const NAME_LINES = [
  ...UPPER_NAMES.flatMap((pair, row) => pair.map((name) => nameLine(name, 0.07 + row * 0.081))),
  ...LOWER_NAMES.map((name, row) => nameLine(name, 0.795 + row * 0.091)),
];

/** The words on the standing stone. */
export const FALLEN_WORDS = [
  ['FALT  FOR', 0.06, 0.068, 0.55, -0.02],
  ['FEDRELANDET', 0.163, 0.068, 0.7, 0],
  ['1940 · 1945', 0.27, 0.064, 0.58, -0.02],
];
