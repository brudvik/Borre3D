/**
 * @file The moles of Steinsnes havn and the boats in it.
 *
 * The moles and the boats along them were measured in the aerial photo of 18 May 1964. The boats on land, and how all
 * of them looked, follow Widerøe's photo 002486 of 1960. What kind of boat lay in each berth in 1964 is assumed.
 */

/** The northern mole: middle line, width and height in metres. */
export const NORTH_MOLE = {
  wide: 2.5,
  high: 1.5,
  line: [
    [1570, 2069.2],
    [1583, 2070.3],
    [1605, 2068],
    [1634, 2065.6],
    [1662, 2063.3],
  ],
};

/** The outer arm of the northern mole, which bends in towards the entrance. */
export const NORTH_ARM = {
  wide: 2.4,
  high: 1.5,
  line: [
    [1668.5, 2057],
    [1672, 2049.5],
    [1676, 2043],
    [1686, 2031.5],
  ],
};

/** The southern mole. */
export const SOUTH_MOLE = {
  wide: 2.6,
  high: 1.6,
  line: [
    [1571, 2039.2],
    [1585, 2035.6],
    [1600, 2031.5],
    [1650, 2017],
    [1693, 2007],
    [1707, 2004.3],
    [1733, 1996],
  ],
};

/** The corner where the northern mole turns is filled out to a triangle. */
export const MOLE_CORNER = [
  [1658, 2064.4],
  [1671.6, 2065],
  [1672, 2054.5],
];

/** Low banks of stone: outside the northern arm, and at the end of the southern mole. */
export const STONE_BANKS = [
  [
    [1687, 2031],
    [1700, 2033],
    [1716, 2034.5],
    [1727, 2033],
    [1733, 2027],
    [1744, 2011],
  ],
  [
    [1733, 1996],
    [1745, 2004],
  ],
];

/** Along the southern mole: metres east, length, look and kind of every boat. */
const SOUTH_ROW = [
  [1584.5, 4.6, 0],
  [1587.2, 5.4, 0],
  [1590.6, 5, 2],
  [1594, 5.2, 0],
  [1597.3, 7, 1, 'tarp'],
  [1601, 5, 5],
  [1603.6, 5.2, 0],
  [1606.4, 5.4, 1],
  [1609, 5.6, 1],
  [1612.3, 6.4, 1, 'tarp'],
  [1615.4, 5, 4],
  [1617.8, 5.4, 0],
  [1620.3, 6.6, 0, 'cabin'],
  [1624, 6.8, 0, 'mast'],
  [1627.4, 5.6, 3],
  [1631.5, 5.2, 0],
  [1636.6, 5.4, 0],
  [1639.4, 6.8, 10, 'cabin'],
  [1642.2, 5.4, 0],
  [1645.6, 4.6, 5],
  [1651.4, 7.4, 1, 'mast'],
  [1657.2, 5, 3],
  [1663, 5.2, 0],
  [1669, 5.8, 0, 'cabin'],
  [1674.6, 5, 0],
  [1679, 5.4, 0],
  [1684, 4.8, 2],
  [1687, 5, 3],
  [1691, 4.6, 5],
  [1696, 5, 1],
  [1700, 5.6, 0],
  [1708, 5.4, 0],
  [1712, 6, 0, 'cabin'],
  [1719, 4.6, 4],
  [1726, 5, 3],
];

/** Along the northern mole. */
const NORTH_ROW = [
  [1587.4, 4.8, 0],
  [1593.8, 4.4, 1],
  [1597, 5.6, 0],
  [1603, 5.6, 0],
  [1607.4, 5.2, 3],
  [1609.9, 5, 2],
  [1614, 5.4, 0],
  [1620.5, 6.2, 3, 'mast'],
  [1626, 5, 5],
  [1633.6, 7, 1, 'mast'],
  [1636.5, 5.4, 0],
  [1639.2, 5, 2],
  [1641.9, 5.4, 3],
  [1644.6, 5.6, 1],
  [1649, 6, 0, 'cabin'],
  [1653, 6.2, 0],
  [1655.4, 6, 0],
];

/** Inside the northern arm, where the berths were measured one by one. */
const ARM_ROW = [
  [1661, 2054, 62, 4.4, 2],
  [1664, 2050, 74, 5.6, 3],
  [1667, 2045.6, 35, 5.6, 0],
  [1671.4, 2041.6, 42, 5, 5],
  [1674, 2037.6, 48, 5, 3],
  [1678.6, 2034, 45, 4.2, 0],
];

/**
 * How far north a line is at a place, and its direction there in degrees.
 *
 * @param {number[][]} line - points from west to east
 * @param {number} x - metres east of the origin
 */
export function alongLine(line, x) {
  const i = Math.max(
    1,
    line.findIndex(([east]) => east >= x),
  );
  const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
  return [ay + ((by - ay) * (x - ax)) / (bx - ax), (Math.atan2(by - ay, bx - ax) * 180) / Math.PI];
}

/**
 * Boats side by side with an end towards a mole.
 *
 * @param {Array[]} row - metres east, length, look and kind
 * @param {Object} mole - middle line and width
 * @param {number} side - 1 north of the mole, and -1 south of it
 */
function besideMole(row, mole, side) {
  return row.map(([x, long, look, kind], i) => {
    const [y, angle] = alongLine(mole.line, x);
    const out = mole.wide / 2 + 0.9 + long / 2;
    // most lie with the stem out, and some the other way; none quite straight
    const degrees = angle + 90 * side * (i % 4 == 3 ? -1 : 1) + ((i * 37) % 11) - 5;
    const boat = [x, Math.round((y + side * out) * 10) / 10, Math.round(degrees), long, look];
    return kind ? [...boat, kind] : boat;
  });
}

/** Boats on the water, as for buildBoat. */
export const STEINSNES_AFLOAT = [
  ...besideMole(SOUTH_ROW, SOUTH_MOLE, 1),
  ...besideMole(NORTH_ROW, NORTH_MOLE, -1),
  ...ARM_ROW,
];

/** Boats on land. */
export const STEINSNES_ASHORE = [
  [1541, 2076.4, 48, 6.6, 10, 'tarp'],
  [1545.6, 2075.8, 50, 6.8, 10, 'cabin'],
  [1554, 2074.6, 52, 5.6, 10, 'tarp'],
  [1557.6, 2073.8, 52, 6.2, 10],
  [1561.2, 2073.2, 52, 5, 0],
  [1563, 2062.8, 56, 6.8, 1, 'tarp'],
  [1566.8, 2061.4, 50, 4.4, 3, 'cabin'],
  [1571.4, 2059.8, 66, 4.8, 9],
  [1528.6, 2057.8, 20, 4.6, 5, 'cover'],
  [1574.4, 2046.2, 70, 4.4, 2],
];
